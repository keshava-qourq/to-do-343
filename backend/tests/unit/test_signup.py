import secrets

from fastapi.testclient import TestClient

from app.auth import find_user


def test_ac001_creates_the_account_and_starts_a_session(client: TestClient, db_session):
    pw = secrets.token_urlsafe(16)
    r = client.post("/auth/signup", json={"email": "new@example.com", "password": pw})
    assert r.status_code == 201
    tok = r.json()["token"]
    me = client.get("/auth/me", headers={"Authorization": f"Bearer {tok}"})
    assert me.json()["email"] == "new@example.com"
    assert find_user(db_session, "new@example.com") is not None


def test_ac002_rejects_a_taken_email(client: TestClient):
    pw = secrets.token_urlsafe(16)
    other = secrets.token_urlsafe(16)
    body = {"email": "dup@example.com", "password": pw}
    assert client.post("/auth/signup", json=body).status_code == 201
    r = client.post("/auth/signup", json={"email": "dup@example.com", "password": other})
    assert r.status_code == 409
    assert r.json()["code"] == "EMAIL_ALREADY_REGISTERED"
    assert client.post("/auth/login", json=body).status_code == 200
    bad = {"email": "dup@example.com", "password": other}
    assert client.post("/auth/login", json=bad).status_code == 401


def test_ac003_rejects_an_invalid_email(client: TestClient, db_session):
    pw = secrets.token_urlsafe(16)
    r = client.post("/auth/signup", json={"email": "erin-at-example.com", "password": pw})
    assert r.status_code == 422
    assert r.json()["detail"][0]["loc"] == ["body", "email"]
    assert find_user(db_session, "erin-at-example.com") is None


def test_ac003_rejects_an_empty_password(client: TestClient, db_session):
    r = client.post("/auth/signup", json={"email": "frank@example.com", "password": ""})
    assert r.status_code == 422
    assert r.json()["detail"][0]["loc"] == ["body", "password"]
    assert find_user(db_session, "frank@example.com") is None
