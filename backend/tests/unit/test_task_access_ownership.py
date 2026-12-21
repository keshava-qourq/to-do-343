from fastapi.testclient import TestClient


def _theirs(admin_client: TestClient) -> str:
    return admin_client.post(
        "/tasks", json={"title": "Theirs", "notes": "n", "dueDate": "2030-06-20"}
    ).json()["id"]


def _unchanged(admin_client: TestClient, tid: str) -> None:
    body = admin_client.get(f"/tasks/{tid}").json()
    assert (body["title"], body["notes"], body["dueDate"], body["done"]) == (
        "Theirs",
        "n",
        "2030-06-20",
        False,
    )


def test_ac012_viewing_another_users_task_is_not_found(
    auth_client: TestClient, admin_client: TestClient
):
    tid = _theirs(admin_client)
    assert auth_client.get(f"/tasks/{tid}").status_code == 404


def test_ac012_editing_another_users_task_is_not_found(
    auth_client: TestClient, admin_client: TestClient
):
    tid = _theirs(admin_client)
    assert auth_client.patch(f"/tasks/{tid}", json={"title": "Hacked"}).status_code == 404
    _unchanged(admin_client, tid)


def test_ac012_completing_another_users_task_is_not_found(
    auth_client: TestClient, admin_client: TestClient
):
    tid = _theirs(admin_client)
    assert auth_client.patch(f"/tasks/{tid}", json={"isDone": True}).status_code == 404
    _unchanged(admin_client, tid)


def test_ac012_deleting_another_users_task_is_not_found(
    auth_client: TestClient, admin_client: TestClient
):
    tid = _theirs(admin_client)
    assert auth_client.delete(f"/tasks/{tid}").status_code == 404
    _unchanged(admin_client, tid)
