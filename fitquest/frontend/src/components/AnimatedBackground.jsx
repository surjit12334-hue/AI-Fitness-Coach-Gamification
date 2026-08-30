/**
 * AnimatedBackground — a fixed, decorative layer rendered behind the whole app.
 *
 * Provides a rich, dynamic backdrop with a live theme switcher (bottom-right):
 *   - "Tricolor"  : Indian-flag inspired (saffron / green / chakra navy)
 *   - "Midnight"  : dark gym vibe (charcoal + neon purple / cyan)
 *   - "Sunrise"   : clean light mode (soft white + warm pastels)
 *
 * It is pure CSS/JS decoration: pointer-events none, so interactions below
 * are never blocked, and it only renders once at the app root. The small
 * floating switcher is the one clickable element and persists the choice.
 */

import { useEffect, useMemo, useState } from 'react'

const PARTICLE_COUNT = 26

const THEMES = [
  { id: 'tricolor', label: 'Tricolor', swatch: '#ff7a1a' },
  { id: 'midnight', label: 'Midnight', swatch: '#7b2cbf' },
  { id: 'sunrise', label: 'Sunrise', swatch: '#ffd9a0' },
]

export default function AnimatedBackground() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('bg-theme') || 'tricolor'
    } catch {
      return 'tricolor'
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('bg-theme', theme)
    } catch {
      /* ignore */
    }
  }, [theme])

  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        bottom: Math.random() * 100,
        size: 3 + Math.random() * 5,
        dur: 14 + Math.random() * 18,
        delay: Math.random() * -20,
        opacity: 0.25 + Math.random() * 0.45,
      })),
    []
  )

  return (
    <div className={`bg-anim theme-${theme}`} aria-hidden="true">
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />
      <div className="bg-orb bg-orb-4" />
      <div className="bg-aurora" />
      <div className="bg-grid" />
      <div className="bg-particles">
        {particles.map((p) => (
          <span
            key={p.id}
            className="particle"
            style={{
              left: `${p.left}%`,
              bottom: `${p.bottom}%`,
              width: p.size,
              height: p.size,
              opacity: p.opacity,
              animationDuration: `${p.dur}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>

      <div className="bg-switcher" aria-hidden="false">
        {THEMES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`bg-switcher-item ${theme === t.id ? 'active' : ''}`}
            onClick={() => setTheme(t.id)}
            title={t.label}
            aria-label={t.label}
          >
            <span className="bg-switcher-dot" style={{ background: t.swatch }} />
            {t.label}
          </button>
        ))}
      </div>
    </div>
  )
}
