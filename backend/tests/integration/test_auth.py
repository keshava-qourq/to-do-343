"""Sign-in, proved on the test database. Part of the scaffold's test kit.

The `auth_client` fixture (tests/conftest.py) signs in the same way, so a failure here
explains a failure in every test that uses it.
"""

import secrets
from uuid import uuid4

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user
from app.seed import seed


def test_a_signed_in_user_reads_their_profile(auth_client: TestClient) -> None:
    response = auth_client.get("/auth/me")

    assert response.status_code == 200
    assert response.json()["role"] == USER_ROLE


def test_without_a_token_the_profile_is_refused(client: TestClient) -> None:
    assert client.get("/auth/me").status_code == 401


def _email() -> str:
    """A new address per test: the database may already hold users the app seeded."""
    return f"kit-{uuid4().hex[:12]}@example.com"


def test_a_wrong_password_is_refused(client: TestClient, db_session: Session) -> None:
    email = _email()
    ensure_user(db_session, email=email, password=secrets.token_urlsafe(), role=USER_ROLE)

    response = client.post(
        "/auth/login", json={"email": email, "password": secrets.token_urlsafe()}
    )

    assert response.status_code == 401


def _titles(body: object) -> list[str]:
    items = body.get("items", []) if isinstance(body, dict) else body
    return [item["title"] for item in items]


def test_tc021_login_with_correct_details_starts_a_session(
    client: TestClient, db_session: Session
) -> None:
    email = "alice@example.com"
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    headers = {"Authorization": f"Bearer {tok}"}

    for title in ("Buy milk", "Call dentist"):
        created = client.post("/tasks", json={"title": title}, headers=headers)
        assert created.status_code in (200, 201), created.text

    response = client.get("/tasks", headers=headers)

    assert response.status_code == 200
    assert sorted(_titles(response.json())) == ["Buy milk", "Call dentist"]


def test_tc023_login_with_a_wrong_password_is_refused(
    client: TestClient, db_session: Session
) -> None:
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email="alice@example.com", password=pw, role=USER_ROLE)

    response = client.post(
        "/auth/login", json={"email": "alice@example.com", "password": "Winter#9999"}
    )

    assert response.status_code == 401
    assert "token" not in response.json()
    detail = str(response.json()).lower()
    assert "wrong password" not in detail
    assert "unknown email" not in detail


def test_tc024_login_with_an_unknown_email_gives_the_same_refusal(
    client: TestClient, db_session: Session
) -> None:
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email="alice@example.com", password=pw, role=USER_ROLE)

    wrong_password = client.post(
        "/auth/login", json={"email": "alice@example.com", "password": "Winter#9999"}
    )
    unknown_email = client.post(
        "/auth/login", json={"email": "nobody@example.com", "password": "Summer#2024"}
    )

    assert unknown_email.status_code == 401
    assert unknown_email.status_code == wrong_password.status_code
    assert unknown_email.json() == wrong_password.json()
    assert "token" not in unknown_email.json()


def test_the_seed_makes_its_users_once(db_session: Session) -> None:
    settings = {
        "BOOTSTRAP_ADMIN_EMAIL": _email(),
        "BOOTSTRAP_ADMIN_PASSWORD": secrets.token_urlsafe(),
        "SMOKE_TEST_EMAIL": _email(),
        "SMOKE_TEST_PASSWORD": secrets.token_urlsafe(),
    }

    assert seed(db_session, settings) == 2
    assert seed(db_session, settings) == 0
