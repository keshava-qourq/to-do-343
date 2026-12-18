"""Mark a task done or not done (US-009)."""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _login(client: TestClient, db_session: Session, email: str) -> dict[str, str]:
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    return {"Authorization": f"Bearer {tok}"}


def _set_done(client: TestClient, headers: dict[str, str], task_id: str, value: bool):
    return client.patch(f"/tasks/{task_id}", json={"isDone": value, "done": value}, headers=headers)


def _create(client: TestClient, headers: dict[str, str], title: str) -> dict:
    created = client.post("/tasks", json={"title": title}, headers=headers)
    assert created.status_code in (200, 201), created.text
    body = created.json()
    assert body["done"] is False
    return body


def test_tc015_marking_a_not_done_task_as_done_is_saved(
    client: TestClient, db_session: Session
) -> None:
    headers = _login(client, db_session, "alice@example.com")
    task = _create(client, headers, "Buy milk")

    patched = _set_done(client, headers, task["id"], True)

    assert patched.status_code == 200, patched.text
    assert patched.json()["done"] is True

    found = client.get(f"/tasks/{task['id']}", headers=headers)

    assert found.status_code == 200, found.text
    assert found.json()["done"] is True
    assert found.json()["title"] == "Buy milk"


def test_tc017_cannot_mark_another_users_task_as_done(
    client: TestClient, db_session: Session
) -> None:
    bob = _login(client, db_session, "bob@example.com")
    task = _create(client, bob, "Bob private task")
    alice = _login(client, db_session, "alice@example.com")

    refused = _set_done(client, alice, task["id"], True)

    assert refused.status_code == 404, refused.text

    found = client.get(f"/tasks/{task['id']}", headers=bob)

    assert found.status_code == 200, found.text
    assert found.json()["done"] is False


def test_tc018_marking_a_done_task_as_not_done_is_saved(
    client: TestClient, db_session: Session
) -> None:
    headers = _login(client, db_session, "alice@example.com")
    task = _create(client, headers, "Pay rent")

    done = _set_done(client, headers, task["id"], True)
    assert done.status_code == 200, done.text
    assert done.json()["done"] is True

    undone = _set_done(client, headers, task["id"], False)
    assert undone.status_code == 200, undone.text
    assert undone.json()["done"] is False

    found = client.get(f"/tasks/{task['id']}", headers=headers)

    assert found.status_code == 200, found.text
    assert found.json()["done"] is False
    assert found.json()["title"] == "Pay rent"


def test_tc020_cannot_mark_another_users_done_task_as_not_done(
    client: TestClient, db_session: Session
) -> None:
    bob = _login(client, db_session, "bob@example.com")
    task = _create(client, bob, "Bob finished task")
    marked = _set_done(client, bob, task["id"], True)
    assert marked.status_code == 200, marked.text
    assert marked.json()["done"] is True
    alice = _login(client, db_session, "alice@example.com")

    refused = _set_done(client, alice, task["id"], False)

    assert refused.status_code == 404, refused.text

    found = client.get(f"/tasks/{task['id']}", headers=bob)

    assert found.status_code == 200, found.text
    assert found.json()["done"] is True
