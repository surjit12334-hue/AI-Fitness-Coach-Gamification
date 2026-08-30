/**
 * Daily Challenges page.
 */

import { api } from '../services/api'
import { useData, useAsync } from '../components/useData'
import { useToast } from '../components/Toast'
import Loading from '../components/Loading'

const CATEGORY_ICON = {
  Workout: '💪',
  Activity: '🚶',
  Strength: '🏋️',
  Flexibility: '🧘',
  Consistency: '📅',
  Wellness: '💧',
}

export default function Challenges() {
  const toast = useToast()
  const { data, loading, reload } = useData(() => api.getChallenges(), [])
  const complete = useAsync((id) => api.completeChallenge(id))

  if (loading) return <Loading label="Loading today's challenges…" />

  const challenges = data?.challenges || []

  async function handleComplete(ch) {
    try {
      const res = await complete.run(ch.id)
      toast(res.message)
      reload()
    } catch (err) {
      toast(err.message)
    }
  }

  return (
    <div className="page">
      <h1>Daily Challenges</h1>
      <p className="subtitle">Complete challenges to earn bonus XP ({data?.date})</p>

      {challenges.length === 0 && <div className="empty">No challenges today. Check back soon!</div>}

      <div className="grid grid-2">
        {challenges.map((ch) => (
          <div
            key={ch.id}
            className="card"
            style={{ display: 'flex', flexDirection: 'column', borderColor: ch.completed ? 'var(--green)' : 'var(--line)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
              <span style={{ fontSize: '1.6rem' }}>{CATEGORY_ICON[ch.category] || '🎯'}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.02rem' }}>{ch.title}</div>
                <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{ch.category}</div>
              </div>
            </div>
            <p style={{ color: 'var(--muted)', margin: '0 0 14px', flex: 1 }}>{ch.description}</p>
            <button
              className={ch.completed ? 'btn-ghost' : 'btn-primary'}
              disabled={ch.completed}
              onClick={() => handleComplete(ch)}
            >
              {ch.completed ? `✓ Done (+${ch.xp_reward} XP)` : `Complete for +${ch.xp_reward} XP`}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
