import os
import pytest
import pandas as pd
from backend.app.services import ml_service

def test_ensure_dirs():
    ml_service.ensure_dirs()
    assert os.path.exists(ml_service.DATA_DIR)

def test_generate_synthetic_stock():
    df = ml_service.generate_synthetic_stock("SYNTH_TEST", length=100)
    assert len(df) == 100
    assert "Open" in df.columns
    assert "High" in df.columns
    assert "Low" in df.columns
    assert "Close" in df.columns
    assert "Volume" in df.columns

def test_compute_indicators():
    df = ml_service.generate_synthetic_stock("SYNTH_TEST", length=50)
    df_feat = ml_service.engineer_features(df)
    
    assert "sma_3" in df_feat.columns
    assert "sma_10" in df_feat.columns
    assert "rsi" in df_feat.columns
    assert "volatility" in df_feat.columns
    assert "target" in df_feat.columns

def test_train_model():
    # Make sure we generate the SYNTH dataset first
    ml_service.generate_synthetic_stock("SYNTH", length=500)
    metrics = ml_service.train_ticker_model("SYNTH")
    
    assert "run_id" in metrics
    assert "accuracy" in metrics
    assert metrics["ticker"] == "SYNTH"
    assert metrics["accuracy"] >= 0.98

def test_predict_direction():
    direction, confidence, target_date = ml_service.predict_direction("SYNTH")
    assert direction in ["Up", "Down"]
    assert 0.0 <= confidence <= 1.0
    assert isinstance(target_date, str)
