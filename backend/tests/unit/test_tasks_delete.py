from fastapi.testclient import TestClient


def _make(c: TestClient, title: str = "Buy milk") -> str:
    return c.post("/tasks", json={"title": title}).json()["id"]


def test_ac023_deletes_an_owned_task_permanently(auth_client: TestClient):
    tid = _make(auth_client)
    keep = _make(auth_client, "Keep")
    r = auth_client.delete(f"/tasks/{tid}")
    assert r.status_code == 200
    assert r.json()["deleted"] is True
    assert auth_client.get(f"/tasks/{tid}").status_code == 404
    assert auth_client.get(f"/tasks/{keep}").status_code == 200


def test_ac023_deleting_twice_is_not_found(auth_client: TestClient):
    tid = _make(auth_client)
    auth_client.delete(f"/tasks/{tid}")
    assert auth_client.delete(f"/tasks/{tid}").status_code == 404


def test_ac023_other_users_task_is_not_found_and_kept(
    auth_client: TestClient, admin_client: TestClient
):
    tid = _make(admin_client)
    assert auth_client.delete(f"/tasks/{tid}").status_code == 404
    assert admin_client.get(f"/tasks/{tid}").json()["title"] == "Buy milk"
