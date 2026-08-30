/**
 * Fitness Profile + Assessment page.
 *
 * New users complete their profile and take a short assessment. The resulting
 * fitness score is shown immediately.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import { useToast } from '../components/Toast'
import { useAuth } from '../context/AuthContext'
import Loading from '../components/Loading'
import { useData } from '../components/useData'

const ACTIVITIES = ['Running', 'Strength', 'Yoga', 'Walking', 'Cycling', 'Swimming', 'Dancing', 'Stretching']

export default function Assessment() {
  const navigate = useNavigate()
  const toast = useToast()
  const { user } = useAuth()

  const { data: profileData, loading: profileLoading } = useData(() => api.getProfile(), [])
  const { data: assessData } = useData(() => api.getAssessment(), [])

  const [profile, setProfile] = useState({
    name: user?.username || '',
    age: 20,
    gender: 'Other',
    height_cm: 170,
    weight_kg: 65,
    fitness_level: 'Beginner',
    goal: 'General Fitness',
    daily_time: 30,
    preferred_activities: 'Running',
  })

  const [assessment, setAssessment] = useState({
    days_per_week: 3,
    comfortable_minutes: 30,
    can_pushups: false,
    main_goal: 'General Fitness',
    active: 3,
  })

  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  function setProfileField(key, value) {
    setProfile((p) => ({ ...p, [key]: value }))
  }

  function setAssessField(key, value) {
    setAssessment((a) => ({ ...a, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      // Save profile (create or update).
      const existingProfile = profileData
      if (existingProfile) {
        await api.updateProfile(profile)
      } else {
        await api.createProfile(profile)
      }
      // Submit assessment.
      const res = await api.submitAssessment(assessment)
      setResult(res)
      toast('Assessment complete! Plan generated.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (profileLoading) return <Loading label="Loading profile…" />

  // If already assessed, show summary + option to retake.
  if (assessData && !result) {
    return (
      <div className="page">
        <h1>Your Fitness Assessment</h1>
        <p className="subtitle">Here's your current fitness snapshot</p>
        <div className="grid grid-4" style={{ marginBottom: 20 }}>
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-value">{assessData.fitness_score}</div>
            <div className="stat-label">Fitness Score</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💪</div>
            <div className="stat-value">{assessData.strength_level}</div>
            <div className="stat-label">Strength</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏃</div>
            <div className="stat-value">{assessData.endurance_level}</div>
            <div className="stat-label">Endurance</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-value">{assessData.consistency_level}</div>
            <div className="stat-label">Consistency</div>
          </div>
        </div>
        <div className="card">
          <h3>Fitness Level: {assessData.fitness_level}</h3>
          <button className="btn-primary" style={{ marginRight: 12 }} onClick={() => navigate('/workout')}>
            View My Workout →
          </button>
          <button className="btn-ghost" onClick={() => setResult('retake')}>
            Retake Assessment
          </button>
        </div>
      </div>
    )
  }

  if (result && result !== 'retake') {
    return (
      <div className="page">
        <h1>Assessment Complete 🎉</h1>
        <p className="subtitle">Here's your personalized fitness snapshot and plan</p>
        <div className="grid grid-4" style={{ marginBottom: 20 }}>
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-value">{result.fitness_score}</div>
            <div className="stat-label">Fitness Score</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💪</div>
            <div className="stat-value">{result.strength_level}</div>
            <div className="stat-label">Strength</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏃</div>
            <div className="stat-value">{result.endurance_level}</div>
            <div className="stat-label">Endurance</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-value">{result.consistency_level}</div>
            <div className="stat-label">Consistency</div>
          </div>
        </div>
        <div className="card">
          <h3>Fitness Level: <span style={{ color: 'var(--accent-2)' }}>{result.fitness_level}</span></h3>
          <p style={{ color: 'var(--muted)' }}>Your personalized workout plan has been generated based on your goals and fitness level.</p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn-primary" onClick={() => navigate('/workout')}>View My Workout →</button>
            <button className="btn-ghost" onClick={() => navigate('/dashboard')}>Go to Dashboard</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <h1>Fitness Profile & Assessment</h1>
      <p className="subtitle">Tell us about yourself so we can build your personalized plan</p>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: 20 }}>
          <h3>👤 Your Profile</h3>
          <div className="grid grid-2">
            <div className="field">
              <label>Name</label>
              <input value={profile.name} onChange={(e) => setProfileField('name', e.target.value)} required />
            </div>
            <div className="field">
              <label>Age</label>
              <input type="number" min={10} max={80} value={profile.age} onChange={(e) => setProfileField('age', Number(e.target.value))} />
            </div>
            <div className="field">
              <label>Height (cm)</label>
              <input type="number" value={profile.height_cm} onChange={(e) => setProfileField('height_cm', Number(e.target.value))} />
            </div>
            <div className="field">
              <label>Weight (kg)</label>
              <input type="number" value={profile.weight_kg} onChange={(e) => setProfileField('weight_kg', Number(e.target.value))} />
            </div>
            <div className="field">
              <label>Fitness Level</label>
              <select value={profile.fitness_level} onChange={(e) => setProfileField('fitness_level', e.target.value)}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
                <option>Bodybuilder</option>
              </select>
            </div>
            <div className="field">
              <label>Fitness Goal</label>
              <select value={profile.goal} onChange={(e) => setProfileField('goal', e.target.value)}>
                <option>General Fitness</option>
                <option>Strength</option>
                <option>Endurance</option>
                <option>Flexibility</option>
                <option>Weight Management</option>
                <option>Muscle Gain</option>
              </select>
            </div>
            <div className="field">
              <label>Daily Time Available (minutes)</label>
              <select value={profile.daily_time} onChange={(e) => setProfileField('daily_time', Number(e.target.value))}>
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>
            <div className="field">
              <label>Preferred Activities</label>
              <div className="chips">
                {ACTIVITIES.map((a) => (
                  <button
                    type="button"
                    key={a}
                    className={`chip ${profile.preferred_activities.includes(a) ? 'selected' : ''}`}
                    onClick={() => {
                      const cur = profile.preferred_activities.split(',').filter(Boolean)
                      const next = cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]
                      setProfileField('preferred_activities', next.join(','))
                    }}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 20 }}>
          <h3>📋 Fitness Assessment</h3>
          <div className="grid grid-2">
            <div className="field">
              <label>How many days per week do you exercise?</label>
              <select value={assessment.days_per_week} onChange={(e) => setAssessField('days_per_week', Number(e.target.value))}>
                {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n} day{n === 1 ? '' : 's'}</option>)}
              </select>
            </div>
            <div className="field">
              <label>How long can you comfortably exercise?</label>
              <select value={assessment.comfortable_minutes} onChange={(e) => setAssessField('comfortable_minutes', Number(e.target.value))}>
                {[0, 10, 20, 30, 45, 60].map((n) => <option key={n} value={n}>{n ? `${n} minutes` : 'Very short'}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Can you perform push-ups?</label>
              <select value={assessment.can_pushups} onChange={(e) => setAssessField('can_pushups', e.target.value === 'true')}>
                <option value="false">No / not yet</option>
                <option value="true">Yes</option>
              </select>
            </div>
            <div className="field">
              <label>Main fitness goal</label>
              <select value={assessment.main_goal} onChange={(e) => setAssessField('main_goal', e.target.value)}>
                <option>General Fitness</option>
                <option>Strength</option>
                <option>Endurance</option>
                <option>Flexibility</option>
                <option>Weight Management</option>
                <option>Muscle Gain</option>
              </select>
            </div>
            <div className="field">
              <label>How physically active are you during the day? (1–5)</label>
              <select value={assessment.active} onChange={(e) => setAssessField('active', Number(e.target.value))}>
                {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} — {['Sedentary', 'Mostly seated', 'Some movement', 'Active', 'Very active'][n - 1]}</option>)}
              </select>
            </div>
          </div>
        </div>

        <button className="btn-primary" disabled={busy}>
          {busy ? 'Calculating…' : 'Generate My Plan'}
        </button>
      </form>
    </div>
  )
}
