from fastapi.testclient import TestClient


def _seed(c: TestClient) -> tuple[str, str]:
    open_id = c.post("/tasks", json={"title": "open one", "dueDate": "2030-02-01"}).json()["id"]
    done_id = c.post("/tasks", json={"title": "done one"}).json()["id"]
    c.patch(f"/tasks/{done_id}", json={"isDone": True})
    return open_id, done_id


def test_ac027_open_filter_shows_only_not_done(auth_client: TestClient):
    open_id, _ = _seed(auth_client)
    rows = auth_client.get("/tasks?status=open").json()
    assert [t["id"] for t in rows] == [open_id]


def test_ac028_done_filter_shows_only_done(auth_client: TestClient):
    _, done_id = _seed(auth_client)
    rows = auth_client.get("/tasks?status=done").json()
    assert [t["id"] for t in rows] == [done_id]


def test_ac029_all_shows_every_task_after_a_filter(auth_client: TestClient):
    _seed(auth_client)
    auth_client.get("/tasks?status=done")
    assert len(auth_client.get("/tasks?status=all").json()) == 2
    assert len(auth_client.get("/tasks").json()) == 2


def test_ac027_unknown_status_is_rejected(auth_client: TestClient):
    assert auth_client.get("/tasks?status=bogus").status_code == 422
