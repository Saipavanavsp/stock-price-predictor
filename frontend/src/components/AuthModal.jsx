import React, { useState } from 'react'
import { useApi } from '../hooks/useApi'

export function AuthModal({ isOpen, onClose, onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [validationError, setValidationError] = useState('')
  const { request, loading, error } = useApi()

  if (!isOpen) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    setValidationError('')

    if (password.length < 6) {
      setValidationError('Password must be at least 6 characters long')
      return
    }

    const endpoint = isLogin ? '/api/v1/auth/login' : '/api/v1/auth/signup'
    
    try {
      const data = await request(endpoint, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })

      if (isLogin) {
        localStorage.setItem('access_token', data.access_token)
        localStorage.setItem('user_email', email)
        onAuthSuccess()
        onClose()
      } else {
        const loginData = await request('/api/v1/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        })
        localStorage.setItem('access_token', loginData.access_token)
        localStorage.setItem('user_email', email)
        onAuthSuccess()
        onClose()
      }
    } catch (err) {}
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>&times;</button>
        <h2 className="modal-title">{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="auth-email">Email Address</label>
            <input
              id="auth-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            {validationError && <p className="text-error">{validationError}</p>}
            {error && <p className="text-error">{error}</p>}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }} disabled={loading}>
            {loading ? 'Processing...' : isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center mt-4" style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <span 
            style={{ color: 'hsl(var(--accent))', cursor: 'pointer', fontWeight: 600 }}
            onClick={() => {
              setIsLogin(!isLogin)
              setValidationError('')
            }}
          >
            {isLogin ? 'Register' : 'Sign In'}
          </span>
        </p>
      </div>
    </div>
  )
}
