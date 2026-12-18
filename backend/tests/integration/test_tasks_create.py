"""Create a task (US-007): title only, title with notes and due date, empty title."""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def _alice_headers(client: TestClient, db_session: Session) -> dict[str, str]:
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email="alice@example.com", password=pw, role=USER_ROLE)
    login = client.post("/auth/login", json={"email": "alice@example.com", "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    return {"Authorization": f"Bearer {tok}"}


def _items(body: object) -> list[dict]:
    return body.get("items", []) if isinstance(body, dict) else body


def test_tc009_create_a_task_with_only_a_title(client: TestClient, db_session: Session) -> None:
    headers = _alice_headers(client, db_session)

    created = client.post("/tasks", json={"title": "Buy milk"}, headers=headers)

    assert created.status_code in (200, 201), created.text
    body = created.json()
    assert body["title"] == "Buy milk"
    assert body["done"] is False
    assert body["notes"] is None
    assert body["dueDate"] is None

    listed = client.get("/tasks", headers=headers)

    assert listed.status_code == 200, listed.text
    items = _items(listed.json())
    assert len(items) == 1
    assert items[0]["title"] == "Buy milk"
    assert items[0]["done"] is False
    assert items[0]["notes"] is None
    assert items[0]["dueDate"] is None


def test_tc011_create_a_task_with_title_notes_and_due_date(
    client: TestClient, db_session: Session
) -> None:
    headers = _alice_headers(client, db_session)
    payload = {
        "title": "Send report",
        "notes": "Include the March sales figures",
        "dueDate": "2030-03-15",
    }

    created = client.post("/tasks", json=payload, headers=headers)

    assert created.status_code in (200, 201), created.text
    body = created.json()
    assert body["title"] == "Send report"
    assert body["notes"] == "Include the March sales figures"
    assert body["dueDate"] == "2030-03-15"
    assert body["done"] is False

    found = client.get(f"/tasks/{body['id']}", headers=headers)

    assert found.status_code == 200, found.text
    got = found.json()
    assert got["title"] == "Send report"
    assert got["notes"] == "Include the March sales figures"
    assert got["dueDate"] == "2030-03-15"


def test_tc013_refuse_a_task_with_an_empty_title(client: TestClient, db_session: Session) -> None:
    headers = _alice_headers(client, db_session)

    refused = client.post(
        "/tasks",
        json={"title": "", "notes": "Call the dentist", "dueDate": "2030-04-20"},
        headers=headers,
    )

    assert refused.status_code == 422
    assert "title" in str(refused.json()).lower()

    listed = client.get("/tasks", headers=headers)

    assert listed.status_code == 200, listed.text
    assert _items(listed.json()) == []
