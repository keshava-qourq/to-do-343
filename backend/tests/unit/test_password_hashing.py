import secrets

from fastapi.testclient import TestClient

from app.auth import find_user, hash_password, verify_password
from app.seed import seed


def test_ac009_hash_is_salted_and_verifies():
    pw = secrets.token_urlsafe(16)
    first, second = hash_password(pw), hash_password(pw)
    assert pw not in first
    assert first != second
    assert verify_password(pw, first)
    assert not verify_password(pw + "x", first)


def test_ac009_signup_stores_only_a_hash(client: TestClient, db_session):
    pw = secrets.token_urlsafe(16)
    assert (
        client.post("/auth/signup", json={"email": "g@example.com", "password": pw}).status_code
        == 201
    )
    stored = find_user(db_session, "g@example.com").password_hash
    assert pw not in stored
    assert verify_password(pw, stored)
    assert (
        client.post("/auth/login", json={"email": "g@example.com", "password": pw}).status_code
        == 200
    )


def test_ac009_seed_stores_only_a_hash(db_session):
    pw = secrets.token_urlsafe(16)
    seed(db_session, {"BOOTSTRAP_ADMIN_EMAIL": "seed@example.com", "BOOTSTRAP_ADMIN_PASSWORD": pw})
    stored = find_user(db_session, "seed@example.com").password_hash
    assert pw not in stored
    assert verify_password(pw, stored)
