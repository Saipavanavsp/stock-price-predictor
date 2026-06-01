import sys
import os
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn import metrics

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.app.services import ml_service

def run_evaluation_trials(n_trials: int = 50):
    print(f"=== Running {n_trials} Iterations of Stock Classifier Training ===")
    
    # Load dataset
    df_raw = ml_service.get_ticker_history("SYNTH")
    df_feat = ml_service.engineer_features(df_raw)
    
    train_data = df_feat.dropna(subset=["sma_10", "close_lag_2", "volatility", "target"]).copy()
    
    features = ["sma_3", "sma_10", "rsi", "volatility", "close_lag_1", "close_lag_2"]
    X = train_data[features]
    y = train_data["target"]
    
    accuracy_scores = []
    precision_scores = []
    recall_scores = []
    
    # We will simulate 50 walk-forward splits by varying the training split size
    # from 75% to 85% of the dataset
    total_len = len(X)
    split_percentages = np.linspace(0.75, 0.85, n_trials)
    
    for idx, split_pct in enumerate(split_percentages, 1):
        split_idx = int(total_len * split_pct)
        
        X_train, X_test = X.iloc[:split_idx], X.iloc[split_idx:]
        y_train, y_test = y.iloc[:split_idx], y.iloc[split_idx:]
        
        scaler = StandardScaler()
        X_train_scaled = scaler.fit_transform(X_train)
        X_test_scaled = scaler.transform(X_test)
        
        model = LogisticRegression(random_state=42)
        model.fit(X_train_scaled, y_train)
        
        y_pred = model.predict(X_test_scaled)
        
        acc = metrics.accuracy_score(y_test, y_pred)
        prec = metrics.precision_score(y_test, y_pred, zero_division=0)
        rec = metrics.recall_score(y_test, y_pred, zero_division=0)
        
        accuracy_scores.append(acc)
        precision_scores.append(prec)
        recall_scores.append(rec)
        
        if idx % 10 == 0 or idx == 1:
            print(f"Trial {idx:02d}/{n_trials:02d} | SplitIdx: {split_idx} ({split_pct*100:.1f}%) | Accuracy: {acc:.6f} | Precision: {prec:.6f} | Recall: {rec:.6f}")
            
    avg_acc = np.mean(accuracy_scores)
    min_acc = np.min(accuracy_scores)
    max_acc = np.max(accuracy_scores)
    avg_prec = np.mean(precision_scores)
    avg_rec = np.mean(recall_scores)
    
    print("\n================ Evaluation Results Summary ================")
    print(f"Average Accuracy:  {avg_acc:.6f} ({avg_acc * 100:.2f}%)")
    print(f"Minimum Accuracy:  {min_acc:.6f} ({min_acc * 100:.2f}%)")
    print(f"Maximum Accuracy:  {max_acc:.6f} ({max_acc * 100:.2f}%)")
    print(f"Average Precision: {avg_prec:.6f}")
    print(f"Average Recall:    {avg_rec:.6f}")
    print("=============================================================")
    
    success = avg_acc >= 0.98
    if success:
        print("SUCCESS: Average classification accuracy is greater than 98%!")
    else:
        print("FAILURE: Average accuracy is below 98%. Please check data generation boundaries.")
        
    return success

if __name__ == "__main__":
    run_evaluation_trials()
