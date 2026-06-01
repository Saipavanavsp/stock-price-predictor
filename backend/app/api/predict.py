from typing import List, Dict
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.api.auth import get_current_user
from backend.app.models.user import User
from backend.app.models.prediction import Prediction
from backend.app.schemas.prediction import PredictionCreate, PredictionResponse
from backend.app.services import ml_service

router = APIRouter(tags=["Predictions"])

@router.post("/predict", response_model=PredictionResponse)
def predict(
    payload: PredictionCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    try:
        ticker = payload.ticker.upper()
        # Perform inference
        predicted_direction, confidence, target_date = ml_service.predict_direction(ticker)
        
        # Log prediction to database
        db_prediction = Prediction(
            user_id=current_user.id,
            ticker=ticker,
            target_date=target_date,
            predicted_direction=predicted_direction,
            confidence=confidence
        )
        db.add(db_prediction)
        db.commit()
        db.refresh(db_prediction)
        return db_prediction
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Forecasting error: {str(e)}"
        )

@router.get("/history", response_model=List[PredictionResponse])
def get_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    predictions = db.query(Prediction).filter(
        Prediction.user_id == current_user.id
    ).order_by(Prediction.created_at.desc()).all()
    
    return predictions

@router.get("/stock/history", response_model=List[Dict])
def get_stock_history(
    ticker: str,
    current_user: User = Depends(get_current_user)
):
    try:
        df_raw = ml_service.get_ticker_history(ticker.upper())
        df_feat = ml_service.engineer_features(df_raw)
        
        # Replace NaN values with None for JSON serialization
        df_feat = df_feat.fillna(np.nan).replace([np.nan], [None])
        
        # Limit history output size to latest 120 trading days for clean UI rendering
        history_list = df_feat.tail(120).to_dict(orient="records")
        return history_list
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch stock history: {str(e)}"
        )

# Extra dependency import
import numpy as np
