/**
 * User Dashboard: level banner, XP progress, stats, badges and weekly activity.
 */

import { Link } from 'react-router-dom'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts'
import { api } from '../services/api'
import { useData } from '../components/useData'
import Loading from '../components/Loading'
import { useAuth } from '../context/AuthContext'
import { Icon } from '../components/Icons'

export default function Dashboard() {
  const { user } = useAuth()
  const gam = useData(() => api.getGamification(), [])
  const prog = useData(() => api.getProgress(), [])

  if (gam.loading || prog.loading) return <Loading label="Loading your dashboard…" />

  const g = gam.data
  const p = prog.data

  return (
    <div className="page">
      <h1>Welcome back, {user?.username} 👋</h1>
      <p className="subtitle">Here's your fitness quest at a glance</p>

      {/* Level banner with XP bar */}
      {g && (
        <div className="level-banner" style={{ marginBottom: 20 }}>
          <div className="level-banner-inner">
            <div>
              <div style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: 1, color: 'var(--muted)' }}>
                Level {g.level.level} · {g.level.title}
              </div>
              <div style={{ fontSize: '2rem', fontWeight: 800 }}>
                {g.xp} <span style={{ fontSize: '1rem', color: 'var(--muted)' }}>XP</span>
              </div>
            </div>
            <div style={{ flex: 1, marginLeft: 40 }}>
              <div className="xp-bar-wrap">
                <div
                  className="xp-bar-fill"
                  style={{ width: `${Math.min(100, (g.level.current_xp / g.level.threshold) * 100)}%` }}
                />
                <span className="xp-bar-label">
                  {g.level.current_xp} / {g.level.threshold} XP to Level {g.level.level + 1}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Quick stats */}
      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-icon" style={{ color: 'var(--red)' }}><Icon name="flame" size={26} /></div>
          <div className="stat-value">{g?.streak ?? 0}</div>
          <div className="stat-label">Day Streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ color: 'var(--accent-2)' }}><Icon name="workout" size={26} /></div>
          <div className="stat-value">{p?.total_workouts ?? 0}</div>
          <div className="stat-label">Workouts</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ color: 'var(--gold)' }}><Icon name="challenge" size={26} /></div>
          <div className="stat-value">{p?.total_challenges ?? 0}</div>
          <div className="stat-label">Challenges</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ color: 'var(--green)' }}><Icon name="trend" size={26} /></div>
          <div className="stat-value">{p?.completion_rate ?? 0}%</div>
          <div className="stat-label">Completion Rate</div>
        </div>
      </div>

      <div className="grid grid-2">
        {/* Weekly activity chart */}
        <div className="card">
          <h3><Icon name="analytics" size={18} /> Weekly Activity</h3>
          {p && p.weekly_activity ? (
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart
                data={p.weekly_activity.map((d) => ({ ...d, label: d.date.slice(5) }))}
                margin={{ top: 10, right: 10, bottom: 0, left: -20 }}
              >
                <defs>
                  <linearGradient id="w" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1faa4a" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#1faa4a" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2b3358" />
                <XAxis dataKey="label" stroke="#98a0c9" fontSize={11} />
                <YAxis allowDecimals={false} stroke="#98a0c9" fontSize={11} />
                <Tooltip contentStyle={{ background: '#1a1f38', border: '1px solid #2b3358', borderRadius: 10 }} />
                <Area type="monotone" dataKey="workouts" stroke="#1faa4a" fill="url(#w)" name="Workouts" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty">No activity yet — log your first workout!</div>
          )}
        </div>

        {/* Quick actions + badges */}
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <h3><Icon name="bolt" size={18} /> Quick Actions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Link to="/workout"><button className="btn-primary btn-block">Do Today's Workout</button></Link>
              <Link to="/posture"><button className="btn-ghost btn-block">AI Posture Coach</button></Link>
              <Link to="/challenges"><button className="btn-ghost btn-block">View Daily Challenges</button></Link>
              <Link to="/leaderboard"><button className="btn-ghost btn-block">See Leaderboard</button></Link>
            </div>
          </div>

          <div className="card">
            <h3><Icon name="leaderboard" size={18} /> Recent Badges</h3>
            {g?.badges?.length ? (
              <div className="badge-grid">
                {g.badges
                  .filter((b) => b.unlocked)
                  .slice(0, 8)
                  .map((b) => (
                    <div key={b.id} className="badge-tile unlocked">
                      <div className="b-icon">{b.icon}</div>
                      <div className="b-name">{b.name}</div>
                    </div>
                  ))}
                {g.badges.filter((b) => b.unlocked).length === 0 && (
                  <div className="empty">Complete workouts to unlock badges!</div>
                )}
              </div>
            ) : (
              <div className="empty">Loading badges…</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
