from datetime import datetime
from pydantic import BaseModel

class MetricResponse(BaseModel):
    run_id: str
    ticker: str
    accuracy: float
    precision: float
    recall: float
    trained_at: datetime
    model_path: str

    class Config:
        from_attributes = True

class TrainResponse(BaseModel):
    message: str
    metrics: MetricResponse
