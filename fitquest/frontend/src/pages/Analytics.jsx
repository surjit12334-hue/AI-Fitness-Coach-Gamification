/**
 * Progress Analytics page: charts for weekly activity, XP growth and completion.
 */

import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts'
import { api } from '../services/api'
import { useData } from '../components/useData'
import Loading from '../components/Loading'

const BAR_COLORS = ['#ff7a1a', '#1faa4a', '#fdcb6e', '#22b14c', '#e05c3b', '#2743a6', '#ffb94b']

export default function Analytics() {
  const { data, loading } = useData(() => api.getProgress(), [])

  if (loading) return <Loading label="Crunching your numbers…" />

  const activity = (data?.weekly_activity || []).map((d) => ({ ...d, label: d.date.slice(5) }))
  const xpGrowth = data?.xp_growth || []

  return (
    <div className="page">
      <h1>Progress Analytics</h1>
      <p className="subtitle">Track your consistency and growth over the last two weeks</p>

      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        <div className="stat-card">
          <div className="stat-icon">📊</div>
          <div className="stat-value">{data?.completion_rate}%</div>
          <div className="stat-label">Completion Rate</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💪</div>
          <div className="stat-value">{data?.total_workouts}</div>
          <div className="stat-label">Workouts</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🎯</div>
          <div className="stat-value">{data?.total_challenges}</div>
          <div className="stat-label">Challenges</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔥</div>
          <div className="stat-value">{data?.streak}</div>
          <div className="stat-label">Current Streak</div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <h3>Weekly Workout Activity</h3>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={activity} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2b3358" />
            <XAxis dataKey="label" stroke="#98a0c9" fontSize={11} />
            <YAxis allowDecimals={false} stroke="#98a0c9" fontSize={11} />
            <Tooltip contentStyle={{ background: '#1a1f38', border: '1px solid #2b3358', borderRadius: 10 }} />
            <Bar dataKey="workouts" name="Workouts" radius={[6, 6, 0, 0]}>
              {activity.map((entry, i) => (
                <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <h3>XP Growth</h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={xpGrowth} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="xg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fdcb6e" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#fdcb6e" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#2b3358" />
            <XAxis dataKey="date" stroke="#98a0c9" fontSize={11} tickFormatter={(v) => v.slice(5)} />
            <YAxis allowDecimals={false} stroke="#98a0c9" fontSize={11} />
            <Tooltip contentStyle={{ background: '#1a1f38', border: '1px solid #2b3358', borderRadius: 10 }} labelFormatter={(l) => `Date: ${l}`} />
            <Area type="monotone" dataKey="xp" stroke="#fdcb6e" fill="url(#xg)" name="XP" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
