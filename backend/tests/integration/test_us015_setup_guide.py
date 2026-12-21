"""Setup guide (US-015): sign up and log in on an app set up from the guide."""

import secrets

from fastapi.testclient import TestClient


def _bearer(tok: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {tok}"}


def test_tc072_signup_and_login_on_app_started_from_guide(client: TestClient) -> None:
    email = "setup.admin@example.com"
    pw = "Pw1-" + secrets.token_urlsafe(12)

    signup = client.post("/auth/signup", json={"email": email, "password": pw})
    assert signup.status_code == 201, signup.text
    body = signup.json()
    assert body["token"]
    assert body["user"]["email"] == email

    me = client.get("/auth/me", headers=_bearer(body["token"]))
    assert me.status_code == 200, me.text
    assert me.json()["email"] == email

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    login_body = login.json()
    assert login_body["token"]

    me2 = client.get("/auth/me", headers=_bearer(login_body["token"]))
    assert me2.status_code == 200, me2.text
    assert me2.json()["email"] == email


def test_tc074_clean_environment_has_no_accounts_until_signup(client: TestClient) -> None:
    email = "setup.engineer@example.com"
    pw = "Pw1-" + secrets.token_urlsafe(12)

    before = client.post("/auth/login", json={"email": email, "password": pw})
    assert before.status_code == 401, before.text

    signup = client.post("/auth/signup", json={"email": email, "password": pw})
    assert signup.status_code == 201, signup.text
    assert signup.json()["token"]

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    assert login.json()["token"]


def test_tc075_guide_example_works_with_readers_own_password(client: TestClient) -> None:
    email = "setup.reader@example.com"
    pw = "Pw1-" + secrets.token_urlsafe(12)

    signup = client.post("/auth/signup", json={"email": email, "password": pw})
    assert signup.status_code == 201, signup.text
    body = signup.json()
    assert body["token"]
    assert body["user"]["email"] == email

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    login_body = login.json()
    assert login_body["token"]
    me = client.get("/auth/me", headers=_bearer(login_body["token"]))
    assert me.status_code == 200, me.text
    assert me.json()["email"] == email
