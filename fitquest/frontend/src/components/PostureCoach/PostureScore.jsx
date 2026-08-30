/**
 * PostureScore — animated 0-100 posture score with category badge.
 */

import { useEffect, useState, useRef } from 'react'
import { scoreCategory } from '../../utils/postureAnalysis'

export default function PostureScore({ score }) {
  const [display, setDisplay] = useState(0)
  const prevRef = useRef(0)

  // Smoothly animate toward the live score value.
  useEffect(() => {
    const from = prevRef.current
    const to = score
    const start = performance.now()
    const dur = 400
    let raf
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur)
      const eased = 1 - Math.pow(1 - t, 3)
      const val = Math.round(from + (to - from) * eased)
      setDisplay(val)
      if (t < 1) raf = requestAnimationFrame(step)
      else prevRef.current = to
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [score])

  const cat = scoreCategory(score)

  return (
    <div className="card" style={{ textAlign: 'center' }}>
      <h3>Posture Score</h3>
      <div style={{ fontSize: '3rem', fontWeight: 800 }}>{display}<span style={{ fontSize: '1.2rem', color: 'var(--muted)' }}>%</span></div>
      <div className="xp-bar-wrap" style={{ height: 14, margin: '8px 0 12px' }}>
        <div className="xp-bar-fill" style={{ width: `${display}%`, background: cat.color }} />
      </div>
      <div style={{ fontWeight: 700, color: cat.color }}>{cat.label}</div>
    </div>
  )
}
