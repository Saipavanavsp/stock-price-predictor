import React, { useState } from 'react'

export function StockChart({ data, ticker }) {
  const [showSma3, setShowSma3] = useState(true)
  const [showSma10, setShowSma10] = useState(true)

  if (!data || data.length === 0) {
    return (
      <div className="card text-center" style={{ padding: '4rem 1rem' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Enter a stock symbol and run prediction to load historical technical charts.</p>
      </div>
    )
  }

  // Dimensions
  const width = 600
  const height = 300
  const paddingLeft = 45
  const paddingRight = 20
  const paddingTop = 20
  const paddingBottom = 30
  
  // Viewport sizes
  const priceHeight = 160
  const rsiHeight = 70
  const gap = 20
  
  // Viewport boundaries
  const priceTop = paddingTop
  const priceBottom = paddingTop + priceHeight
  const rsiTop = priceBottom + gap
  const rsiBottom = rsiTop + rsiHeight

  // Extents
  const prices = data.map(d => d.close)
  const sma3Vals = data.map(d => d.sma_3 || d.close)
  const sma10Vals = data.map(d => d.sma_10 || d.close)
  
  const allPriceVals = [...prices, ...sma3Vals, ...sma10Vals]
  const minPrice = Math.min(...allPriceVals) * 0.98
  const maxPrice = Math.max(...allPriceVals) * 1.02

  const n = data.length

  // Scaling helpers
  const getX = (idx) => paddingLeft + (idx / (n - 1)) * (width - paddingLeft - paddingRight)
  const getPriceY = (val) => priceBottom - ((val - minPrice) / (maxPrice - minPrice)) * priceHeight
  const getRsiY = (val) => rsiBottom - (val / 100) * rsiHeight

  // Path generators
  const generatePath = (vals, scaleY) => {
    return vals.map((v, i) => {
      const prefix = i === 0 ? 'M' : 'L'
      return `${prefix} ${getX(i)} ${scaleY(v)}`
    }).join(' ')
  }

  const pricePath = generatePath(prices, getPriceY)
  const sma3Path = generatePath(sma3Vals, getPriceY)
  const sma10Path = generatePath(sma10Vals, getPriceY)
  const rsiPath = generatePath(data.map(d => d.rsi || 50), getRsiY)

  return (
    <div className="card">
      <div className="flex-between mb-4">
        <h2 style={{ fontFamily: 'var(--font-display)' }}>{ticker} Historical Chart</h2>
        <span style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>Latest 120 trading days</span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="chart-svg">
        {/* ================= PRICE PANEL ================= */}
        {/* Grid lines */}
        {[minPrice, (minPrice + maxPrice) / 2, maxPrice].map((val, idx) => (
          <line
            key={idx}
            x1={paddingLeft}
            y1={getPriceY(val)}
            x2={width - paddingRight}
            y2={getPriceY(val)}
            className="chart-grid-line"
          />
        ))}

        {/* Technical lines */}
        <path d={pricePath} className="chart-path-price" />
        {showSma3 && <path d={sma3Path} className="chart-path-sma3" style={{ stroke: 'hsl(var(--primary))' }} />}
        {showSma10 && <path d={sma10Path} className="chart-path-sma10" style={{ stroke: 'hsl(190, 80%, 55%)' }} />}

        {/* Labels */}
        <text x={paddingLeft - 8} y={getPriceY(minPrice) - 3} fill="hsl(var(--text-muted))" fontSize="8" textAnchor="end">
          ${minPrice.toFixed(1)}
        </text>
        <text x={paddingLeft - 8} y={getPriceY((minPrice + maxPrice) / 2) + 3} fill="hsl(var(--text-muted))" fontSize="8" textAnchor="end">
          ${((minPrice + maxPrice) / 2).toFixed(1)}
        </text>
        <text x={paddingLeft - 8} y={getPriceY(maxPrice) + 6} fill="hsl(var(--text-muted))" fontSize="8" textAnchor="end">
          ${maxPrice.toFixed(1)}
        </text>

        {/* ================= RSI PANEL ================= */}
        {/* RSI limit lines (30, 70) */}
        <line x1={paddingLeft} y1={getRsiY(30)} x2={width - paddingRight} y2={getRsiY(30)} className="chart-grid-line" strokeDasharray="2" />
        <line x1={paddingLeft} y1={getRsiY(70)} x2={width - paddingRight} y2={getRsiY(70)} className="chart-grid-line" strokeDasharray="2" />
        
        {/* RSI Labels */}
        <text x={paddingLeft - 8} y={getRsiY(30) + 3} fill="hsl(var(--text-muted))" fontSize="8" textAnchor="end">30</text>
        <text x={paddingLeft - 8} y={getRsiY(70) + 3} fill="hsl(var(--text-muted))" fontSize="8" textAnchor="end">70</text>
        <text x={width - paddingRight + 5} y={rsiTop + 10} fill="hsl(var(--text-muted))" fontSize="7" textAnchor="start">RSI</text>

        <path d={rsiPath} className="chart-path-rsi" style={{ stroke: 'hsl(35, 90%, 55%)', fill: 'none' }} />

        {/* Axes borders */}
        <rect x={paddingLeft} y={priceTop} width={width - paddingLeft - paddingRight} height={priceHeight} fill="none" stroke="var(--glass-border)" />
        <rect x={paddingLeft} y={rsiTop} width={width - paddingLeft - paddingRight} height={rsiHeight} fill="none" stroke="var(--glass-border)" />

        {/* X Tick Labels (Dates) */}
        {n > 3 && [0, Math.floor(n / 2), n - 1].map((idx, i) => (
          <text
            key={i}
            x={getX(idx)}
            y={height - 8}
            fill="hsl(var(--text-muted))"
            fontSize="8"
            textAnchor={i === 0 ? 'start' : i === 2 ? 'end' : 'middle'}
          >
            {data[idx].date}
          </text>
        ))}
      </svg>

      <div className="chart-legend">
        <div className="legend-item">
          <span className="legend-color-dot" style={{ backgroundColor: 'hsl(var(--accent))' }}></span>
          <span>Close Price</span>
        </div>
        <div className="legend-item" onClick={() => setShowSma3(!showSma3)}>
          <span className="legend-color-dot" style={{ backgroundColor: showSma3 ? 'hsl(var(--primary))' : '#555' }}></span>
          <span style={{ textDecoration: showSma3 ? 'none' : 'line-through' }}>SMA (3 days)</span>
        </div>
        <div className="legend-item" onClick={() => setShowSma10(!showSma10)}>
          <span className="legend-color-dot" style={{ backgroundColor: showSma10 ? 'hsl(190, 80%, 55%)' : '#555' }}></span>
          <span style={{ textDecoration: showSma10 ? 'none' : 'line-through' }}>SMA (10 days)</span>
        </div>
        <div className="legend-item">
          <span className="legend-color-dot" style={{ backgroundColor: 'hsl(35, 90%, 55%)' }}></span>
          <span>RSI (14 days)</span>
        </div>
      </div>
    </div>
  )
}
