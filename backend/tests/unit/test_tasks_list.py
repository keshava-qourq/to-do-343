from fastapi.testclient import TestClient


def _make(c: TestClient, title: str, due: str | None = None) -> str:
    body = {"title": title}
    if due:
        body["dueDate"] = due
    return c.post("/tasks", json=body).json()["id"]


def test_ac026_empty_list_when_no_tasks(auth_client: TestClient):
    r = auth_client.get("/tasks")
    assert r.status_code == 200
    assert r.json() == []


def test_ac025_lists_only_own_tasks_with_fields(auth_client: TestClient, admin_client: TestClient):
    _make(admin_client, "Theirs")
    _make(auth_client, "Mine", "2030-01-05")
    rows = auth_client.get("/tasks").json()
    assert len(rows) == 1
    assert rows[0]["title"] == "Mine"
    assert rows[0]["dueDate"] == "2030-01-05"
    assert rows[0]["done"] is False


def test_ac025_orders_by_due_date_with_undated_last(auth_client: TestClient):
    _make(auth_client, "none")
    _make(auth_client, "late", "2030-03-01")
    _make(auth_client, "early", "2030-01-01")
    asc = [t["title"] for t in auth_client.get("/tasks").json()]
    desc = [t["title"] for t in auth_client.get("/tasks?order=desc").json()]
    assert asc == ["early", "late", "none"]
    assert desc == ["late", "early", "none"]


def test_ac025_filters_by_status(auth_client: TestClient):
    a = _make(auth_client, "open")
    b = _make(auth_client, "finished")
    auth_client.patch(f"/tasks/{b}", json={"isDone": True})
    assert [t["id"] for t in auth_client.get("/tasks?status=open").json()] == [a]
    assert [t["id"] for t in auth_client.get("/tasks?status=done").json()] == [b]
    assert len(auth_client.get("/tasks?status=all").json()) == 2
