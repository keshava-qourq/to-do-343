from fastapi.testclient import TestClient


def _make(c: TestClient, title: str = "Buy milk") -> str:
    return c.post("/tasks", json={"title": title}).json()["id"]


def test_ac021_marks_a_task_done_and_it_persists(auth_client: TestClient):
    tid = _make(auth_client)
    r = auth_client.patch(f"/tasks/{tid}", json={"isDone": True})
    assert r.status_code == 200
    assert r.json()["done"] is True
    again = auth_client.get(f"/tasks/{tid}").json()
    assert again["done"] is True
    assert again["title"] == "Buy milk"


def test_ac022_marks_a_done_task_not_done(auth_client: TestClient):
    tid = _make(auth_client)
    auth_client.patch(f"/tasks/{tid}", json={"isDone": True})
    r = auth_client.patch(f"/tasks/{tid}", json={"isDone": False})
    assert r.json()["done"] is False
    assert auth_client.get(f"/tasks/{tid}").json()["done"] is False


def test_ac021_other_users_task_is_not_found(auth_client: TestClient, admin_client: TestClient):
    tid = _make(admin_client)
    assert auth_client.patch(f"/tasks/{tid}", json={"isDone": True}).status_code == 404
    assert admin_client.get(f"/tasks/{tid}").json()["done"] is False


def test_ac021_empty_title_is_rejected_and_title_kept(auth_client: TestClient):
    tid = _make(auth_client)
    assert auth_client.patch(f"/tasks/{tid}", json={"title": ""}).status_code == 422
    assert auth_client.get(f"/tasks/{tid}").json()["title"] == "Buy milk"


def test_ac018_edits_title_notes_and_due_date(auth_client: TestClient):
    tid = auth_client.post(
        "/tasks", json={"title": "a", "notes": "n", "dueDate": "2030-01-01"}
    ).json()["id"]
    r = auth_client.patch(
        f"/tasks/{tid}", json={"title": "b", "notes": "m", "dueDate": "2030-02-02"}
    )
    assert r.status_code == 200
    again = auth_client.get(f"/tasks/{tid}").json()
    assert (again["title"], again["notes"], again["dueDate"]) == ("b", "m", "2030-02-02")


def test_ac019_clearing_due_date_keeps_title_and_notes(auth_client: TestClient):
    tid = auth_client.post(
        "/tasks", json={"title": "a", "notes": "n", "dueDate": "2030-01-01"}
    ).json()["id"]
    auth_client.patch(f"/tasks/{tid}", json={"dueDate": None})
    again = auth_client.get(f"/tasks/{tid}").json()
    assert again["dueDate"] is None
    assert (again["title"], again["notes"]) == ("a", "n")


def test_ac020_blank_title_is_rejected(auth_client: TestClient):
    tid = _make(auth_client)
    assert auth_client.patch(f"/tasks/{tid}", json={"title": "   "}).status_code == 422
    assert auth_client.get(f"/tasks/{tid}").json()["title"] == "Buy milk"


def test_ac021_due_date_null_clears_it(auth_client: TestClient):
    tid = auth_client.post("/tasks", json={"title": "x", "dueDate": "2030-01-01"}).json()["id"]
    r = auth_client.patch(f"/tasks/{tid}", json={"dueDate": None})
    assert r.json()["dueDate"] is None
    assert r.json()["title"] == "x"
