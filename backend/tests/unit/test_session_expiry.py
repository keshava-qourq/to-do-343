import secrets
from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient
from sqlalchemy import select

from app.models import UserSession


def _signup(client: TestClient) -> dict[str, str]:
    pw = secrets.token_urlsafe(16)
    r = client.post("/auth/signup", json={"email": "idle@example.com", "password": pw})
    assert r.status_code == 201
    return {"Authorization": f"Bearer {r.json()['token']}"}


def _age(db_session, seconds: int) -> None:
    row = db_session.scalars(select(UserSession)).one()
    row.last_active_at = datetime.now(UTC) - timedelta(seconds=seconds)
    db_session.flush()


def test_ac008_idle_session_is_refused(client: TestClient, db_session, monkeypatch):
    monkeypatch.setenv("SESSION_INACTIVITY_SECONDS", "60")
    headers = _signup(client)
    assert client.get("/auth/me", headers=headers).status_code == 200
    _age(db_session, 70)
    assert client.get("/auth/me", headers=headers).status_code == 401
    assert client.get("/tasks", headers=headers).status_code == 401


def test_ac008_use_within_the_lifetime_keeps_the_session(
    client: TestClient, db_session, monkeypatch
):
    monkeypatch.setenv("SESSION_INACTIVITY_SECONDS", "60")
    headers = _signup(client)
    _age(db_session, 40)
    assert client.get("/auth/me", headers=headers).status_code == 200
    _age(db_session, 40)
    assert client.get("/auth/me", headers=headers).status_code == 200


def test_ac008_logout_ends_the_session_at_once(client: TestClient):
    headers = _signup(client)
    assert client.post("/auth/logout", headers=headers).status_code == 204
    assert client.get("/auth/me", headers=headers).status_code == 401
