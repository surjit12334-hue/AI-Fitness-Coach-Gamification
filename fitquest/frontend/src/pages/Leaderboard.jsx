/**
 * Leaderboard page with global / college / team / weekly filters.
 */

import { useState } from 'react'
import { api } from '../services/api'
import { useData } from '../components/useData'
import Loading from '../components/Loading'

function medal(rank) {
  if (rank === 1) return '🥇'
  if (rank === 2) return '🥈'
  if (rank === 3) return '🥉'
  return null
}

const FILTERS = [
  { key: 'global', label: 'Global' },
  { key: 'college', label: 'College' },
  { key: 'team', label: 'Team' },
  { key: 'weekly', label: 'Weekly' },
]

export default function Leaderboard() {
  const [filter, setFilter] = useState('global')
  const { data, loading, reload } = useData(() => api.getLeaderboard(filter), [filter])

  return (
    <div className="page">
      <h1>Leaderboard</h1>
      <p className="subtitle">Where do you rank in your quest?</p>

      <div className="chips" style={{ marginBottom: 20 }}>
        {FILTERS.map((f) => (
          <button key={f.key} className={`chip ${filter === f.key ? 'selected' : ''}`} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loading />
      ) : (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <h3>{data?.group} Rankings</h3>
            <button className="btn-ghost" onClick={() => reload()} style={{ padding: '8px 14px', fontSize: '0.85rem' }}>
              ↻ Refresh
            </button>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>User</th>
                <th style={{ textAlign: 'center' }}>Level</th>
                <th style={{ textAlign: 'center' }}>Streak</th>
                <th style={{ textAlign: 'right' }}>XP</th>
              </tr>
            </thead>
            <tbody>
              {(data?.leaderboard || []).map((row) => (
                <tr key={row.username} className={row.is_me ? 'me' : ''}>
                  <td>
                    <span className="rank-medal">{medal(row.rank) || row.rank}</span>
                    {row.is_me && <span style={{ fontSize: '0.7rem', marginLeft: 6, color: 'var(--accent-2)' }}>(you)</span>}
                  </td>
                  <td style={{ fontWeight: 600 }}>{row.username}</td>
                  <td style={{ textAlign: 'center' }}>{row.level}</td>
                  <td style={{ textAlign: 'center' }}>🔥 {row.streak}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--gold)' }}>{row.xp.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!data?.leaderboard || data.leaderboard.length === 0) && <div className="empty">No players in this group yet.</div>}
        </div>
      )}
    </div>
  )
}
