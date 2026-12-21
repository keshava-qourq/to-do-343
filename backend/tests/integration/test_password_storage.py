"""Password storage (US-003): the stored account record holds a hash only."""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.orm import Session


def _stored_records(db_session: Session, email: str) -> list[str]:
    """Every stored row, as text, of each table with an email column, for this email."""
    tables = (
        db_session.execute(
            text(
                "SELECT DISTINCT table_name FROM information_schema.columns "
                "WHERE table_schema = current_schema() AND column_name = 'email'"
            )
        )
        .scalars()
        .all()
    )
    rows: list[str] = []
    for table in tables:
        found = (
            db_session.execute(
                text(f'SELECT row_to_json(t)::text FROM "{table}" t WHERE t.email = :e'),
                {"e": email},
            )
            .scalars()
            .all()
        )
        rows.extend(found)
    return rows


def test_tc106_password_is_not_exposed_and_the_account_stores_it_only_hashed(
    client: TestClient, db_session: Session
) -> None:
    email = "grace@example.com"
    pw = secrets.token_urlsafe(16)
    wrong = secrets.token_urlsafe(16)

    signup = client.post("/auth/signup", json={"email": email, "password": pw})
    assert signup.status_code == 201, signup.text
    assert pw not in signup.text

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    assert pw not in login.text

    refused = client.post("/auth/login", json={"email": email, "password": wrong})
    assert refused.status_code == 401
    assert pw not in refused.text

    records = _stored_records(db_session, email)
    assert records, "no stored account record found for the email"
    for record in records:
        assert pw not in record
