/**
 * SessionResults — post-session summary: reps, correctness, avg score, duration,
 * and the XP earned.
 */

export default function SessionResults({ results, onSave, saving, onNewSession }) {
  const { exercise, totalReps, correctReps, incorrectReps, avgScore, durationSec, xpEarned, status } = results

  const cat =
    avgScore >= 90 ? 'Excellent 🟢' : avgScore >= 70 ? 'Good 🔵' : avgScore >= 50 ? 'Needs Improvement 🟡' : 'Incorrect 🔴'

  function fmt(sec) {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  return (
    <div className="page">
      <div className="card" style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
        <h1>SESSION COMPLETE 🎉</h1>
        <p className="subtitle">Great work on {exercise?.name}!</p>

        <div className="grid grid-4" style={{ margin: '20px 0' }}>
          <div className="stat-card">
            <div className="stat-value">{totalReps}</div>
            <div className="stat-label">Total Reps</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--green)', WebkitTextFillColor: 'var(--green)' }}>{correctReps}</div>
            <div className="stat-label">Correct</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: 'var(--red)', WebkitTextFillColor: 'var(--red)' }}>{incorrectReps}</div>
            <div className="stat-label">Incorrect</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{avgScore}<span style={{ fontSize: '1rem' }}>%</span></div>
            <div className="stat-label">Avg Posture</div>
          </div>
        </div>

        <div style={{ marginBottom: 8 }}>
          <strong>Duration:</strong> {fmt(durationSec)} · <strong>Posture:</strong> {cat}
        </div>

        <div className="xp-bar-wrap" style={{ marginBottom: 20 }}>
          <div className="xp-bar-fill" style={{ width: `${Math.max(0, Math.min(100, avgScore))}%` }} />
        </div>

        {status === 'unsaved' && (
          <button className="btn-primary btn-block" onClick={onSave} disabled={saving} style={{ fontSize: '1.1rem', padding: '14px' }}>
            {saving ? 'Saving…' : `Finish & Earn +${xpEarned} XP`}
          </button>
        )}
        {status === 'saved' && (
          <div>
            <div style={{ marginBottom: 16, fontWeight: 700, color: 'var(--gold)', fontSize: '1.2rem' }}>
              +{xpEarned} XP Earned 🎉
            </div>
            {results.bonus && (
              <div style={{ marginBottom: 16, color: 'var(--green)' }}>+25 Bonus XP (excellent posture)</div>
            )}
            {results.badgeUnlocked && (
              <div style={{ marginBottom: 16, color: 'var(--gold)' }}>🏆 New badge: {results.badgeUnlocked}</div>
            )}
          </div>
        )}

        <button className="btn-ghost btn-block" onClick={onNewSession} style={{ marginTop: 8 }}>
          Start New Session
        </button>
      </div>
    </div>
  )
}
