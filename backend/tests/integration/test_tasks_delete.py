"""Delete a task (US-010)."""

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


def _items(body: object) -> list[dict]:
    return body.get("items", []) if isinstance(body, dict) else body


def _create(client: TestClient, headers: dict[str, str], payload: dict) -> dict:
    created = client.post("/tasks", json=payload, headers=headers)
    assert created.status_code in (200, 201), created.text
    return created.json()


def test_tc039_deleting_own_task_removes_it_permanently(
    client: TestClient, db_session: Session
) -> None:
    headers = _login(client, db_session, "alice@example.com")
    t100 = _create(client, headers, {"title": "Buy printer paper", "dueDate": "2025-03-05"})
    _create(client, headers, {"title": "Call dentist"})

    deleted = client.delete(f"/tasks/{t100['id']}", headers=headers)

    assert deleted.status_code == 200, deleted.text
    assert deleted.json()["deleted"] is True

    found = client.get(f"/tasks/{t100['id']}", headers=headers)

    assert found.status_code == 404, found.text

    listed = client.get("/tasks", headers=headers)

    assert listed.status_code == 200, listed.text
    titles = [item["title"] for item in _items(listed.json())]
    assert "Buy printer paper" not in titles
    assert "Call dentist" in titles


def test_tc041_cannot_delete_another_users_task(client: TestClient, db_session: Session) -> None:
    alice = _login(client, db_session, "alice@example.com")
    t200 = _create(client, alice, {"title": "Alice private note"})
    bob = _login(client, db_session, "bob@example.com")

    refused = client.delete(f"/tasks/{t200['id']}", headers=bob)

    assert refused.status_code == 404, refused.text

    found = client.get(f"/tasks/{t200['id']}", headers=alice)

    assert found.status_code == 200, found.text
    assert found.json()["title"] == "Alice private note"


def test_tc042_deleting_an_already_deleted_task_is_not_found(
    client: TestClient, db_session: Session
) -> None:
    headers = _login(client, db_session, "alice@example.com")
    t300 = _create(client, headers, {"title": "Renew passport"})

    first = client.delete(f"/tasks/{t300['id']}", headers=headers)

    assert first.status_code == 200, first.text
    assert first.json()["deleted"] is True

    second = client.delete(f"/tasks/{t300['id']}", headers=headers)

    assert second.status_code == 404, second.text


def test_tc043_task_that_was_not_deleted_keeps_its_details_and_open_state(
    client: TestClient, db_session: Session
) -> None:
    headers = _login(client, db_session, "alice@example.com")
    t400 = _create(
        client,
        headers,
        {"title": "Book flights", "notes": "Window seat", "dueDate": "2025-03-12"},
    )
    _create(client, headers, {"title": "Pack suitcase"})

    listed = client.get("/tasks", headers=headers)

    assert listed.status_code == 200, listed.text
    items = _items(listed.json())
    open_titles = [item["title"] for item in items if item["done"] is False]
    done_titles = [item["title"] for item in items if item["done"] is True]
    assert "Book flights" in open_titles
    assert "Pack suitcase" in open_titles
    assert "Book flights" not in done_titles

    found = client.get(f"/tasks/{t400['id']}", headers=headers)

    assert found.status_code == 200, found.text
    body = found.json()
    assert body["title"] == "Book flights"
    assert body["notes"] == "Window seat"
    assert body["dueDate"] == "2025-03-12"
    assert body["done"] is False
