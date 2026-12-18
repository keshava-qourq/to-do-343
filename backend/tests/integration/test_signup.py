"""Sign-up (US-001): POST /auth/signup."""

import secrets

from fastapi.testclient import TestClient


def _fields(response_json: dict) -> list[str]:
    """The field names a 422 response complains about."""
    return [str(part) for item in response_json["detail"] for part in item["loc"]]


def test_tc001_signup_with_new_email_and_valid_password(client: TestClient) -> None:
    pw = secrets.token_urlsafe(16)
    email = "alice@example.com"

    response = client.post("/auth/signup", json={"email": email, "password": pw})

    assert response.status_code == 201, response.text
    body = response.json()
    assert body["token"]
    assert body["user"]["email"] == email

    tok = body["token"]
    tasks = client.get("/tasks", headers={"Authorization": f"Bearer {tok}"})
    assert tasks.status_code == 200, tasks.text
    assert tasks.json() == []


def test_tc003_signup_with_registered_email_is_refused(client: TestClient) -> None:
    email = "bob@example.com"
    original = secrets.token_urlsafe(16)
    other = secrets.token_urlsafe(16)
    first = client.post("/auth/signup", json={"email": email, "password": original})
    assert first.status_code == 201, first.text

    second = client.post("/auth/signup", json={"email": email, "password": other})
    assert second.status_code == 409

    ok = client.post("/auth/login", json={"email": email, "password": original})
    assert ok.status_code == 200
    refused = client.post("/auth/login", json={"email": email, "password": other})
    assert refused.status_code == 401


def test_tc005_signup_with_invalid_email_is_refused(client: TestClient) -> None:
    email = "erin-at-example.com"
    pw = secrets.token_urlsafe(16)

    response = client.post("/auth/signup", json={"email": email, "password": pw})

    assert response.status_code == 422
    assert "email" in _fields(response.json())

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 401


def test_tc006_signup_with_empty_password_is_refused(client: TestClient) -> None:
    email = "frank@example.com"

    response = client.post("/auth/signup", json={"email": email, "password": ""})

    assert response.status_code == 422
    assert "password" in _fields(response.json())

    pw = secrets.token_urlsafe(16)
    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 401
