from fastapi.testclient import TestClient

from app.main import app


def test_ac010_plain_http_is_redirected_to_https(monkeypatch):
    monkeypatch.setenv("ENFORCE_HTTPS", "true")
    r = TestClient(app).get("/tasks", follow_redirects=False)
    assert r.status_code == 307
    assert r.headers["location"].startswith("https://")


def test_ac010_forwarded_https_is_served_with_hsts(monkeypatch):
    monkeypatch.setenv("ENFORCE_HTTPS", "true")
    r = TestClient(app).get(
        "/openapi.json", headers={"X-Forwarded-Proto": "https"}, follow_redirects=False
    )
    assert r.status_code == 200
    assert "max-age" in r.headers["Strict-Transport-Security"]


def test_ac010_enforcement_is_off_by_default(monkeypatch):
    monkeypatch.delenv("ENFORCE_HTTPS", raising=False)
    r = TestClient(app).get("/openapi.json", follow_redirects=False)
    assert r.status_code == 200
    assert "Strict-Transport-Security" not in r.headers
