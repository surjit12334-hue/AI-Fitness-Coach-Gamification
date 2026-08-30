/**
 * RepCounter — shows current / target reps and the correct/incorrect split.
 */

export default function RepCounter({ exercise, current, target, correct, incorrect }) {
  const pct = target ? Math.min(100, (current / target) * 100) : 0

  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 6 }}>
        <span style={{ fontSize: '1.8rem' }}>{exercise?.icon}</span>
        <h3 style={{ margin: 0 }}>{exercise?.name}</h3>
      </div>
      <div style={{ fontSize: '2.4rem', fontWeight: 800 }}>
        {current} <span style={{ fontSize: '1.2rem', color: 'var(--muted)' }}>/ {target}</span>
      </div>
      <div className="xp-bar-wrap" style={{ height: 12, margin: '6px 0 14px' }}>
        <div className="xp-bar-fill" style={{ width: `${pct}%` }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 24 }}>
        <div>
          <div style={{ color: 'var(--green)', fontWeight: 700 }}>✓ {correct}</div>
          <div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>Correct</div>
        </div>
        <div>
          <div style={{ color: 'var(--red)', fontWeight: 700 }}>✕ {incorrect}</div>
          <div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>Incorrect</div>
        </div>
      </div>
    </div>
  )
}
