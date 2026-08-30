/**
 * App layout: responsive sidebar navigation + content outlet.
 */

import { useState, useEffect } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Icon } from './Icons'

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/workout', label: 'Workout', icon: 'workout' },
  { to: '/posture', label: 'Posture Coach', icon: 'posture' },
  { to: '/challenges', label: 'Challenges', icon: 'challenge' },
  { to: '/leaderboard', label: 'Leaderboard', icon: 'leaderboard' },
  { to: '/analytics', label: 'Analytics', icon: 'analytics' },
  { to: '/assistant', label: 'AI Assistant', icon: 'assistant' },
  { to: '/profile', label: 'Profile', icon: 'user' },
]

function SidebarContent({ onNavigate }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <>
      <div className="brand">
        <span className="logo">
          <Icon name="workout" size={22} />
        </span>
        <h1>Bharat Fitness</h1>
      </div>
      <nav>
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => (isActive ? 'active' : '')}
            onClick={onNavigate}
          >
            <span className="nav-icon">
              <Icon name={item.icon} size={18} />
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="mini-user">
          <div className="avatar">{(user?.username || '?')[0].toUpperCase()}</div>
          <div>
            <div className="u-name">{user?.username}</div>
            <div className="u-sub">{user?.email}</div>
          </div>
        </div>
        <button className="btn-ghost btn-block" onClick={handleLogout} style={{ marginTop: 8 }}>
          Log out
        </button>
      </div>
    </>
  )
}

export default function Layout() {
  const [open, setOpen] = useState(false)

  // Close the mobile drawer on route change.
  function closeDrawer() {
    setOpen(false)
  }

  return (
    <>
      <div className="mobile-topbar">
        <button className="menu-btn" onClick={() => setOpen(!open)}>
          ☰
        </button>
        <strong style={{ fontSize: '1.1rem' }}>Bharat Fitness</strong>
      </div>

      {open && <div className="overlay" onClick={closeDrawer} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <SidebarContent onNavigate={closeDrawer} />
      </aside>

      <main className="layout-main">
        <Outlet />
      </main>
    </>
  )
}
