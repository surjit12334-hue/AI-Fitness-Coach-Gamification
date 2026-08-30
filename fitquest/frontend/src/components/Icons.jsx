/**
 * Icons — a lightweight inline-SVG icon set (no external dependency).
 *
 * All icons share a consistent 1.5 stroke with rounded caps so they render
 * as a cohesive, polished set alongside the app's gradient accents.
 */

const base = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

const paths = {
  dashboard:
    <>
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </>,
  workout:
    <>
      <path d="M6.7 3 12 9l5.3-6" />
      <path d="M3 9h18l-1.6 4H4.6L3 9Z" />
      <path d="M5.5 13 4 21M18.5 13 20 21" />
    </>,
  posture:
    <>
      <circle cx="9" cy="5" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="9" cy="19" r="2" />
      <path d="M15.4 8.5 10 11" />
      <path d="M17 13.5 9.7 17.5" />
      <circle cx="18.5" cy="6.5" r="1.6" />
      <circle cx="19.5" cy="12" r="1.4" />
    </>,
  challenge:
    <>
      <circle cx="12" cy="12" r="2" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1" />
    </>,
  leaderboard:
    <>
      <path d="M6 21V9M12 21V4M18 21V13" />
      <path d="M3 21h18" />
    </>,
  analytics:
    <>
      <path d="M3 3v18h18" />
      <rect x="7" y="11" width="3" height="7" rx="0.5" />
      <rect x="12" y="7" width="3" height="11" rx="0.5" />
      <rect x="17" y="13" width="3" height="5" rx="0.5" />
    </>,
  assistant:
    <>
      <rect x="4" y="7" width="16" height="11" rx="4" />
      <path d="M12 4v3" />
      <circle cx="9" cy="12.5" r="0.4" fill="currentColor" />
      <circle cx="15" cy="12.5" r="0.4" fill="currentColor" />
      <path d="M9.5 15.5h5" />
    </>,
  user:
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 20c0-3.3 3.1-5.5 7-5.5s7 2.2 7 5.5" />
    </>,
  flame:
    <>
      <path d="M12 3c1 3-1 4.5-1 6a3 3 0 0 0 6 .5c1 2 .5 5.5-2 7a7 7 0 1 1-1-13.5Z" fill="currentColor" stroke="none" />
    </>,
  target:
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="0.6" fill="currentColor" />
    </>,
  trend:
    <>
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </>,
  bolt:
    <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z" />,
}

function Icon({ name, size = 20, className = '', style }) {
  return (
    <svg
      {...base}
      width={size}
      height={size}
      className={className}
      style={style}
      aria-hidden="true"
    >
      {paths[name] || paths.dashboard}
    </svg>
  )
}

export default Icon
export { Icon }
