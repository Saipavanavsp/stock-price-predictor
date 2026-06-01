# API Documentation: Stock Price Trend Predictor

REST API specifications for the **Stock Price Trend Predictor** application. Interactive documentation is available at `/docs`.

---

## Global Properties
* **Base URL**: `http://localhost:8000/api/v1`
* **Content-Type**: `application/json`
* **Authentication**: Bearer Token (`Authorization: Bearer <JWT_TOKEN>`)

---

## 1. Authentication Endpoints

### A. Signup
* **URL**: `/auth/signup`
* **Method**: `POST`
* **Request Body**:
```json
{
  "email": "user@example.com",
  "password": "strongpassword123"
}
```
* **Success Response (201 Created)**:
```json
{
  "id": 1,
  "email": "user@example.com",
  "created_at": "2026-06-01T04:30:00Z"
}
```

### B. Login
* **URL**: `/auth/login`
* **Method**: `POST`
* **Request Body**:
```json
{
  "email": "user@example.com",
  "password": "strongpassword123"
}
```
* **Success Response (200 OK)**:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

---

## 2. Stock Prediction & History Endpoints

### A. Predict Next-Day Stock Direction
Get next-day price direction prediction for a stock symbol.

* **URL**: `/predict`
* **Method**: `POST`
* **Headers**: `Authorization: Bearer <JWT_TOKEN>`
* **Request Body**:
```json
{
  "ticker": "SYNTH"
}
```
* **Success Response (200 OK)**:
```json
{
  "id": 5,
  "ticker": "SYNTH",
  "target_date": "2026-06-02",
  "predicted_direction": "Up",
  "confidence": 0.985,
  "created_at": "2026-06-01T05:20:00Z"
}
```

### B. Fetch Historical Stock Prices & Technical Indicators
Fetch price records and indicators (SMA, RSI, Volatility) for charting.

* **URL**: `/stock/history`
* **Method**: `GET`
* **Headers**: `Authorization: Bearer <JWT_TOKEN>`
* **Params**: `ticker=SYNTH`
* **Success Response (200 OK)**:
```json
[
  {
    "date": "2026-05-30",
    "open": 150.25,
    "high": 152.00,
    "low": 149.80,
    "close": 151.50,
    "volume": 1200000.0,
    "sma_3": 150.90,
    "sma_10": 149.50,
    "rsi": 62.45,
    "volatility": 1.25
  }
]
```

---

## 3. Retraining & Metrics Endpoints

### A. Get Model Retraining Metrics
* **URL**: `/metrics`
* **Method**: `GET`
* **Params**: `ticker=SYNTH`
* **Success Response (200 OK)**:
```json
{
  "run_id": "aa49a12c-9823-455b-80a5-fcd8c949a212",
  "ticker": "SYNTH",
  "accuracy": 0.989,
  "precision": 0.988,
  "recall": 0.990,
  "trained_at": "2026-06-01T04:30:00Z",
  "model_path": "backend/data/model_SYNTH.joblib"
}
```

### B. Trigger Model Retraining
Train a new classifier model using walk-forward splits.

* **URL**: `/train`
* **Method**: `POST`
* **Headers**: `Authorization: Basic <ADMIN_CREDENTIALS>`
* **Params**: `ticker=SYNTH`
* **Success Response (200 OK)**:
```json
{
  "message": "Model retrained and saved successfully.",
  "metrics": {
    "run_id": "cfa3f24d-6721-499c-85a2-9cd5e219ba12",
    "ticker": "SYNTH",
    "accuracy": 0.992,
    "precision": 0.991,
    "recall": 0.994,
    "trained_at": "2026-06-01T05:30:00Z"
  }
}
```
