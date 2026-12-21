# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| POST | /auth/login | login | `backend/app/auth.py:159` | — |
| POST | /auth/login | login | `backend/app/routers/auth.py:42` | Log in with email and password. Every failure returns the same generic 401. |
| POST | /auth/logout | logout | `backend/app/routers/auth.py:65` | — |
| GET | /auth/me | me | `backend/app/auth.py:169` | — |
| GET | /auth/me | me | `backend/app/routers/auth.py:85` | Return the signed-in user. |
| POST | /auth/signup | signup | `backend/app/routers/auth.py:104` | Create an account and start a session. |
| GET | /health | health | `backend/app/main.py:110` | Liveness probe, and the only route here that is not a stub. |
| GET | /tasks | list_tasks | `backend/app/routers/tasks.py:61` | — |
| POST | /tasks | create_task | `backend/app/routers/tasks.py:25` | — |
| DELETE | /tasks/{task_id} | delete_task | `backend/app/routers/tasks.py:144` | — |
| GET | /tasks/{task_id} | get_task | `backend/app/routers/tasks.py:121` | — |
| PATCH | /tasks/{task_id} | update_task | `backend/app/routers/tasks.py:86` | — |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
_Code matches the designed API._
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `8e0beb7`
<!-- sdlc:auto:end source -->
