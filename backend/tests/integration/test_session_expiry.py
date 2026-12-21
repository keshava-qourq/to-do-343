"""Session expiry (US-003): an idle session is refused, a used one stays valid."""

import datetime as dt
import secrets
import sys
import time

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user

LIFETIME = 60


class _Clock:
    """A clock the test moves forward; the app reads time through it."""

    def __init__(self) -> None:
        self.offset = 0.0

    def advance(self, seconds: float) -> None:
        self.offset += seconds


@pytest.fixture
def clock(monkeypatch: pytest.MonkeyPatch) -> _Clock:
    fake = _Clock()
    real_time = time.time
    real_datetime = dt.datetime

    class _Meta(type):
        """Make isinstance(x, shifted) true for every real datetime, so jwt still
        converts the expiry datetimes the app made with the real class."""

        def __instancecheck__(cls, obj):  # type: ignore[no-untyped-def]
            return isinstance(obj, real_datetime)

        def __subclasscheck__(cls, sub):  # type: ignore[no-untyped-def]
            return issubclass(sub, real_datetime)

    class _Shifted(real_datetime, metaclass=_Meta):  # type: ignore[misc]
        @classmethod
        def now(cls, tz=None):  # type: ignore[no-untyped-def]
            return real_datetime.now(tz) + dt.timedelta(seconds=fake.offset)

        @classmethod
        def utcnow(cls):  # type: ignore[no-untyped-def]
            return real_datetime.utcnow() + dt.timedelta(seconds=fake.offset)

    monkeypatch.setattr(time, "time", lambda: real_time() + fake.offset)
    for name, module in list(sys.modules.items()):
        if module is None:
            continue
        if name.startswith("app") or name.startswith("jwt"):
            if getattr(module, "datetime", None) is real_datetime:
                monkeypatch.setattr(module, "datetime", _Shifted)
    monkeypatch.setenv("SESSION_LIFETIME_SECONDS", str(LIFETIME))
    return fake


def _alice_with_tasks(client: TestClient, db_session: Session) -> dict[str, str]:
    pw = secrets.token_urlsafe(16)
    ensure_user(db_session, email="alice@example.com", password=pw, role=USER_ROLE)
    login = client.post("/auth/login", json={"email": "alice@example.com", "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    assert tok
    headers = {"Authorization": f"Bearer {tok}"}
    for title in ("Buy milk", "Call dentist"):
        made = client.post("/tasks", json={"title": title}, headers=headers)
        assert made.status_code in (200, 201), made.text
    return headers


def _titles(body: object) -> set[str]:
    items = body.get("items", []) if isinstance(body, dict) else body
    return {t["title"] for t in items}


def test_tc102_idle_session_is_refused_after_the_session_lifetime(
    client: TestClient, db_session: Session, clock: _Clock
) -> None:
    headers = _alice_with_tasks(client, db_session)

    first = client.get("/tasks", headers=headers)
    assert first.status_code == 200, first.text
    assert _titles(first.json()) == {"Buy milk", "Call dentist"}

    clock.advance(LIFETIME + 10)

    expired = client.get("/tasks", headers=headers)
    assert expired.status_code == 401
    assert "Buy milk" not in expired.text
    assert "Call dentist" not in expired.text

    me = client.get("/auth/me", headers=headers)
    assert me.status_code == 401
    assert "alice@example.com" not in me.text


def test_tc103_session_in_regular_use_stays_valid(
    client: TestClient, db_session: Session, clock: _Clock
) -> None:
    headers = _alice_with_tasks(client, db_session)

    clock.advance(40)
    first = client.get("/tasks", headers=headers)
    assert first.status_code == 200, first.text
    assert _titles(first.json()) == {"Buy milk", "Call dentist"}

    clock.advance(40)
    second = client.get("/tasks", headers=headers)
    assert second.status_code == 200, second.text
    assert _titles(second.json()) == {"Buy milk", "Call dentist"}
