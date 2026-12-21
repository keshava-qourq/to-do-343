from fastapi.testclient import TestClient


def _make(c: TestClient, title: str, due: str | None = None) -> str:
    body = {"title": title}
    if due:
        body["dueDate"] = due
    return c.post("/tasks", json=body).json()["id"]


def _titles(c: TestClient, query: str) -> list[str]:
    return [t["title"] for t in c.get(f"/tasks?{query}").json()]


def test_ac030_ascending_orders_earliest_first(auth_client: TestClient):
    _make(auth_client, "c", "2030-03-01")
    _make(auth_client, "a", "2030-01-01")
    _make(auth_client, "b", "2030-02-01")
    assert _titles(auth_client, "order=asc") == ["a", "b", "c"]


def test_ac031_undated_tasks_are_grouped_at_the_end(auth_client: TestClient):
    _make(auth_client, "n1")
    _make(auth_client, "late", "2030-03-01")
    _make(auth_client, "n2")
    _make(auth_client, "early", "2030-01-01")
    assert _titles(auth_client, "order=asc") == ["early", "late", "n1", "n2"]


def test_ac032_descending_orders_latest_first_undated_last(auth_client: TestClient):
    _make(auth_client, "none")
    _make(auth_client, "early", "2030-01-01")
    _make(auth_client, "late", "2030-03-01")
    assert _titles(auth_client, "order=desc") == ["late", "early", "none"]


def test_ac033_sort_is_applied_within_the_status_filter(auth_client: TestClient):
    a = _make(auth_client, "open-late", "2030-03-01")
    b = _make(auth_client, "open-early", "2030-01-01")
    c = _make(auth_client, "done-mid", "2030-02-01")
    _make(auth_client, "open-none")
    auth_client.patch(f"/tasks/{c}", json={"isDone": True})
    assert a and b
    assert _titles(auth_client, "status=open&order=asc") == ["open-early", "open-late", "open-none"]
    assert _titles(auth_client, "status=open&order=desc") == [
        "open-late",
        "open-early",
        "open-none",
    ]
    assert _titles(auth_client, "status=done&order=desc") == ["done-mid"]
