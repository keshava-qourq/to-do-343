"""Sessions and users: password hashing, bearer tokens and the signed-in user dependency.

The routes (login, logout, me, signup) live in app/routers/auth.py. The frontend and the API
are on different origins once deployed, so the token travels in the response body and comes
back as `Authorization: Bearer <token>`, never as a cookie.

JWT_SECRET_KEY signs the tokens. Without it (local runs, tests) a random key is made per
process, so tokens stop working on restart: fine anywhere except a deployed app, where the
platform always sets it.
"""

import os
import secrets
from datetime import UTC, datetime, timedelta
from typing import Annotated
from uuid import uuid4

import bcrypt
import jwt
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.errors import NOT_AUTHENTICATED, ApiException
from app.models import User, UserSession

ADMIN_ROLE = "admin"
USER_ROLE = "user"
TOKEN_LIFETIME = timedelta(hours=12)

_ALGORITHM = "HS256"
_SECRET = os.getenv("JWT_SECRET_KEY") or secrets.token_urlsafe(32)
bearer = HTTPBearer(auto_error=False)


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), hashed.encode())
    except ValueError:  # not a bcrypt hash
        return False


def find_user(session: Session, email: str) -> User | None:
    return session.scalars(select(User).where(User.email == email)).first()


def ensure_user(session: Session, *, email: str, password: str, role: str) -> bool:
    """Create the user unless one with this email exists. True when it was created."""
    if find_user(session, email) is not None:
        return False
    try:
        with session.begin_nested():
            session.add(
                User(id=str(uuid4()), email=email, password_hash=hash_password(password), role=role)
            )
    except IntegrityError:  # a concurrent request made the same email first
        return False
    return True


def session_lifetime() -> timedelta:
    """Inactivity allowed before a session ends (SESSION_LIFETIME_SECONDS, default 30 min)."""
    seconds = os.getenv("SESSION_LIFETIME_SECONDS") or os.getenv("SESSION_INACTIVITY_SECONDS")
    return timedelta(seconds=int(seconds or "1800"))


def issue_token(db: Session, user: User) -> str:
    now = datetime.now(UTC)
    sid = str(uuid4())
    db.add(UserSession(id=sid, user_id=user.id, last_active_at=now))
    db.flush()
    claims = {
        "sid": sid,
        "sub": user.id,
        "role": user.role,
        "iat": now,
        "exp": now + TOKEN_LIFETIME,
    }
    return jwt.encode(claims, _SECRET, algorithm=_ALGORITHM)


def _refused() -> ApiException:
    return ApiException(NOT_AUTHENTICATED, headers={"WWW-Authenticate": "Bearer"})


def current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
    session: Annotated[Session, Depends(get_db)],
) -> User:
    """The signed-in user. Add `Depends(current_user)` to any route that needs one."""
    if credentials is None:
        raise _refused()
    try:
        claims = jwt.decode(credentials.credentials, _SECRET, algorithms=[_ALGORITHM])
        key = str(claims["sub"])
        sid = str(claims["sid"])
    except (jwt.PyJWTError, KeyError):
        raise _refused() from None
    record = session.get(UserSession, sid)
    now = datetime.now(UTC)
    if record is None or record.revoked or now - record.last_active_at > session_lifetime():
        raise _refused()
    user = session.get(User, key)
    if user is None:
        raise _refused()
    record.last_active_at = now
    session.commit()
    return user


def end_session(db: Session, token: str) -> None:
    """End the session a token belongs to, at once."""
    try:
        sid = str(jwt.decode(token, _SECRET, algorithms=[_ALGORITHM])["sid"])
    except (jwt.PyJWTError, KeyError):
        return
    record = db.get(UserSession, sid)
    if record is not None:
        record.revoked = True
        db.commit()
