import React, { useState } from 'react'
import { useApi } from '../hooks/useApi'

export function PredictionPanel({ onPredictionSuccess }) {
  const [ticker, setTicker] = useState('SYNTH')
  const [prediction, setPrediction] = useState(null)
  const { request, loading, error } = useApi()

  const handlePredict = async (e) => {
    e.preventDefault()
    if (!ticker) return
    
    try {
      const data = await request('/api/v1/predict', {
        method: 'POST',
        body: JSON.stringify({ ticker })
      })
      setPrediction(data)
      onPredictionSuccess(ticker.toUpperCase(), data)
    } catch (err) {
      console.error(err)
    }
  }

  return (
    <div className="card">
      <h2 className="mb-4" style={{ fontFamily: 'var(--font-display)' }}>Query Price Trend</h2>
      <form onSubmit={handlePredict}>
        <div className="form-group">
          <label htmlFor="ticker-input">Stock Ticker Symbol</label>
          <input
            id="ticker-input"
            type="text"
            className="form-input"
            value={ticker}
            onChange={(e) => setTicker(e.target.value)}
            placeholder="e.g. SYNTH, AAPL, MSFT"
            required
            style={{ textTransform: 'uppercase' }}
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Analyzing Indicators...' : 'Predict Next Day Trend'}
        </button>
      </form>

      {error && <p className="text-error text-center mt-4">{error}</p>}

      {prediction !== null && (
        <div className="outcome-wrapper">
          <p className="metric-label" style={{ color: 'hsl(var(--primary))' }}>
            Forecast for {prediction.target_date}
          </p>
          
          <div className={`outcome-direction ${prediction.predicted_direction === 'Up' ? 'outcome-up' : 'outcome-down'}`}>
            {prediction.predicted_direction === 'Up' ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                </svg>
                <span>UPWARD TREND</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
                <span>DOWNWARD TREND</span>
              </>
            )}
          </div>
          
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            Probability: {(prediction.confidence * 100).toFixed(1)}%
          </p>
        </div>
      )}
    </div>
  )
}
