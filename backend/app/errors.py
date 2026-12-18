"""Error codes: one constant per error an endpoint returns."""

from dataclasses import dataclass


@dataclass(frozen=True)
class ApiError:
    code: str
    status: int
    message: str


EMAIL_ALREADY_REGISTERED = ApiError(
    code="EMAIL_ALREADY_REGISTERED",
    status=409,
    message="An account already exists for this email address.",
)
