/**
 * FeedbackPanel — shows a single smoothed real-time coaching message.
 */

export default function FeedbackPanel({ message, score }) {
  const isPositive = /^(✓|great|excellent|perfect|good|keep going)/i.test(message || '') || !/warn|too|lower|back|chest|knees|straight|hips|slightly|deeper|keep your|avoid/i.test(message || '')

  return (
    <div
      className="feedback-panel"
      style={{
        borderColor: isPositive ? 'var(--green)' : 'var(--gold)',
        background: isPositive ? 'rgba(0,184,148,0.1)' : 'rgba(253,203,110,0.1)',
      }}
    >
      <span style={{ fontSize: '1.4rem' }}>{isPositive ? '✅' : '⚠️'}</span>
      <span style={{ fontWeight: 600, flex: 1 }}>{message || 'Waiting for your pose…'}</span>
      {score != null && <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{score}%</span>}
    </div>
  )
}
