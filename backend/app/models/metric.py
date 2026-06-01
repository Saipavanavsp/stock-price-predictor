from sqlalchemy import Column, Integer, String, Float, DateTime, func
from backend.app.core.database import Base

class ModelMetric(Base):
    __tablename__ = "model_metrics"
    
    id = Column(Integer, primary_key=True, index=True)
    run_id = Column(String(100), unique=True, index=True, nullable=False)
    ticker = Column(String(10), nullable=False, index=True)
    accuracy = Column(Float, nullable=False)
    precision = Column(Float, nullable=False)
    recall = Column(Float, nullable=False)
    trained_at = Column(DateTime, default=func.now(), nullable=False)
    model_path = Column(String(255), nullable=False)
