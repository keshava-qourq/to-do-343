"""US-014: the API functions the desktop and mobile screens rely on."""

import secrets

from fastapi.testclient import TestClient


def _items(body: object) -> list[dict]:
    return body.get("items", []) if isinstance(body, dict) else body


def test_tc098_desktop_user_can_sign_up_log_in_and_manage_tasks(client: TestClient) -> None:
    email = "nora@example.com"
    pw = secrets.token_urlsafe(16)

    signup = client.post("/auth/signup", json={"email": email, "password": pw})
    assert signup.status_code == 201, signup.text
    assert signup.json()["token"]
    assert signup.json()["user"]["email"] == email

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    assert tok
    headers = {"Authorization": f"Bearer {tok}"}

    created = client.post(
        "/tasks",
        json={"title": "Plan team meeting", "notes": "Agenda for Monday", "dueDate": "2030-06-14"},
        headers=headers,
    )
    assert created.status_code == 201, created.text
    body = created.json()
    assert body["title"] == "Plan team meeting"
    assert body["notes"] == "Agenda for Monday"
    assert body["dueDate"] == "2030-06-14"
    assert body["done"] is False
    task_id = body["id"]

    listed = client.get("/tasks", headers=headers)
    assert listed.status_code == 200, listed.text
    items = _items(listed.json())
    assert len(items) == 1
    assert items[0]["title"] == "Plan team meeting"

    patched = client.patch(
        f"/tasks/{task_id}",
        json={"title": "Plan team offsite", "isDone": True},
        headers=headers,
    )
    assert patched.status_code == 200, patched.text
    assert patched.json()["title"] == "Plan team offsite"
    assert patched.json()["done"] is True

    deleted = client.delete(f"/tasks/{task_id}", headers=headers)
    assert deleted.status_code == 200, deleted.text
    assert deleted.json() == {"id": task_id, "deleted": True}

    after = client.get("/tasks", headers=headers)
    assert after.status_code == 200, after.text
    assert _items(after.json()) == []


def test_tc100_mobile_session_reload_errors_and_logout(client: TestClient) -> None:
    email = "omar@example.com"
    pw = secrets.token_urlsafe(16)
    bad = secrets.token_urlsafe(16)

    mistyped = client.post("/auth/signup", json={"email": "omar-at-example.com", "password": pw})
    assert mistyped.status_code == 422, mistyped.text

    signup = client.post("/auth/signup", json={"email": email, "password": pw})
    assert signup.status_code == 201, signup.text
    assert signup.json()["token"]
    assert signup.json()["user"]["email"] == email

    refused = client.post("/auth/login", json={"email": email, "password": bad})
    assert refused.status_code == 401, refused.text

    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    assert tok
    headers = {"Authorization": f"Bearer {tok}"}

    me = client.get("/auth/me", headers=headers)
    assert me.status_code == 200, me.text
    assert me.json()["email"] == email

    empty = client.post("/tasks", json={"title": ""}, headers=headers)
    assert empty.status_code == 422, empty.text

    logout = client.post("/auth/logout", headers=headers)
    assert logout.status_code == 204, logout.text

    again = client.get("/auth/me", headers=headers)
    assert again.status_code == 401, again.text
