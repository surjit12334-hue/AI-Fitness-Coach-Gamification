/**
 * Profile & Settings page: view / edit fitness profile.
 */

import { useState } from 'react'
import { api } from '../services/api'
import { useData, useAsync } from '../components/useData'
import { useToast } from '../components/Toast'
import { useAuth } from '../context/AuthContext'
import Loading from '../components/Loading'

const ACTIVITIES = ['Running', 'Strength', 'Yoga', 'Walking', 'Cycling', 'Swimming', 'Dancing', 'Stretching']

export default function Profile() {
  const toast = useToast()
  const { user, logout } = useAuth()
  const { data, loading, reload } = useData(() => api.getProfile(), [])
  const save = useAsync((body) => (data ? api.updateProfile(body) : api.createProfile(body)))

  const [form, setForm] = useState(null)

  if (loading) return <Loading label="Loading profile…" />

  const initial = form || {
    name: data?.name ?? user?.username ?? '',
    age: data?.age ?? 20,
    gender: data?.gender ?? 'Other',
    height_cm: data?.height_cm ?? 170,
    weight_kg: data?.weight_kg ?? 65,
    fitness_level: data?.fitness_level ?? 'Beginner',
    goal: data?.goal ?? 'General Fitness',
    daily_time: data?.daily_time ?? 30,
    preferred_activities: data?.preferred_activities ?? 'Running',
  }

  function set(key, value) {
    setForm((f) => ({ ...(f || initial), [key]: value }))
  }

  function toggleActivity(a) {
    const cur = (form || initial).preferred_activities.split(',').filter(Boolean)
    const next = cur.includes(a) ? cur.filter((x) => x !== a) : [...cur, a]
    set('preferred_activities', next.join(','))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      await save.run(form || initial)
      toast('Profile saved!')
      reload()
    } catch (err) {
      toast(err.message)
    }
  }

  return (
    <div className="page">
      <h1>Profile & Settings</h1>
      <p className="subtitle">Manage your fitness profile and details</p>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
          <div className="avatar" style={{ width: 56, height: 56, fontSize: '1.6rem' }}>
            {(user?.username || '?')[0].toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.2rem' }}>{form?.name || data?.name || user?.username}</div>
            <div style={{ color: 'var(--muted)' }}>{user?.email}</div>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card">
          <h3>👤 Fitness Profile</h3>
          <div className="grid grid-2">
            <div className="field">
              <label>Name</label>
              <input value={(form || initial).name} onChange={(e) => set('name', e.target.value)} />
            </div>
            <div className="field">
              <label>Age</label>
              <input type="number" value={(form || initial).age} onChange={(e) => set('age', Number(e.target.value))} />
            </div>
            <div className="field">
              <label>Gender</label>
              <select value={(form || initial).gender} onChange={(e) => set('gender', e.target.value)}>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div className="field">
              <label>Height (cm)</label>
              <input type="number" value={(form || initial).height_cm} onChange={(e) => set('height_cm', Number(e.target.value))} />
            </div>
            <div className="field">
              <label>Weight (kg)</label>
              <input type="number" value={(form || initial).weight_kg} onChange={(e) => set('weight_kg', Number(e.target.value))} />
            </div>
            <div className="field">
              <label>Fitness Level</label>
              <select value={(form || initial).fitness_level} onChange={(e) => set('fitness_level', e.target.value)}>
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
                <option>Bodybuilder</option>
              </select>
            </div>
            <div className="field">
              <label>Fitness Goal</label>
              <select value={(form || initial).goal} onChange={(e) => set('goal', e.target.value)}>
                <option>General Fitness</option>
                <option>Strength</option>
                <option>Endurance</option>
                <option>Flexibility</option>
                <option>Weight Management</option>
                <option>Muscle Gain</option>
              </select>
            </div>
            <div className="field">
              <label>Daily Time (minutes)</label>
              <select value={(form || initial).daily_time} onChange={(e) => set('daily_time', Number(e.target.value))}>
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>Preferred Activities</label>
              <div className="chips">
                {ACTIVITIES.map((a) => (
                  <button type="button" key={a} className={`chip ${(form || initial).preferred_activities.includes(a) ? 'selected' : ''}`} onClick={() => toggleActivity(a)}>
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <button className="btn-primary" disabled={save.loading}>
            {save.loading ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </form>

      <div className="card" style={{ marginTop: 20 }}>
        <h3>🔐 Account</h3>
        <button className="btn-ghost" onClick={logout}>
          Log out
        </button>
      </div>
    </div>
  )
}
