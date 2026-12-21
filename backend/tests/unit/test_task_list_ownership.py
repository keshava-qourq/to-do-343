from fastapi.testclient import TestClient


def test_ac011_list_holds_only_the_callers_tasks(auth_client: TestClient, admin_client: TestClient):
    auth_client.post("/tasks", json={"title": "mine"})
    admin_client.post("/tasks", json={"title": "theirs"})
    titles = [t["title"] for t in auth_client.get("/tasks").json()]
    assert titles == ["mine"]
    assert [t["title"] for t in admin_client.get("/tasks").json()] == ["theirs"]


def test_ac011_status_filter_keeps_other_users_out(
    auth_client: TestClient, admin_client: TestClient
):
    mine = auth_client.post("/tasks", json={"title": "mine"}).json()["id"]
    auth_client.patch(f"/tasks/{mine}", json={"isDone": True})
    other = admin_client.post("/tasks", json={"title": "theirs"}).json()["id"]
    admin_client.patch(f"/tasks/{other}", json={"isDone": True})
    admin_client.post("/tasks", json={"title": "theirs open"})
    done = [t["title"] for t in auth_client.get("/tasks", params={"status": "done"}).json()]
    assert done == ["mine"]
    assert auth_client.get("/tasks", params={"status": "open"}).json() == []
