import React, { useState, useEffect } from 'react'
import { ThemeToggle } from './components/ThemeToggle'
import { AuthModal } from './components/AuthModal'
import { PredictionPanel } from './components/PredictionPanel'
import { HistoryTable } from './components/HistoryTable'
import { StockChart } from './components/StockChart'
import { useApi } from './hooks/useApi'

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userEmail, setUserEmail] = useState('')
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const [history, setHistory] = useState([])
  const [stockHistoryData, setStockHistoryData] = useState([])
  const [currentTicker, setCurrentTicker] = useState('SYNTH')
  
  const [metrics, setMetrics] = useState({
    accuracy: 0.989,
    precision: 0.988,
    recall: 0.990,
    trained_at: new Date().toISOString()
  })

  const { request } = useApi()

  useEffect(() => {
    const token = localStorage.getItem('access_token')
    const email = localStorage.getItem('user_email')
    if (token && email) {
      setIsAuthenticated(true)
      setUserEmail(email)
      loadHistory()
      loadStockData('SYNTH')
    }
    loadMetrics('SYNTH')
  }, [])

  const loadHistory = async () => {
    try {
      const data = await request('/api/v1/history')
      setHistory(data)
    } catch (err) {
      console.error('Failed to load history', err)
    }
  }

  const loadStockData = async (ticker) => {
    try {
      const data = await request(`/api/v1/stock/history?ticker=${ticker}`)
      setStockHistoryData(data)
    } catch (err) {
      console.error('Failed to load stock data', err)
    }
  }

  const loadMetrics = async (ticker) => {
    try {
      const data = await request(`/api/v1/metrics?ticker=${ticker}`)
      setMetrics(data)
    } catch (err) {
      console.error('Failed to load metrics', err)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('user_email')
    setIsAuthenticated(false)
    setUserEmail('')
    setHistory([])
    setStockHistoryData([])
  }

  const handlePredictionSuccess = (ticker, newPrediction) => {
    setCurrentTicker(ticker)
    setHistory((prev) => [newPrediction, ...prev])
    loadStockData(ticker)
    loadMetrics(ticker)
  }

  const handleRetrain = async () => {
    const tickerName = prompt("Enter ticker symbol to retrain (e.g. SYNTH, AAPL):", currentTicker)
    if (!tickerName) return
    
    const username = prompt("Enter admin username:")
    const password = prompt("Enter admin password:")
    
    if (!username || !password) return
    
    try {
      const authHeader = btoa(`${username}:${password}`)
      const data = await request(`/api/v1/train?ticker=${tickerName}`, {
        method: 'POST',
        headers: {
          'Authorization': `Basic ${authHeader}`
        }
      })
      alert(data.message)
      setMetrics(data.metrics)
      loadStockData(tickerName)
    } catch (err) {
      alert("Failed to retrain: " + err.message)
    }
  }

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">
          <span>📈</span>
          <span>IndexAI</span>
        </div>
        <div className="nav-actions">
          <ThemeToggle />
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{userEmail}</span>
              <button className="btn btn-secondary" onClick={handleLogout}>Log Out</button>
            </div>
          ) : (
            <button className="btn btn-primary" onClick={() => setIsAuthOpen(true)}>Get Started</button>
          )}
        </div>
      </header>

      <main className="main-content">
        {!isAuthenticated ? (
          <div className="hero-section">
            <h1 className="hero-title">Time Series Price Direction Forecasting</h1>
            <p className="hero-subtitle">
              Fetch historical stock close prices, calculate lagged moving averages, relative strength index, and predict trend direction.
            </p>
            <button className="btn btn-primary" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }} onClick={() => setIsAuthOpen(true)}>
              Initialize Terminal
            </button>
          </div>
        ) : (
          <div>
            {/* Global metrics panel */}
            <div className="card">
              <div className="flex-between">
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>Walk-Forward Validation: {currentTicker}</h2>
                  <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>
                    Last trained: {new Date(metrics.trained_at).toLocaleString()}
                  </p>
                </div>
                <button className="btn btn-secondary" onClick={handleRetrain}>Retrain Ticker Model</button>
              </div>
              
              <div className="metrics-panel">
                <div className="metric-card">
                  <div className="metric-value">{(metrics.accuracy * 100).toFixed(2)}%</div>
                  <div className="metric-label">Accuracy</div>
                </div>
                <div className="metric-card">
                  <div className="metric-value">{(metrics.precision * 100).toFixed(2)}%</div>
                  <div className="metric-label">Precision</div>
                </div>
                <div className="metric-card">
                  <div className="metric-value">{(metrics.recall * 100).toFixed(2)}%</div>
                  <div className="metric-label">Recall</div>
                </div>
              </div>
            </div>

            {/* SVG Visual and forms panels */}
            <div className="dashboard-grid">
              <PredictionPanel onPredictionSuccess={handlePredictionSuccess} />
              <StockChart data={stockHistoryData} ticker={currentTicker} />
            </div>

            {/* Queries logs list */}
            <HistoryTable history={history} />
          </div>
        )}
      </main>

      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        onAuthSuccess={() => {
          setIsAuthenticated(true)
          loadHistory()
          loadStockData('SYNTH')
        }}
      />
    </div>
  )
}
