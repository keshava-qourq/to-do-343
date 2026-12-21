"""HTTPS (US-003): the API answers on https and serves no task data over plain http."""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user
from app.main import app


def _secure_alice(db_session: Session) -> tuple[TestClient, dict[str, str]]:
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email="alice@example.com", password=pw, role=USER_ROLE)
    secure = TestClient(app, base_url="https://testserver")
    login = secure.post("/auth/login", json={"email": "alice@example.com", "password": pw})
    assert login.status_code == 200, login.text
    assert "strict-transport-security" in login.headers
    tok = login.json()["token"]
    headers = {"Authorization": f"Bearer {tok}"}
    for title in ("Buy milk", "Call dentist"):
        made = secure.post("/tasks", json={"title": title}, headers=headers)
        assert made.status_code in (200, 201), made.text
    return secure, headers


def test_tc108_api_calls_are_served_over_https(client: TestClient, db_session: Session) -> None:
    secure, headers = _secure_alice(db_session)

    tasks = secure.get("/tasks", headers=headers)

    assert tasks.status_code == 200, tasks.text
    assert "strict-transport-security" in tasks.headers
    body = tasks.json()
    items = body.get("items", []) if isinstance(body, dict) else body
    assert {t["title"] for t in items} == {"Buy milk", "Call dentist"}


def test_tc109_plain_http_does_not_serve_task_data(client: TestClient, db_session: Session) -> None:
    _secure, headers = _secure_alice(db_session)
    plain = TestClient(app, base_url="http://testserver")

    response = plain.get("/tasks", headers=headers, follow_redirects=False)

    assert "Buy milk" not in response.text
    assert "Call dentist" not in response.text
    if response.status_code in (301, 302, 307, 308):
        assert response.headers["location"].startswith("https://")
    else:
        assert response.status_code >= 400
