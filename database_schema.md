# Database Schema Documentation: Stock Price Trend Predictor

This document details database tables and SQLAlchemy configurations for SQLite/PostgreSQL deployment.

---

## Entity Relationship Diagram

```
┌──────────────┐         ┌───────────────────┐
│    users     │ 1     * │ stock_predictions │
│──────────────│─────────│───────────────────│
│ id (PK)      │         │ id (PK)           │
│ email        │         │ user_id (FK)      │
│ password_hash│         │ ticker            │
│ created_at   │         │ target_date       │
│              │         │ pred_direction    │
│              │         │ confidence        │
│              │         │ created_at        │
└──────────────┘         └───────────────────┘

┌─────────────────┐
│  model_metrics  │
│─────────────────│
│ id (PK)         │
│ run_id          │
│ ticker          │
│ accuracy        │
│ precision       │
│ recall          │
│ trained_at      │
│ model_path      │
└─────────────────┘
```

---

## 1. Table Definitions

### A. Table: `users`
Tracks user account profiles.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | INTEGER | Primary Key, Auto-increment | Unique user identifier. |
| `email` | VARCHAR(255) | Unique, NOT NULL, Index | Registered email address. |
| `password_hash`| VARCHAR(255) | NOT NULL | Bcrypt password hash. |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Account creation date. |

### B. Table: `stock_predictions`
Logs direction predictions made by users.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | INTEGER | Primary Key, Auto-increment | Unique query record ID. |
| `user_id` | INTEGER | Foreign Key -> `users.id`, Index | Query request owner. |
| `ticker` | VARCHAR(10) | NOT NULL, Index | Ticker code (e.g. SYNTH, AAPL). |
| `target_date` | VARCHAR(20) | NOT NULL | Target prediction date. |
| `predicted_direction`| VARCHAR(10)| NOT NULL | Predicted direction (Up/Down). |
| `confidence` | FLOAT | NOT NULL | Prediction confidence probability (0.0 - 1.0). |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Log entry timestamp. |

### C. Table: `model_metrics`
Tracks walk-forward validation results for model retraining runs.

| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | INTEGER | Primary Key, Auto-increment | Model training log ID. |
| `run_id` | VARCHAR(100) | Unique, NOT NULL, Index | Unique UUID for the training run. |
| `ticker` | VARCHAR(10) | NOT NULL, Index | Target stock symbol. |
| `accuracy` | FLOAT | NOT NULL | Walk-forward classification accuracy score. |
| `precision` | FLOAT | NOT NULL | Precision score. |
| `recall` | FLOAT | NOT NULL | Recall score. |
| `trained_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Retraining execution timestamp. |
| `model_path` | VARCHAR(255) | NOT NULL | Saved model binary path. |
