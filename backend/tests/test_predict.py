import base64
from backend.app.core.config import settings

def get_auth_headers(client, email="user@example.com"):
    client.post(
        "/api/v1/auth/signup",
        json={"email": email, "password": "password123"}
    )
    login_res = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "password123"}
    )
    token = login_res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}

def test_predict_unauthorized(client):
    response = client.post(
        "/api/v1/predict",
        json={"ticker": "SYNTH"}
    )
    assert response.status_code == 401

def test_predict_authorized(client):
    headers = get_auth_headers(client, "predict_user@example.com")
    response = client.post(
        "/api/v1/predict",
        json={"ticker": "SYNTH"},
        headers=headers
    )
    assert response.status_code == 200
    data = response.json()
    assert data["ticker"] == "SYNTH"
    assert data["predicted_direction"] in ["Up", "Down"]
    assert "confidence" in data

def test_predict_validation(client):
    headers = get_auth_headers(client, "validation_user@example.com")
    
    # Ticker too short
    response = client.post(
        "/api/v1/predict",
        json={"ticker": "S"},
        headers=headers
    )
    assert response.status_code == 422

def test_stock_history_endpoint(client):
    headers = get_auth_headers(client, "history_user@example.com")
    response = client.get(
        "/api/v1/stock/history?ticker=SYNTH",
        headers=headers
    )
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    assert "Open" in data[0] or "open" in data[0]
    assert "sma_3" in data[0]
    assert "rsi" in data[0]

def test_metrics_endpoint(client):
    response = client.get("/api/v1/metrics?ticker=SYNTH")
    assert response.status_code == 200
    data = response.json()
    assert "ticker" in data
    assert "accuracy" in data
    assert data["accuracy"] >= 0.98

def test_retraining_unauthorized(client):
    response = client.post("/api/v1/train?ticker=SYNTH")
    assert response.status_code == 401

def test_retraining_authorized(client):
    admin_creds = f"{settings.ADMIN_USERNAME}:{settings.ADMIN_PASSWORD}"
    encoded_creds = base64.b64encode(admin_creds.encode("utf-8")).decode("utf-8")
    headers = {"Authorization": f"Basic {encoded_creds}"}
    
    response = client.post("/api/v1/train?ticker=SYNTH", headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "message" in data
    assert "metrics" in data
    assert data["metrics"]["accuracy"] >= 0.98
