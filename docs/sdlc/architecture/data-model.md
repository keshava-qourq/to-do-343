# Data Model

<!-- sdlc:auto:start entities -->
### users

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| email | varchar(320) unique, stored lower-case | False | — | False |
| password_hash | varchar(255) | False | — | False |
| is_active | boolean default true | False | — | False |
| created_at | timestamptz | False | — | False |

### sessions

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| user_id | uuid | False | users.id | False |
| token_hash | char(64) unique (SHA-256 of opaque token) | False | — | False |
| created_at | timestamptz | False | — | False |
| last_seen_at | timestamptz | False | — | False |
| expires_at | timestamptz | False | — | False |
| revoked_at | timestamptz | False | — | True |

### tasks

| Field | Type | PK | FK | Nullable |
|---|---|---|---|---|
| id | uuid | True | — | False |
| user_id | uuid (indexed with is_done, due_date) | False | users.id | False |
| title | varchar(200) | False | — | False |
| notes | text | False | — | True |
| due_date | date | False | — | True |
| is_done | boolean default false | False | — | False |
| created_at | timestamptz | False | — | False |
| updated_at | timestamptz | False | — | False |
<!-- sdlc:auto:end entities -->

<!-- sdlc:auto:start relationships -->
| Source | Target | Type |
|---|---|---|
| users | sessions | one-to-many |
| users | tasks | one-to-many |
<!-- sdlc:auto:end relationships -->

<!-- sdlc:auto:start er-diagram -->
```mermaid
erDiagram
  users {
    uuid id PK
    varchar_320__unique__stored_lower_case email
    varchar_255_ password_hash
    boolean_default_true is_active
    timestamptz created_at
  }
  sessions {
    uuid id PK
    uuid user_id FK
    char_64__unique__SHA_256_of_opaque_token_ token_hash
    timestamptz created_at
    timestamptz last_seen_at
    timestamptz expires_at
    timestamptz revoked_at
  }
  tasks {
    uuid id PK
    uuid__indexed_with_is_done__due_date_ user_id FK
    varchar_200_ title
    text notes
    date due_date
    boolean_default_false is_done
    timestamptz created_at
    timestamptz updated_at
  }
  users ||--o{ sessions : "one-to-many"
  users ||--o{ tasks : "one-to-many"
```
<!-- sdlc:auto:end er-diagram -->
