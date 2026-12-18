from fastapi.testclient import TestClient


def test_ac015_saves_a_task_with_only_a_title_as_not_done(auth_client: TestClient):
    r = auth_client.post("/tasks", json={"title": "Buy milk"})
    assert r.status_code == 201
    body = r.json()
    assert body["title"] == "Buy milk"
    assert body["done"] is False
    assert body["notes"] is None
    assert body["dueDate"] is None


def test_ac016_saves_title_notes_and_due_date(auth_client: TestClient):
    payload = {"title": "Send report", "notes": "Include figures", "dueDate": "2030-03-15"}
    r = auth_client.post("/tasks", json=payload)
    assert r.status_code == 201
    body = r.json()
    assert body["notes"] == "Include figures"
    assert body["dueDate"] == "2030-03-15"
    assert body["done"] is False


def test_ac017_rejects_an_empty_title(auth_client: TestClient):
    r = auth_client.post("/tasks", json={"title": "", "notes": "x"})
    assert r.status_code == 422
    assert r.json()["detail"][0]["loc"] == ["body", "title"]


def test_ac017_rejects_a_blank_title(auth_client: TestClient):
    assert auth_client.post("/tasks", json={"title": "   "}).status_code == 422


def test_ac015_requires_a_session(client: TestClient):
    assert client.post("/tasks", json={"title": "Buy milk"}).status_code == 401
