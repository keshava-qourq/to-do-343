"""Guidance on sensitive information (US-006): the notice is advice only."""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def test_tc046_task_creation_is_still_accepted(client: TestClient, db_session: Session) -> None:
    pw = "Pw1-" + secrets.token_urlsafe(12)
    ensure_user(db_session, email="alice@example.com", password=pw, role=USER_ROLE)

    login = client.post("/auth/login", json={"email": "alice@example.com", "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    headers = {"Authorization": f"Bearer {tok}"}

    created = client.post(
        "/tasks",
        json={
            "title": "Review grid maintenance schedule",
            "notes": "Planning note for next week",
        },
        headers=headers,
    )

    assert created.status_code == 201, created.text
    body = created.json()
    assert body["title"] == "Review grid maintenance schedule"
    assert body["done"] is False

    listed = client.get("/tasks", headers=headers)
    assert listed.status_code == 200, listed.text
    data = listed.json()
    items = data.get("items", []) if isinstance(data, dict) else data
    assert len(items) == 1
    assert items[0]["title"] == "Review grid maintenance schedule"
    assert items[0]["done"] is False
