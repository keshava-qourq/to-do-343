# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| POST | /auth/login | login | `backend/app/auth.py:134` | — |
| POST | /auth/login | login | `backend/app/routers/auth.py:41` | Log in with email and password. Every failure returns the same generic 401. |
| POST | /auth/logout | logout | `backend/app/routers/auth.py:56` | — |
| GET | /auth/me | me | `backend/app/auth.py:142` | — |
| GET | /auth/me | me | `backend/app/routers/auth.py:75` | Return the signed-in user. |
| POST | /auth/signup | signup | `backend/app/routers/auth.py:94` | Create an account and start a session. |
| GET | /health | health | `backend/app/main.py:91` | Liveness probe, and the only route here that is not a stub. |
| GET | /tasks | list_tasks | `backend/app/routers/tasks.py:61` | — |
| POST | /tasks | create_task | `backend/app/routers/tasks.py:25` | — |
| DELETE | /tasks/{task_id} | delete_task | `backend/app/routers/tasks.py:142` | — |
| GET | /tasks/{task_id} | get_task | `backend/app/routers/tasks.py:119` | — |
| PATCH | /tasks/{task_id} | update_task | `backend/app/routers/tasks.py:84` | — |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
_Code matches the designed API._
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `f1ea80e`
<!-- sdlc:auto:end source -->
