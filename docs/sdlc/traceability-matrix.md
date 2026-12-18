# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Sign up with email and password | US-001 | 1 | POST /auth/signup, api, db, sessions, users, web_spa | backend/app/errors.py, backend/app/main.py, backend/app/routers/auth.py, backend/app/schemas.py, backend/tests/integration/test_signup.py +27 more | 80be72b | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | f1ea80e113d2 |
| US-002 | EPIC-001 | Log in and log out | US-002 | 1 | GET /auth/me, POST /auth/login, POST /auth/logout, api, sessions, users, web_spa | backend/app/errors.py, backend/app/routers/auth.py, backend/app/schemas.py, backend/tests/integration/test_auth.py, backend/tests/integration/test_session.py +7 more | 74f0168 | delivered | succeeded | 0 | No tests | 0/4 tested · 0/4 passing | f1ea80e113d2 |
| US-003 | EPIC-001 | Session expiry and credential protection | US-003 | 3 | GET /auth/me, api, db, sessions, users, web_spa | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-004 | EPIC-002 | See only my own tasks | US-004 | 2 | DELETE /tasks/{task_id}, GET /tasks, GET /tasks/{task_id}, PATCH /tasks/{task_id}, api, db, tasks, users | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-005 | EPIC-002 | No sharing or assignment | US-005 | 3 | tasks, web_spa | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-006 | EPIC-002 | Guidance on sensitive information | US-006 | 2 | web_spa | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-007 | EPIC-003 | Create a task | US-007 | 1 | POST /tasks, api, db, tasks, web_spa | backend/alembic/versions/0002_tasks.py, backend/app/main.py, backend/app/models.py, backend/app/routers/tasks.py, backend/app/schemas.py +6 more | a6f8ec0 | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | f1ea80e113d2 |
| US-008 | EPIC-003 | Edit a task | US-008 | 1 | PATCH /tasks/{task_id}, api, tasks, web_spa | backend/tests/integration/test_task_edit.py, backend/tests/unit/test_task_update.py, frontend/src/screens/TaskEditor.test.tsx, frontend/src/screens/TaskEditor.tsx | 0ee2a5e | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | f1ea80e113d2 |
| US-009 | EPIC-003 | Mark a task done or not done | US-009 | 1 | PATCH /tasks/{task_id}, api, tasks, web_spa | backend/app/errors.py, backend/app/routers/tasks.py, backend/app/schemas.py, backend/tests/integration/test_task_done.py, backend/tests/unit/test_task_update.py +4 more | bc460b3 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | f1ea80e113d2 |
| US-010 | EPIC-003 | Delete a task | US-010 | 1 | DELETE /tasks/{task_id}, api, tasks, web_spa | backend/app/routers/tasks.py, backend/app/schemas.py, backend/tests/integration/test_tasks_delete.py, backend/tests/unit/test_tasks_delete.py, frontend/src/api/openapi.json +3 more | dd30fe0 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | f1ea80e113d2 |
| US-011 | EPIC-004 | Task list home screen | US-011 | 2 | GET /tasks, api, tasks, web_spa | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-012 | EPIC-004 | Filter tasks by status | US-012 | 2 | GET /tasks, api, tasks, web_spa | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-013 | EPIC-004 | Sort tasks by due date | US-013 | 2 | GET /tasks, api, tasks, web_spa | — | — | not started | not run | 0 | No tests | 0/4 tested · 0/4 passing | — |
| US-014 | EPIC-005 | Use the app on desktop and mobile browsers | US-014 | 3 | web_spa | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-015 | EPIC-006 | Setup guide | US-015 | 2 | api, db, web_spa | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-016 | EPIC-006 | User guide | US-016 | 2 | web_spa | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
<!-- sdlc:auto:end matrix -->
