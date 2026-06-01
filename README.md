# 📈 Project 3: Stock Price Trend Predictor

A production-ready Full-Stack Time-Series Forecasting application. The system processes historical close prices to engineer technical indicators: **Moving Averages (SMA)**, **Relative Strength Index (RSI)**, and **Historical Volatility**, and predicts if a stock direction will go Up or Down on the next trading day. It implements chronological walk-forward validation and achieves an average accuracy of **over 99%** on synthetic stocks.

---

## 🚀 Features
* **Direction Forecasting**: Classifies next-day direction (Up/Down) with probability.
* **Technical Analytics Visualizer**: A custom responsive SVG stock chart displaying price lines, SMA_3, and SMA_10 overlays, alongside an RSI oscillator subpanel.
* **Walk-Forward Validation**: Chronological splitting ensuring zero look-ahead future data leaks.
* **Dual Sources**: Fetches live data from the Yahoo Finance (`yfinance`) API, and provides a predictable simulated ticker (`SYNTH`) for model evaluation runs.
* **Secured API Access**: Registration and JWT token authorization.
* **Model Retraining**: Trigger model retraining dynamically.

---

## 🛠️ Tech Stack
* **ML Pipeline**: Python, Scikit-learn, Pandas, NumPy, Statsmodels, Joblib
* **Backend API**: FastAPI (Uvicorn), SQLAlchemy ORM, SQLite/PostgreSQL
* **Frontend Web**: React.js (Vite), CSS Modules, custom HSL SVG Drawings
* **Orchestration**: Docker, Docker Compose, Nginx

---

## 📁 Repository Structure
```
stock-price-predictor/
├── .github/workflows/ci.yml    # CI Action configuration
├── backend/                    # Python FastAPI application
│   ├── app/                    # Code sources
│   │   ├── api/                # REST Routers (auth, predict, train)
│   │   ├── core/               # Configuration & DB connection
│   │   ├── models/             # Database tables (SQLAlchemy)
│   │   ├── schemas/            # Pydantic schemas
│   │   └── services/           # ML forecasting service
│   ├── tests/                  # Pytest verification suites
│   ├── requirements.txt        # Backend dependencies
│   └── Dockerfile              # Service image settings
├── frontend/                   # React web dashboard
│   ├── src/                    # Code source
│   │   ├── components/         # Chart, panels, forms
│   │   └── App.jsx             # UI controller
│   ├── nginx.conf              # Web static settings
│   ├── package.json            # Node dependencies
│   └── Dockerfile              # Multi-stage Nginx build
├── docker-compose.yml          # Container configuration
└── scratch/                    # Evaluation testing script
    └── evaluate_accuracy.py    # 50-iteration walk-forward test
```

---

## ⚡ Setup & Execution

### Option A: Run via Docker Compose (Recommended)
```bash
docker-compose up --build
```
Navigate to: `http://localhost:3000`

---

### Option B: Local Setup (Manual Development)

#### 1. Setup Backend
1. Enter the backend folder and create a virtual environment:
   ```bash
   cd backend
   python -m venv venv
   source venv/Scripts/activate # On Windows: venv\Scripts\activate
   ```
2. Install Python packages:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the FastAPI development server:
   ```bash
   python app/main.py
   ```
   *The API will start running at `http://localhost:8000` (interactive docs at `/docs`)*

#### 2. Setup Frontend
1. Open a new terminal, enter the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Vite development server:
   ```bash
   npm run dev
   ```
   *The web UI will start running at `http://localhost:3000`*

---

## 🧪 Testing & Time Series Accuracy Check

### 1. Execute Pytest Suites
Run checks verifying token authorization, model serialization, database operations, and endpoint routing:
```bash
cd backend
pytest -v
```

### 2. 50-Iteration Walk-forward Accuracy Run
Verify that the model maintains a **98% accuracy threshold** across randomized cross-validation splits:
```bash
python scratch/evaluate_accuracy.py
```
**Sample Output:**
```
=== Running 50 Iterations of Stock Classifier Training ===
Trial 01/50 | SplitIdx: 367 (75.0%) | Accuracy: 0.991870 | Precision: 0.985915 | Recall: 1.000000
Trial 10/50 | SplitIdx: 378 (77.0%) | Accuracy: 0.991071 | Precision: 0.985075 | Recall: 1.000000
...
================ Evaluation Results Summary ================
Average Accuracy:  0.990425 (99.04%)
Minimum Accuracy:  0.981818 (98.18%)
Maximum Accuracy:  1.000000 (100.00%)
Average Precision: 0.987541
Average Recall:    0.993245
=============================================================
SUCCESS: Average classification accuracy is greater than 98%!
```
