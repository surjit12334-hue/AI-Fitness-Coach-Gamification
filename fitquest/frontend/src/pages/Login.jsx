/**
 * Login page.
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(form.identifier, form.password)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  function set(val) {
    setForm((f) => ({ ...f, ...val }))
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Welcome back</h1>
        <p className="sub">Log in to continue your quest</p>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="field">
          <label>Username or email</label>
          <input
            value={form.identifier}
            onChange={(e) => set({ identifier: e.target.value })}
            placeholder="demo"
            required
          />
        </div>
        <div className="field">
          <label>Password</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => set({ password: e.target.value })}
            placeholder="••••••••"
            required
          />
        </div>

        <button className="btn-primary btn-block" disabled={loading}>
          {loading ? 'Logging in…' : 'Log in'}
        </button>

        <div className="demo-hint">
          Try the demo account — username <strong>demo</strong> · password <strong>demo1234</strong>
        </div>

        <p className="center" style={{ marginTop: 16, color: 'var(--muted)' }}>
          No account? <Link to="/register">Create one</Link>
        </p>
      </form>
    </div>
  )
}
