/**
 * Landing page shown to visitors before they log in.
 */

import { Link } from 'react-router-dom'
import { Icon } from '../components/Icons'

const FEATURES = [
  { icon: 'assistant', title: 'AI Coach', desc: 'Get a personalized workout plan generated from your fitness profile and goals.' },
  { icon: 'challenge', title: 'Daily Challenges', desc: 'Fresh challenges every day keep you moving and motivated.' },
  { icon: 'bolt', title: 'XP & Levels', desc: 'Earn XP for every workout, climb levels and unlock new titles.' },
  { icon: 'leaderboard', title: 'Badges & Streaks', desc: 'Unlock achievements and maintain streaks that prove your consistency.' },
  { icon: 'analytics', title: 'Progress Analytics', desc: 'Beautiful charts show your weekly activity and XP growth.' },
  { icon: 'user', title: 'Leaderboards', desc: 'Compete with your college, team and friends for the top rank.' },
]

export default function Landing() {
  return (
    <div className="landing">
      <nav>
        <div className="brand">
          <span className="logo"><Icon name="workout" size={22} /></span>
          <h1>Bharat Fitness</h1>
        </div>
        <div className="nav-actions">
          <Link to="/login"><button className="btn-ghost">Log in</button></Link>
          <Link to="/register"><button className="btn-primary">Get Started</button></Link>
        </div>
      </nav>

      <section className="hero">
        <div>
          <h1>
            Turn every workout into a <span>level-up</span>
          </h1>
          <p>
            Bharat Fitness is your AI-powered fitness coach and gamification platform.
            Get personalized workouts, earn XP, keep streaks, unlock badges and
            climb the leaderboard — all while getting fitter.
          </p>
          <Link to="/register">
            <button className="btn-primary" style={{ fontSize: '1.1rem', padding: '14px 28px' }}>
              Start Your Fitness Journey →
            </button>
          </Link>
          <div className="hero-stats">
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>500 XP</div>
              <div style={{ color: 'var(--muted)' }}>per challenge</div>
            </div>
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>7 levels</div>
              <div style={{ color: 'var(--muted)' }}>to conquer</div>
            </div>
            <div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>∞</div>
              <div style={{ color: 'var(--muted)' }}>daily workouts</div>
            </div>
          </div>
        </div>

        <div>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem' }}><Icon name="workout" size={64} /></div>
            <h3 style={{ margin: '8px 0' }}>Today's Workout</h3>
            <div style={{ color: 'var(--muted)', marginBottom: 8 }}>General Fitness — Beginner</div>
            <div style={{ background: 'var(--bg-3)', borderRadius: 10, padding: 12, marginBottom: 8 }}>
              <div style={{ fontWeight: 600 }}>Warm-Up · 5 min</div>
              <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Light jog / marching</div>
            </div>
            <div style={{ background: 'var(--bg-3)', borderRadius: 10, padding: 12, marginBottom: 8 }}>
              <div style={{ fontWeight: 600 }}>Main · 3 sets × 10 reps</div>
              <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Squats, Wall Push-ups, Knee Plank</div>
            </div>
            <div style={{ background: 'var(--bg-3)', borderRadius: 10, padding: 12 }}>
              <div style={{ fontWeight: 600 }}>Cool Down · 5 min</div>
              <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Stretching + deep breathing</div>
            </div>
            <div style={{ marginTop: 16 }} className="xp-bar-wrap">
              <div className="xp-bar-fill" style={{ width: '62%' }} />
              <span className="xp-bar-label">Level 4 · 62% to Level 5</span>
            </div>
          </div>
        </div>
      </section>

      <section className="feature-grid">
        <h2>Why you'll love it</h2>
        <ul className="features">
          {FEATURES.map((f) => (
            <li key={f.title}>
              <div className="f-icon"><Icon name={f.icon} size={30} /></div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
