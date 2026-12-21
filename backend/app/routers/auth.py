"""Sign-up route."""

import re
from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from app.auth import (
    _KEY,
    USER_ROLE,
    _bearer,
    current_user,
    end_session,
    ensure_user,
    find_user,
    issue_token,
    verify_password,
)
from app.database import get_db
from app.errors import EMAIL_ALREADY_REGISTERED, INVALID_CREDENTIALS, NOT_AUTHENTICATED
from app.models import User
from app.schemas import (
    ErrorResponse,
    LoginRequest,
    LoginResponse,
    SignupRequest,
    SignupResponse,
    UserRead,
)

router = APIRouter(prefix="/auth", tags=["Auth"])

_EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


_NOT_IMPLEMENTED = HTTPException(status.HTTP_501_NOT_IMPLEMENTED, "Not implemented yet.")


@router.post(
    "/login",
    response_model=LoginResponse,
    responses={
        INVALID_CREDENTIALS.status: {
            "model": ErrorResponse,
            "description": INVALID_CREDENTIALS.message,
        },
    },
)
def login(body: LoginRequest, session: Annotated[Session, Depends(get_db)]) -> Any:
    """Log in with email and password. Every failure returns the same generic 401."""
    user = find_user(session, body.email.strip())
    if user is None or not verify_password(body.password, user.password_hash or ""):
        return JSONResponse(
            status_code=INVALID_CREDENTIALS.status,
            content={"code": INVALID_CREDENTIALS.code, "message": INVALID_CREDENTIALS.message},
        )
    token = issue_token(session, user)
    session.commit()
    return LoginResponse(token=token)


@router.post(
    "/logout",
    status_code=status.HTTP_204_NO_CONTENT,
    responses={
        NOT_AUTHENTICATED.status: {
            "model": ErrorResponse,
            "description": NOT_AUTHENTICATED.message,
        },
    },
)
def logout(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
    user: Annotated[User, Depends(current_user)],
    session: Annotated[Session, Depends(get_db)],
) -> None:
    """Revoke the current session on the server."""
    if credentials is not None:
        end_session(session, credentials.credentials)


@router.get(
    "/me",
    response_model=UserRead,
    responses={
        NOT_AUTHENTICATED.status: {
            "model": ErrorResponse,
            "description": NOT_AUTHENTICATED.message,
        },
    },
)
def me(user: Annotated[User, Depends(current_user)]) -> Any:
    """Return the signed-in user."""
    return UserRead(id=str(getattr(user, _KEY)), email=user.email, role=user.role)


def _field_error(field: str, message: str) -> dict[str, Any]:
    return {"loc": ["body", field], "msg": message, "type": "value_error"}


@router.post(
    "/signup",
    status_code=status.HTTP_201_CREATED,
    response_model=SignupResponse,
    responses={
        EMAIL_ALREADY_REGISTERED.status: {
            "model": ErrorResponse,
            "description": EMAIL_ALREADY_REGISTERED.message,
        },
    },
)
def signup(body: SignupRequest, session: Annotated[Session, Depends(get_db)]) -> Any:
    """Create an account and start a session."""
    email = body.email.strip()
    errors = []
    if len(email) > 255 or not _EMAIL.match(email):
        errors.append(_field_error("email", "Enter a valid email address."))
    if not body.password.strip():
        errors.append(_field_error("password", "Password is required."))
    if errors:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_ENTITY, detail=errors)
    if not ensure_user(session, email=email, password=body.password, role=USER_ROLE):
        return JSONResponse(
            status_code=EMAIL_ALREADY_REGISTERED.status,
            content={
                "code": EMAIL_ALREADY_REGISTERED.code,
                "message": EMAIL_ALREADY_REGISTERED.message,
            },
        )
    session.commit()
    user = find_user(session, email)
    assert user is not None
    token = issue_token(session, user)
    session.commit()
    return SignupResponse(
        token=token,
        user=UserRead(id=str(getattr(user, _KEY)), email=user.email, role=user.role),
    )
