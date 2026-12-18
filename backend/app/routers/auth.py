"""Sign-up route."""

import re
from typing import Annotated, Any

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session

from app.auth import _KEY, USER_ROLE, ensure_user, find_user, issue_token
from app.database import get_db
from app.errors import EMAIL_ALREADY_REGISTERED
from app.schemas import ErrorResponse, SignupRequest, SignupResponse, UserRead

router = APIRouter(prefix="/auth", tags=["Auth"])

_EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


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
    return SignupResponse(
        token=issue_token(user),
        user=UserRead(id=str(getattr(user, _KEY)), email=user.email, role=user.role),
    )
