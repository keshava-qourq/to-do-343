"""Application entrypoint: wires the routers (app/routers/), the middleware and the startup."""

import os
from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, RedirectResponse
from sqlalchemy import inspect

from app.database import DATABASE_URL, engine
from app.errors import ApiException
from app.routers import auth as auth_router
from app.routers import tasks as tasks_router
from app.seed import seed_from_env

_ALEMBIC_INI = Path(__file__).resolve().parent.parent / "alembic.ini"


def prepare_database() -> None:
    """Bring the database up to the migrations when the application starts.

    The schema comes from the Alembic migrations in alembic/versions/, never from
    `create_all`, which cannot change a table that already exists. A database that
    `create_all` built before there were migrations has tables but no migration record:
    the first migration describes what it built, so it is marked as applied and only the
    later ones run.
    """
    if not _ALEMBIC_INI.is_file():
        raise RuntimeError(
            "alembic.ini is missing beside app/, so the database cannot be prepared. "
            "Restore alembic.ini and alembic/ (the Dockerfile copies both into the image)."
        )
    from alembic import command
    from alembic.config import Config
    from alembic.script import ScriptDirectory

    config = Config(str(_ALEMBIC_INI))
    config.set_main_option("script_location", str(_ALEMBIC_INI.parent / "alembic"))
    config.set_main_option("sqlalchemy.url", DATABASE_URL.replace("%", "%%"))
    tables = set(inspect(engine).get_table_names())
    if tables and "alembic_version" not in tables:
        command.stamp(config, ScriptDirectory.from_config(config).get_base())
    command.upgrade(config, "head")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Prepares the database and seeds the first users (app/seed.py) on startup and not at
    import, so importing the application never opens a connection. A test can therefore
    point `get_db` at a database of its own, and a deployment whose `DATABASE_URL` names a
    server that is not up fails where you can read the error, not while pytest collects.
    """
    prepare_database()
    seed_from_env()
    yield


app = FastAPI(
    title="To-do",
    description="To do app",
    version="0.1.0",
    lifespan=lifespan,
)

# The SPA runs on a different origin than the API, so the browser refuses its calls
# unless that origin is allowed here. In development that is the Vite dev server; when
# deployed, the platform injects the frontend's real URL as ALLOWED_ORIGINS (comma
# separated). Point ALLOWED_ORIGINS at the real thing and nothing else has to change.
_dev_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
]
_allowed_origins = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins or _dev_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def enforce_https(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    """Unless ENFORCE_HTTPS=false (local runs): redirect plain HTTP to https, trusting the proxy's
    X-Forwarded-Proto header, and send HSTS on every https answer."""
    if os.getenv("ENFORCE_HTTPS", "true").strip().lower() == "false":
        return await call_next(request)
    proto = request.headers.get("x-forwarded-proto", request.url.scheme).split(",")[0].strip()
    # A local run: a client on this machine talking to a loopback address, with no proxy in
    # between (a proxy always sets x-forwarded-proto). There is no network to protect and no
    # certificate for localhost, so a redirect would only break the app for its own browser.
    loopback = {"127.0.0.1", "::1", "localhost"}
    local_run = (
        "x-forwarded-proto" not in request.headers
        and request.client is not None
        and request.client.host in loopback
        and request.url.hostname in loopback
    )
    if proto != "https" and not local_run and request.url.path != "/health":
        return RedirectResponse(str(request.url.replace(scheme="https")), status_code=307)
    response = await call_next(request)
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    return response


@app.exception_handler(ApiException)
async def api_exception_handler(request: Request, exc: ApiException) -> JSONResponse:
    """Every API error is a top-level {code, message} body, the ErrorResponse model."""
    return JSONResponse(
        status_code=exc.error.status,
        content={"code": exc.error.code, "message": exc.error.message},
        headers=exc.headers,
    )


app.include_router(auth_router.router)
app.include_router(tasks_router.router)


@app.get("/health")
async def health() -> dict[str, str]:
    """Liveness probe."""
    return {"status": "ok"}
