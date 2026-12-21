"""No sharing or assignment (US-005)."""

import secrets

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.auth import USER_ROLE, ensure_user

FORBIDDEN_WORDS = (
    "share",
    "shared",
    "assign",
    "assignee",
    "assigned",
    "owner",
    "user",
    "member",
    "collaborator",
)
PERSONAL_KEYS = {"id", "title", "notes", "dueDate", "done", "createdAt", "updatedAt"}


def _login(client: TestClient, db_session: Session, email: str) -> dict[str, str]:
    pw = "Pw1-" + secrets.token_urlsafe(12)
    ensure_user(db_session, email=email, password=pw, role=USER_ROLE)
    login = client.post("/auth/login", json={"email": email, "password": pw})
    assert login.status_code == 200, login.text
    tok = login.json()["token"]
    return {"Authorization": f"Bearer {tok}"}


def _nora_task(client: TestClient, headers: dict[str, str]) -> dict:
    created = client.post(
        "/tasks",
        json={"title": "Plan weekly review", "notes": "Prepare agenda", "dueDate": "2030-06-14"},
        headers=headers,
    )
    assert created.status_code == 201, created.text
    return created.json()


def _assert_personal_only(task: dict) -> None:
    for key in task:
        lowered = key.lower()
        for word in FORBIDDEN_WORDS:
            assert word not in lowered, f"unexpected field {key}"
    assert {"title", "notes", "dueDate", "done"} <= set(task)


def test_tc092_viewing_a_task_shows_no_sharing_or_assignment_information(
    client: TestClient, db_session: Session
) -> None:
    nora = _login(client, db_session, "nora@example.com")
    task = _nora_task(client, nora)

    one = client.get(f"/tasks/{task['id']}", headers=nora)
    assert one.status_code == 200, one.text
    body = one.json()
    assert body["title"] == "Plan weekly review"
    assert body["notes"] == "Prepare agenda"
    assert body["dueDate"] == "2030-06-14"
    assert body["done"] is False
    assert body["createdAt"]
    assert body["updatedAt"]
    _assert_personal_only(body)

    listed = client.get("/tasks", headers=nora)
    assert listed.status_code == 200, listed.text
    assert len(listed.json()) == 1
    for item in listed.json():
        _assert_personal_only(item)


def test_tc093_editing_a_task_offers_no_sharing_or_assignment_result(
    client: TestClient, db_session: Session
) -> None:
    nora = _login(client, db_session, "nora@example.com")
    task = _nora_task(client, nora)

    patched = client.patch(
        f"/tasks/{task['id']}", json={"title": "Plan weekly review with notes"}, headers=nora
    )

    assert patched.status_code == 200, patched.text
    body = patched.json()
    assert body["title"] == "Plan weekly review with notes"
    _assert_personal_only(body)


def test_tc094_a_task_is_not_reachable_by_another_user(
    client: TestClient, db_session: Session
) -> None:
    nora = _login(client, db_session, "nora@example.com")
    ravi = _login(client, db_session, "ravi@example.com")
    task = _nora_task(client, nora)

    listed = client.get("/tasks", headers=ravi)
    assert listed.status_code == 200, listed.text
    assert listed.json() == []
    assert "Plan weekly review" not in listed.text

    refused = client.get(f"/tasks/{task['id']}", headers=ravi)
    assert refused.status_code == 404, refused.text
