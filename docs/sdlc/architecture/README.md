# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-001 · approved · source: architecture:v1

A small, private to-do web app sized for hundreds of users. A React SPA calls a FastAPI API over HTTPS from a different origin, and the API stores data in PostgreSQL. The design uses three tables and no extra services.

- Version 1, status approved.
- SPA: React 19 on Firebase Hosting.
- API: FastAPI 0.115 on a Compute Engine VM, called over HTTPS from a different origin.
- Data: Cloud SQL for PostgreSQL 16.
- Auth: email and password sign-up and login. The API returns an opaque session token in the response body, and the SPA sends it as a Bearer token.
- Sessions are stored server-side. They expire after inactivity or on logout.
- Isolation: every task query is scoped to the signed-in user, so other users' tasks can never be read or changed.
- Only three tables are needed (users, sessions, tasks), with no extra services.
- Sizing: hundreds of users, kept lightweight.

**Related:** ARCH-002, ARCH-003, ARCH-004, ARCH-008

### ARCH-002 · approved · source: architecture:component:web_spa

The web_spa component is a responsive React 19 single-page app. It provides the authentication screens and the task list home screen. It redirects to login when there is no valid session.

- Type: Responsive web app (SPA), React 19.
- Screens: sign-up, login and logout.
- Task list home screen: status filter, due-date sort, create, edit, done toggle, and delete with confirmation.
- Shows the sensitive-information notice on the task form.
- Redirects to login when there is no valid session.
- Responsive layout for desktop and mobile with tap-sized controls.
- Reads the API base URL from VITE_API_BASE_URL.

**Related:** ARCH-001, ARCH-003

### ARCH-003 · approved · source: architecture:component:api

The api component is a FastAPI 0.115 REST API. It handles accounts, server-side sessions and per-user task CRUD with filtering and sorting. CORS is limited to the web app origin.

- Type: REST API, FastAPI 0.115.
- Account sign-up and login with hashed passwords.
- Issues, validates, expires and revokes opaque server-side session tokens.
- Task CRUD, filtering and sorting, always scoped to the authenticated user.
- Input validation with clear error messages.
- CORS limited to the web app origin.

**Related:** ARCH-001, ARCH-002, ARCH-004, ARCH-009, ARCH-010

### ARCH-004 · approved · source: architecture:component:db

The db component is a PostgreSQL 16 relational database. It stores users, sessions and tasks. It is encrypted at rest by the managed service, and connections use TLS.

- Type: Relational database, PostgreSQL 16.
- Stores users (hashed passwords), sessions (hashed tokens) and tasks.
- Encrypted at rest by the managed service.
- Connections use TLS.

**Related:** ARCH-001, ARCH-003, ARCH-008

### ARCH-005 · approved · source: architecture:critical_path:auth-session

Sign-up, login and session validation. Passwords are hashed with Argon2, and sessions use random opaque tokens, of which only the SHA-256 is stored. Every protected request resolves the token to a user.

- Sign-up creates the account with an Argon2-hashed password and issues a random opaque token.
- Only the SHA-256 of the token is stored.
- Every protected request resolves the token to a user.
- Revoked or idle-expired sessions are rejected.
- last_seen_at is refreshed on each protected request.
- Login failures return one generic error.

**Related:** ARCH-003, ARCH-008, ARCH-009

### ARCH-006 · approved · source: architecture:critical_path:list-tasks

Listing tasks with filter and sort, with per-user isolation. Only the signed-in user's tasks are returned. Tasks without a due date always sort last.

- Returns only the signed-in user's tasks.
- Optional status filter: all, open or done.
- Due-date sort: asc or desc, with tasks lacking a due date always last.
- The filter stays applied when the sort changes.

**Related:** ARCH-003, ARCH-008, ARCH-010

### ARCH-007 · approved · source: architecture:critical_path:task-mutations

Create, edit, complete and delete a task. Input is validated, and each mutation loads the task by id AND user_id. A task owned by someone else returns 404 and stays unchanged.

- Validation: title is required and trimmed. Notes and due date are optional.
- Each mutation loads the task by id AND user_id.
- A task that belongs to someone else returns 404 and stays unchanged.

**Related:** ARCH-003, ARCH-008, ARCH-010

### ARCH-008 · approved · source: architecture:entities

The data model has three entities: users, sessions and tasks. Sessions and tasks each reference a user.

- users: id, email, password_hash, is_active, created_at.
- sessions: id, user_id, token_hash, created_at, last_seen_at, expires_at, revoked_at.
- tasks: id, user_id, title, notes, due_date, is_done, created_at, updated_at.

**Related:** ARCH-004, ARCH-005, ARCH-006, ARCH-007

### ARCH-009 · approved · source: architecture:endpoints:auth

Four authentication endpoints cover sign-up, login, logout and checking the current user. Login failures always return the same generic 401.

- POST /auth/signup: create an account and start a session. Returns 409 if the email is already registered. Returns 422 with field messages for an invalid email or empty password.
- POST /auth/login: log in with email and password. Any failure returns the same generic 401 message.
- POST /auth/logout: revoke the current session on the server.
- GET /auth/me: return the signed-in user. The SPA uses it to check whether a stored token is still valid.

**Related:** ARCH-003, ARCH-005

### ARCH-010 · approved · source: architecture:endpoints:tasks

Five task endpoints cover list, create, get, partial update and delete. All are scoped to the caller. Tasks not owned by the caller return 404.

- GET /tasks: list the caller's own tasks. Query: status=all|open|done (default all), order=asc|desc by due date (default asc). Tasks with no due date are always last.
- POST /tasks: create a task. Title is required. Notes and due_date are optional. New tasks are not done. An empty title returns 422.
- GET /tasks/{task_id}: get one of the caller's tasks. Returns 404 for any task not owned by the caller.
- PATCH /tasks/{task_id}: partial update of title, notes, due_date (null clears it) or is_done. Used for edit and for marking done or not done. An empty title returns 422 and the old title is kept. A non-owned task returns 404 and is unchanged.
- DELETE /tasks/{task_id}: permanently delete one of the caller's tasks. The SPA asks for confirmation first. A non-owned task returns 404 and is unchanged.

**Related:** ARCH-003, ARCH-006, ARCH-007

### ARCH-011 · approved · source: architecture:deployment_nodes

The system deploys on Google Cloud across seven nodes. They cover the SPA host, an HTTPS load balancer, the API VM, the database, the image registry, secrets and CI/CD. CI/CD uses Workload Identity Federation, so no long-lived keys are needed.

- Web frontend (Firebase Hosting): static build of the React 19 SPA, HTTPS enforced, built with VITE_API_BASE_URL pointing at the API origin.
- API HTTPS endpoint (Google Cloud external HTTPS load balancer with Google-managed certificate): terminates TLS on the API's own hostname and forwards to the VM over the VPC.
- API server (Compute Engine VM): one Docker container running FastAPI 0.115 under uvicorn, with the image pulled from Artifact Registry.
- Database (Cloud SQL for PostgreSQL 16): managed PostgreSQL 16, private IP, encryption at rest, automated backups.
- Container registry (Artifact Registry): stores the API Docker image.
- Secrets and settings (Secret Manager): holds DATABASE_URL and other settings, read by the VM service account at start.
- CI/CD (GitHub Actions with Workload Identity Federation): builds and pushes the image, deploys the SPA to Firebase Hosting and rolls out the API container, with no long-lived keys.

**Related:** ARCH-001, ARCH-002, ARCH-003, ARCH-004

### ARCH-012 · approved · source: architecture:technology_decision:frontend

Frontend: React 19. It suits a single-screen task list with instant filter and sort and a responsive layout. No alternatives were recorded.

- Choice: React 19.
- Alternatives: none recorded.
- Rationale: a single-screen task list with instant filter and sort and a responsive layout.
- Hosting: a SPA on Firebase Hosting, with the API base URL read from VITE_API_BASE_URL.

**Related:** ARCH-002

### ARCH-013 · approved · source: architecture:technology_decision:backend

Backend: FastAPI 0.115. The API surface is small (auth plus task CRUD). Pydantic validation gives clear error messages. No alternatives were recorded.

- Choice: FastAPI 0.115.
- Alternatives: none recorded.
- Rationale: small API surface (auth plus task CRUD). Pydantic validation gives clear error messages. A dependency resolves the current user so every task query is scoped to that user.

**Related:** ARCH-003

### ARCH-014 · approved · source: architecture:technology_decision:database

Database: PostgreSQL 16, run as Cloud SQL for PostgreSQL. The records are simple and relational, and the same database also holds sessions. No alternatives were recorded.

- Choice: PostgreSQL 16, run as Cloud SQL for PostgreSQL.
- Alternatives: none recorded.
- Rationale: simple relational records owned by one user. Filtering by status and sorting by due date with NULLS LAST are plain SQL. The same database holds sessions, so no cache or extra store is needed.

**Related:** ARCH-004, ARCH-008

### ARCH-015 · approved · source: architecture:technology_decision:cloud

Cloud: Google Cloud hosts every part of the system. HTTPS comes from Firebase Hosting for the SPA and a Google-managed certificate on the load balancer for the API. No alternatives were recorded.

- Choice: Google Cloud.
- Alternatives: none recorded.
- Services: Compute Engine VM for the API container, Cloud SQL for the database, Firebase Hosting for the SPA, Artifact Registry, Secret Manager, and Workload Identity Federation for deploys.
- HTTPS: from Firebase Hosting and a Google-managed certificate on the load balancer.

**Related:** ARCH-011
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web_spa | Responsive web app (SPA) | React 19 | Sign-up, login and logout screens. Task list home screen with status filter, due-date sort, create, edit, done toggle and delete with confirmation. Shows the sensitive-information notice on the task form. Redirects to login when there is no valid session. Responsive layout for desktop and mobile with tap-sized controls. Reads the API base URL from VITE_API_BASE_URL. | api |
| api | REST API | FastAPI 0.115 | Account sign-up and login with hashed passwords. Issues, validates, expires and revokes opaque server-side session tokens. Task CRUD, filtering and sorting, always scoped to the authenticated user. Input validation with clear error messages. CORS limited to the web app origin. | db |
| db | Relational database | PostgreSQL 16 | Stores users (hashed passwords), sessions (hashed tokens) and tasks. Encrypted at rest by the managed service, and connections use TLS. | — |

```mermaid
graph TD
  c_web_spa["Responsive web app (SPA)"]
  c_api["REST API"]
  c_db["Relational database"]
  c_web_spa --> c_api
  c_api --> c_db
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Sign up, login and session validation

Creates accounts with an Argon2-hashed password and issues a random opaque token. Only the SHA-256 of the token is stored. Every protected request resolves the token to a user, rejects revoked or idle-expired sessions, and refreshes last_seen_at. Login failures return one generic error.

- **Components:** web_spa, api, db
- **Modules:** app/auth/router.py, app/auth/security.py, app/auth/dependencies.py, app/models/user.py, app/models/session.py, src/auth/AuthContext.tsx, src/auth/RequireAuth.tsx
- **Key functions:** signup(email, password) -> token, user, login(email, password) -> token, user, hash_password(plain) / verify_password(plain, hash), create_session(user_id) -> raw_token, get_current_user(authorization_header) -> User, logout(token)

```mermaid
sequenceDiagram
  participant B as Browser SPA
  participant A as FastAPI
  participant D as PostgreSQL
  B->>A: POST /auth/login email, password
  A->>D: SELECT user by normalized email
  D-->>A: user row with password_hash
  A->>A: verify Argon2 hash
  alt invalid
    A-->>B: 401 generic error
  else valid
    A->>D: INSERT session with token_hash, expires_at
    A-->>B: 200 token in body
    B->>B: store token, route to task list
  end
  B->>A: GET /tasks with Bearer token
  A->>D: find session by token_hash, check revoked and idle expiry
  D-->>A: session and user
  A->>D: UPDATE last_seen_at
  A-->>B: 200 tasks
  B->>A: POST /auth/logout
  A->>D: set revoked_at
  A-->>B: 204
```

### List tasks with filter and sort (per-user isolation)

Returns only the signed-in user's tasks. Optional status filter (all, open, done) and due-date sort (asc or desc) with tasks lacking a due date always last. The filter stays applied when the sort changes.

- **Components:** web_spa, api, db
- **Modules:** app/tasks/router.py, app/tasks/service.py, app/models/task.py, src/tasks/TaskListPage.tsx, src/tasks/useTasks.ts
- **Key functions:** list_tasks(user, status, order) -> list[Task], build_query(user_id, status, order) -> SELECT ... WHERE user_id = :uid ORDER BY due_date ASC\|DESC NULLS LAST, created_at

```mermaid
sequenceDiagram
  participant B as Browser SPA
  participant A as FastAPI
  participant D as PostgreSQL
  B->>A: GET /tasks?status=open&order=asc with Bearer token
  A->>A: resolve current user from session
  A->>D: SELECT tasks WHERE user_id = me AND is_done = false ORDER BY due_date ASC NULLS LAST
  D-->>A: rows
  A-->>B: 200 task list
  B->>B: render list or empty-state message
```

### Create, edit, complete and delete a task

Mutations validate input (title required and trimmed, notes and due date optional). Each one loads the task by id AND user_id. A task that belongs to someone else returns 404 and stays unchanged.

- **Components:** web_spa, api, db
- **Modules:** app/tasks/router.py, app/tasks/service.py, app/tasks/schemas.py, src/tasks/TaskForm.tsx, src/tasks/DeleteConfirm.tsx
- **Key functions:** create_task(user, payload) -> Task, update_task(user, task_id, patch) -> Task, get_owned_task(user_id, task_id) -> Task or 404, delete_task(user, task_id)

```mermaid
sequenceDiagram
  participant B as Browser SPA
  participant A as FastAPI
  participant D as PostgreSQL
  B->>A: PATCH /tasks/{id} is_done true with Bearer token
  A->>A: resolve current user
  A->>D: UPDATE tasks SET is_done = true WHERE id = :id AND user_id = :uid
  alt no row matched
    A-->>B: 404 not found
  else updated
    D-->>A: updated row
    A-->>B: 200 task
  end
  B->>A: DELETE /tasks/{id} after user confirms
  A->>D: DELETE FROM tasks WHERE id = :id AND user_id = :uid
  A-->>B: 204
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Web frontend | Firebase Hosting | Static build of the React 19 SPA, HTTPS enforced, built with VITE_API_BASE_URL pointing at the API origin | Managed CDN, no configuration | dev |
| API HTTPS endpoint | Google Cloud external HTTPS load balancer with Google-managed certificate | Terminates TLS on the API's own hostname and forwards to the VM over the VPC | Managed | dev |
| API server | Compute Engine VM | One Docker container running FastAPI 0.115 under uvicorn, image pulled from Artifact Registry | Single VM, enough for hundreds of users. Machine size can be raised later. | dev |
| Database | Cloud SQL for PostgreSQL 16 | Managed PostgreSQL 16, private IP, encryption at rest, automated backups | Single small instance | dev |
| Container registry | Artifact Registry | Stores the API Docker image | Managed | dev |
| Secrets and settings | Secret Manager | Holds DATABASE_URL and other settings, read by the VM service account at start | Managed | dev |
| CI/CD | GitHub Actions with Workload Identity Federation | Builds and pushes the image, deploys the SPA to Firebase Hosting and rolls out the API container, with no long-lived keys | n/a | dev |

| Source | Target | Protocol |
|---|---|---|
| Web frontend | API HTTPS endpoint | HTTPS (cross-origin, Bearer token) |
| API HTTPS endpoint | API server | HTTP over private VPC |
| API server | Database | PostgreSQL over TLS, private IP |
| CI/CD | Container registry | HTTPS (Workload Identity Federation) |
| API server | Container registry | HTTPS (image pull) |
| CI/CD | Web frontend | HTTPS (deploy) |

```mermaid
graph LR
  n_Web_frontend["Web frontend<br/>Firebase Hosting"]
  n_API_HTTPS_endpoint["API HTTPS endpoint<br/>Google Cloud external HTTPS load balancer with Google-managed certificate"]
  n_API_server["API server<br/>Compute Engine VM"]
  n_Database["Database<br/>Cloud SQL for PostgreSQL 16"]
  n_Container_registry["Container registry<br/>Artifact Registry"]
  n_Secrets_and_settings["Secrets and settings<br/>Secret Manager"]
  n_CI_CD["CI/CD<br/>GitHub Actions with Workload Identity Federation"]
  n_Web_frontend -->|"HTTPS (cross-origin, Bearer token)"| n_API_HTTPS_endpoint
  n_API_HTTPS_endpoint -->|"HTTP over private VPC"| n_API_server
  n_API_server -->|"PostgreSQL over TLS, private IP"| n_Database
  n_CI_CD -->|"HTTPS (Workload Identity Federation)"| n_Container_registry
  n_API_server -->|"HTTPS (image pull)"| n_Container_registry
  n_CI_CD -->|"HTTPS (deploy)"| n_Web_frontend
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | React 19 | [ADR-0001](adr/frontend.md) |
| Backend | FastAPI 0.115 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | Google Cloud | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
