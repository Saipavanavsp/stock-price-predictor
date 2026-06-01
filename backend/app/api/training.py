from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPBasic, HTTPBasicCredentials
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from backend.app.core.config import settings
from backend.app.models.metric import ModelMetric
from backend.app.schemas.metric import MetricResponse, TrainResponse
from backend.app.services import ml_service

router = APIRouter(tags=["Training & Metrics"])
security_basic = HTTPBasic()

def get_admin_user(credentials: HTTPBasicCredentials = Depends(security_basic)):
    if credentials.username != settings.ADMIN_USERNAME or credentials.password != settings.ADMIN_PASSWORD:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect administrator credentials",
            headers={"WWW-Authenticate": "Basic"},
        )
    return credentials.username

@router.get("/metrics", response_model=MetricResponse)
def get_metrics(ticker: str = "SYNTH", db: Session = Depends(get_db)):
    ticker_upper = ticker.upper()
    latest_run = db.query(ModelMetric).filter(
        ModelMetric.ticker == ticker_upper
    ).order_by(ModelMetric.trained_at.desc()).first()
    
    if not latest_run:
        try:
            metrics_summary = ml_service.train_ticker_model(ticker_upper)
            latest_run = ModelMetric(
                run_id=metrics_summary["run_id"],
                ticker=ticker_upper,
                accuracy=metrics_summary["accuracy"],
                precision=metrics_summary["precision"],
                recall=metrics_summary["recall"],
                trained_at=ml_service.datetime.fromisoformat(metrics_summary["trained_at"]),
                model_path=metrics_summary["model_path"]
            )
            db.add(latest_run)
            db.commit()
            db.refresh(latest_run)
        except Exception as e:
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"Initial model training failed for {ticker_upper}: {str(e)}"
            )
            
    return latest_run

@router.post("/train", response_model=TrainResponse)
def trigger_retraining(
    ticker: str = "SYNTH",
    admin_user: str = Depends(get_admin_user),
    db: Session = Depends(get_db)
):
    ticker_upper = ticker.upper()
    try:
        metrics_summary = ml_service.train_ticker_model(ticker_upper)
        
        db_metric = ModelMetric(
            run_id=metrics_summary["run_id"],
            ticker=ticker_upper,
            accuracy=metrics_summary["accuracy"],
            precision=metrics_summary["precision"],
            recall=metrics_summary["recall"],
            trained_at=ml_service.datetime.fromisoformat(metrics_summary["trained_at"]),
            model_path=metrics_summary["model_path"]
        )
        db.add(db_metric)
        db.commit()
        db.refresh(db_metric)
        
        return {
            "message": f"Model for {ticker_upper} retrained successfully.",
            "metrics": db_metric
        }
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Retraining failed: {str(e)}"
        )
