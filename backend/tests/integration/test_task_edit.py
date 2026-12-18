"""Edit a task (US-008)."""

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


def test_tc032_edit_title_notes_and_due_date_and_read_them_back(
    client: TestClient, db_session: Session
) -> None:
    headers = _login(client, db_session, "alice@example.com")
    task = _create(
        client,
        headers,
        {"title": "Buy milk", "notes": "Semi-skimmed", "dueDate": "2025-03-03"},
    )
    assert task["done"] is False

    patched = client.patch(
        f"/tasks/{task['id']}",
        json={"title": "Buy oat milk", "notes": "Oat, two cartons", "dueDate": "2025-03-10"},
        headers=headers,
    )

    assert patched.status_code == 200, patched.text
    assert patched.json()["title"] == "Buy oat milk"
    assert patched.json()["notes"] == "Oat, two cartons"
    assert patched.json()["dueDate"] == "2025-03-10"

    found = client.get(f"/tasks/{task['id']}", headers=headers)

    assert found.status_code == 200, found.text
    assert found.json()["title"] == "Buy oat milk"
    assert found.json()["notes"] == "Oat, two cartons"
    assert found.json()["dueDate"] == "2025-03-10"

    listed = client.get("/tasks", headers=headers)

    assert listed.status_code == 200, listed.text
    items = _items(listed.json())
    assert len(items) == 1
    assert items[0]["title"] == "Buy oat milk"
    assert items[0]["notes"] == "Oat, two cartons"
    assert items[0]["dueDate"] == "2025-03-10"


def test_tc034_editing_a_task_owned_by_someone_else_is_refused(
    client: TestClient, db_session: Session
) -> None:
    bob = _login(client, db_session, "bob@example.com")
    task = _create(
        client,
        bob,
        {"title": "Bob report", "notes": "Quarterly", "dueDate": "2025-03-15"},
    )
    alice = _login(client, db_session, "alice@example.com")

    refused = client.patch(f"/tasks/{task['id']}", json={"title": "Hacked by Alice"}, headers=alice)

    assert refused.status_code == 404, refused.text

    found = client.get(f"/tasks/{task['id']}", headers=bob)

    assert found.status_code == 200, found.text
    assert found.json()["title"] == "Bob report"
    assert found.json()["notes"] == "Quarterly"
    assert found.json()["dueDate"] == "2025-03-15"


def test_tc035_clear_the_due_date_of_a_task(client: TestClient, db_session: Session) -> None:
    headers = _login(client, db_session, "alice@example.com")
    task = _create(
        client,
        headers,
        {"title": "Renew passport", "notes": "Bring photos", "dueDate": "2025-04-20"},
    )
    assert task["dueDate"] == "2025-04-20"

    patched = client.patch(f"/tasks/{task['id']}", json={"dueDate": None}, headers=headers)

    assert patched.status_code == 200, patched.text
    assert patched.json()["dueDate"] is None

    found = client.get(f"/tasks/{task['id']}", headers=headers)

    assert found.status_code == 200, found.text
    assert found.json()["dueDate"] is None
    assert found.json()["title"] == "Renew passport"
    assert found.json()["notes"] == "Bring photos"


def test_tc037_empty_title_is_rejected_and_the_old_title_is_kept(
    client: TestClient, db_session: Session
) -> None:
    headers = _login(client, db_session, "alice@example.com")
    task = _create(
        client,
        headers,
        {"title": "Pay rent", "notes": "Transfer by Friday", "dueDate": "2025-05-01"},
    )

    rejected = client.patch(f"/tasks/{task['id']}", json={"title": ""}, headers=headers)

    assert rejected.status_code == 422, rejected.text
    assert "title" in rejected.text.lower()

    found = client.get(f"/tasks/{task['id']}", headers=headers)

    assert found.status_code == 200, found.text
    assert found.json()["title"] == "Pay rent"
    assert found.json()["notes"] == "Transfer by Friday"
    assert found.json()["dueDate"] == "2025-05-01"
