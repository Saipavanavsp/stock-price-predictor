from datetime import datetime
from pydantic import BaseModel, Field

class PredictionCreate(BaseModel):
    ticker: str = Field(..., min_length=2, max_length=6, description="Stock ticker symbol (e.g. AAPL, SYNTH)")

class PredictionResponse(BaseModel):
    id: int
    ticker: str
    target_date: str
    predicted_direction: str
    confidence: float
    created_at: datetime

    class Config:
        from_attributes = True
