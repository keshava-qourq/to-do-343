# Setup guide

How to install, configure and run the app on a clean environment, then sign up and log in.
Every value in angle brackets, such as `<db-password>`, is a placeholder: replace it with a
value you choose. Never commit real secrets.

## 1. Requirements

- Python 3.11 or later
- Node.js 20 or later and npm
- PostgreSQL 16 (a local install or a container)

## 2. Install

```bash
git clone <repository-url>
cd <repository-folder>
cd backend && pip install -r requirements.txt && cd ..
cd frontend && npm install && cd ..
```

## 3. Configure

1. Create an empty PostgreSQL database and a user that owns it:

   ```sql
   CREATE USER <db-user> WITH PASSWORD '<db-password>';
   CREATE DATABASE <db-name> OWNER <db-user>;
   ```

2. Copy the example settings and fill in the placeholders:

   ```bash
   cp .env.example .env
   ```

   | Setting | Value |
   | --- | --- |
   | `DATABASE_URL` | `postgresql+psycopg://<db-user>:<db-password>@<db-host>:5432/<db-name>` |
   | `BOOTSTRAP_ADMIN_EMAIL` | optional: `<admin-email>` of a first administrator |
   | `BOOTSTRAP_ADMIN_PASSWORD` | optional: `<admin-password>` for that administrator |

   | `SESSION_INACTIVITY_SECONDS` | optional: seconds of inactivity before a session ends (default 1800) |
   | `ENFORCE_HTTPS` | on by default: plain HTTP is redirected to HTTPS, the proxy's `X-Forwarded-Proto` header is honoured and HSTS is sent. Set `false` only for a local run over `http://localhost` |

3. Export the settings in your shell (for example `set -a; . ./.env; set +a`).

## 4. Run

The database schema is created by the migrations when the backend starts. No account exists
until someone signs up.

```bash
cd backend
uvicorn app.main:app --port 8000
```

Check it: `curl http://localhost:8000/health` returns an OK status.

In a second terminal, start the frontend:

```bash
cd frontend
npm run dev
```

## 5. Sign up and log in

Through the screen: open the address `npm run dev` prints, choose sign up, enter your email
and a password of your own, then log in.

Through the API:

```bash
curl -X POST http://localhost:8000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email": "<your-email>", "password": "<admin-password>"}'

curl -X POST http://localhost:8000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "<your-email>", "password": "<admin-password>"}'
```

Both replies carry a session token. Send it as `Authorization: Bearer <session-token>` to
call `GET /auth/me`, which shows the signed-in user.

## Troubleshooting

- The backend cannot connect: check `DATABASE_URL` and that PostgreSQL is running.
- A login is refused with 401: the email or password is wrong, or you have not signed up yet.
