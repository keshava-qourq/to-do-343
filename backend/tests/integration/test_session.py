"""Sessions: logout ends a session, and task data needs a signed-in caller."""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user


def test_tc027_logging_out_ends_the_session(client: TestClient, db_session: Session) -> None:
    email = "alice@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    headers = {"Authorization": f"Bearer {tok}"}
    assert client.get("/auth/me", headers=headers).status_code == 200

    logout = client.post("/auth/logout", headers=headers)
    assert logout.status_code in (200, 204), logout.text

    tasks = client.get("/tasks", headers=headers)
    assert tasks.status_code == 401
    assert client.get("/auth/me", headers=headers).status_code == 401


def test_tc029_reading_tasks_without_a_session_is_refused(client: TestClient) -> None:
    response = client.get("/tasks")

    assert response.status_code == 401
    assert not isinstance(response.json(), list)
    assert "items" not in response.json()


def test_tc030_reading_tasks_with_an_invalid_session_is_refused(client: TestClient) -> None:
    tok = "not-a-real-token-123"

    response = client.get("/tasks", headers={"Authorization": f"Bearer {tok}"})

    assert response.status_code == 401
    assert not isinstance(response.json(), list)
    assert "items" not in response.json()
