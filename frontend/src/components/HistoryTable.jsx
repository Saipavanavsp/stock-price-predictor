import React from 'react'

export function HistoryTable({ history }) {
  if (history.length === 0) {
    return (
      <div className="card text-center" style={{ padding: '3rem 1.5rem' }}>
        <p style={{ color: 'var(--text-secondary)' }}>No predictions generated yet. Run your first stock query above!</p>
      </div>
    )
  }

  return (
    <div className="card">
      <h2 className="mb-4" style={{ fontFamily: 'var(--font-display)' }}>Prediction Query Logs</h2>
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>Query Date</th>
              <th>Ticker Symbol</th>
              <th>Target Date</th>
              <th>Predicted Direction</th>
              <th>Confidence Level</th>
            </tr>
          </thead>
          <tbody>
            {history.map((item) => (
              <tr key={item.id}>
                <td>{new Date(item.created_at).toLocaleString()}</td>
                <td style={{ fontWeight: 700, color: 'hsl(var(--accent))' }}>{item.ticker}</td>
                <td>{item.target_date}</td>
                <td>
                  <span className={`badge ${item.predicted_direction === 'Up' ? 'badge-up' : 'badge-down'}`}>
                    {item.predicted_direction === 'Up' ? 'UP' : 'DOWN'}
                  </span>
                </td>
                <td style={{ fontWeight: 600 }}>
                  {(item.confidence * 100).toFixed(1)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
