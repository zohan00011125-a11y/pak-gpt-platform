from fastapi.testclient import TestClient
from app.main import app
from app import config

client = TestClient(app)

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["service"] == "pak-gpt-api"
    assert "ai_configured" in body

def test_chat_without_key_is_honest_503(monkeypatch):
    monkeypatch.setattr(config, "GEMINI_API_KEY", "")
    response = client.post("/api/chat", json={"messages": [{"role": "user", "content": "Hello"}]})
    assert response.status_code == 503
    assert "GEMINI_API_KEY" in response.json()["detail"]

def test_chat_validation():
    response = client.post("/api/chat", json={"messages": []})
    assert response.status_code == 422
