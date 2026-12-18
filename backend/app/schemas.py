"""Pydantic request and response models.

One pair per entity in the approved data model, plus the placeholder every
generated route returns until it has been implemented. Every model is an ApiModel,
so its JSON uses camelCase names (app/api_model.py).
"""

from datetime import date
from typing import Annotated

from pydantic import StringConstraints

from app.api_model import ApiModel


class StubResponse(ApiModel):
    """What a generated route returns until someone implements it.

    A stub that returns a typed body rather than raising keeps the service
    startable and its OpenAPI document complete, so the frontend can be built
    against the agreed shape while the handlers are still being written.
    """

    endpoint: str
    status: str = "not_implemented"
    detail: str = "Scaffolded from the approved API spec; no behaviour yet."


class UserCreate(ApiModel):
    email: str
    role: str


class UserRead(ApiModel):
    id: str
    email: str
    role: str


class SignupRequest(ApiModel):
    email: str
    password: str


class SignupResponse(ApiModel):
    token: str
    user: UserRead


class LoginRequest(ApiModel):
    email: str
    password: str


class LoginResponse(ApiModel):
    token: str
    user: UserRead


class TaskCreate(ApiModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=255)]
    notes: str | None = None
    due_date: date | None = None


class TaskUpdate(ApiModel):
    """Partial update: only the fields sent are changed (see model_fields_set).

    due_date sent as null clears it.
    """

    title: (
        Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=255)]
        | None
    ) = None
    notes: str | None = None
    due_date: date | None = None
    is_done: bool | None = None


class TaskRead(ApiModel):
    id: str
    title: str
    notes: str | None = None
    due_date: date | None = None
    done: bool


class TaskDeleteResponse(ApiModel):
    id: str
    deleted: bool


class ErrorResponse(ApiModel):
    code: str
    message: str
