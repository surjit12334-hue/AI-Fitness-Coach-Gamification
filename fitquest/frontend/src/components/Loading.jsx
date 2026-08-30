/**
 * Loading spinner used across pages while data fetches.
 */

export default function Loading({ label = 'Loading…' }) {
  return (
    <div className="center">
      <div className="spinner" />
      <p style={{ color: 'var(--muted)' }}>{label}</p>
    </div>
  )
}
