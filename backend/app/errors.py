"""Error codes: one constant per error an endpoint returns."""

from dataclasses import dataclass


@dataclass(frozen=True)
class ApiError:
    code: str
    status: int
    message: str


class ApiException(Exception):
    """Raised by a route or dependency; main.py answers it with a top-level {code, message}."""

    def __init__(self, error: ApiError, headers: dict[str, str] | None = None) -> None:
        super().__init__(error.message)
        self.error = error
        self.headers = headers


INVALID_CREDENTIALS = ApiError(
    code="INVALID_CREDENTIALS",
    status=401,
    message="Incorrect email or password.",
)

NOT_AUTHENTICATED = ApiError(
    code="NOT_AUTHENTICATED",
    status=401,
    message="Sign in first.",
)

TASK_NOT_FOUND = ApiError(
    code="TASK_NOT_FOUND",
    status=404,
    message="Task not found.",
)

EMAIL_ALREADY_REGISTERED = ApiError(
    code="EMAIL_ALREADY_REGISTERED",
    status=409,
    message="An account already exists for this email address.",
)
