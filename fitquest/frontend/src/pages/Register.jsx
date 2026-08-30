/**
 * Registration page.
 */

import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      navigate('/assessment')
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
        <h1>Join Bharat Fitness</h1>
        <p className="sub">Create your account to start earning XP</p>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="field">
          <label>Username</label>
          <input value={form.username} onChange={(e) => set({ username: e.target.value })} placeholder="e.g. alex_fit" required />
        </div>
        <div className="field">
          <label>Email</label>
          <input type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder="you@example.com" required />
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" value={form.password} onChange={(e) => set({ password: e.target.value })} placeholder="At least 6 characters" required minLength={6} />
        </div>

        <button className="btn-primary btn-block" disabled={loading}>
          {loading ? 'Creating account…' : 'Create account'}
        </button>

        <p className="center" style={{ marginTop: 16, color: 'var(--muted)' }}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  )
}
