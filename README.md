# Bharat Fitness — AI-Powered Gamified Fitness Platform 🇮🇳🏋️

Bharat Fitness is an **AI-powered personalized fitness and gamification platform** that helps people — especially students and beginners — build a consistent fitness routine. It analyzes your fitness profile, generates personalized workout plans, and rewards you with **XP, levels, streaks, and badges** as you stay consistent, while you compete on live **leaderboards**.

![Status](https://img.shields.io/badge/status-hackathon--ready-brightgreen)

---

## 🧩 The Problem It Solves

Most people struggle to stay consistent with fitness. Tracker apps feel like chores and rarely give personalized guidance. Bharat Fitness solves this by:

- **Personalizing** workouts to your fitness level, goal, and available time.
- **Gamifying** consistency (XP, levels, streaks, badges) so showing up feels rewarding.
- **Motivating** through leaderboards and daily challenges.
- **Coaching** via an AI assistant that answers your questions in real time.

---

## ✨ Features

| Feature | Description |
| --- | --- |
| 🔐 **Authentication** | Register, login, logout with secure signed tokens |
| 👤 **Fitness Profile** | Age, gender, height, weight, level, goal, time, preferred activities |
| 📋 **Fitness Assessment** | Beginner-friendly quiz that computes a fitness score + sub-scores |
| 💪 **Personalized Workout Generator** | AI rule engine creates daily plans that progress as you improve |
| 🧠 **AI Posture Coach** | Real-time pose detection with your webcam — counts reps, scores posture, awards XP |
| 🎯 **Daily Challenges** | Fresh challenges each day with bonus XP |
| 🎮 **Gamification** | XP, 7 level titles, daily streaks, progress bars |
| 🏆 **Badges & Achievements** | 7 unlockable badges with locked/unlocked states |
| 🏅 **Leaderboard** | Global / College / Team / Weekly filters with demo players |
| 📊 **Progress Dashboard** | Weekly activity, XP growth, and completion rate charts |
| 🤖 **AI Fitness Assistant** | Rule-based coach that answers fitness questions |
| 📱 **Responsive UI** | Mobile-friendly modern design |

---

## 🧠 AI Posture Coach (Real-Time Camera Detection)

FitQuest isn't just a UI — it performs **real pose detection** with your webcam using MediaPipe, all **processed locally in the browser** (video is never recorded or uploaded).

- **Live body skeleton** — pose landmarks (nose, shoulders, elbows, wrists, hips, knees, ankles) drawn onto the camera feed with animated connecting lines.
- **Rep counting** — state-machine detectors for **Squats**, **Push-Ups**, and **Jumping Jacks** that transition between positions and only count a rep once a full movement is completed (no single-frame cheating). Thresholds are configurable.
- **Posture scoring (0–100)** — blends knee alignment, depth, back alignment and movement control, with live categories (Excellent 🟢 / Good 🔵 / Needs Improvement 🟡 / Incorrect 🔴).
- **Real-time coaching feedback** — one clear smoothed message at a time (e.g. `✓ Excellent squat depth!`, `⚠ Keep your back straighter`).
- **Camera controls** — start / pause / stop, camera-device selector, permission-error handling, and full cleanup of camera tracks + animation frames when you leave the page.
- **Session results & XP** — after reaching your rep target, sessions are saved. You earn **+50 XP** (or **+75** with a 90%+ posture score) and work toward the **Perfect Form badge** (10 sessions at 90%+).

> 🔒 **Privacy:** All pose processing happens locally via `navigator.mediaDevices.getUserMedia` + MediaPipe. No video is stored or uploaded.

The model (`pose_landmarker_lite.task`) and MediaPipe wasm runtime are bundled in `frontend/public/`, so the feature works **fully offline** at a hackathon.

---

## 🛠 Tech Stack

### Frontend
- **React.js 18** + **Vite**
- **react-router-dom** (routing)
- **Recharts** (data visualization)
- **MediaPipe Tasks Vision** (real-time browser pose detection/landmarking)
- Plain CSS3 with a dark, futuristic, gamified design system

### Backend
- **Python 3** + **Flask**
- **Flask REST API**
- **SQLAlchemy** ORM
- **SQLite** (dev) — designed to migrate to PostgreSQL via `DATABASE_URL`

### AI Engine
- Rule-based **recommendation engine** and **assistant**
- Architected behind thin interfaces (`WorkoutRecommender.recommend()`, `FitnessAssistant.respond()`) so an ML model or an **LLM API** can be swapped in later without touching route handlers.

---

## 📁 Project Structure

```text
fitquest/
├── backend/
│   ├── app.py                 # Flask application factory
│   ├── config.py              # Environment-based configuration
│   ├── requirements.txt
│   ├── models/
│   │   ├── __init__.py
│   │   └── models.py          # SQLAlchemy table definitions
│   ├── routes/
│   │   ├── __init__.py        # aggregates all blueprints
│   │   ├── common.py          # auth decorator + response helpers
│   │   ├── auth_routes.py
│   │   ├── profile_routes.py
│   │   ├── assessment_routes.py
│   │   ├── workout_routes.py
│   │   ├── challenge_routes.py
│   │   ├── gamification_routes.py
│   │   ├── leaderboard_routes.py
│   │   ├── progress_routes.py
│   │   └── assistant_routes.py
│   ├── services/
│   │   ├── auth.py            # password hashing + signed tokens
│   │   └── gamification.py    # XP, levels, streaks, badges
│   ├── ai_engine/
│   │   ├── recommender.py     # personalized workout generator
│   │   └── assistant.py       # rule-based AI coach
│   └── database/
│       └── seed.py            # automatic demo data seeding
└── frontend/
    ├── package.json
    ├── vite.config.js         # proxies /api -> backend
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx            # routes
        ├── index.css          # design system
        ├── components/        # Layout, Toast, Loading, guards, hooks
        ├── context/AuthContext.jsx
        ├── services/api.js    # fetch-based API client
        ├── hooks/             # useCamera, usePoseDetection
        ├── utils/             # calculateAngle, exerciseDetection, postureAnalysis
        └── pages/             # 11 pages + Posture Coach
```

---

## 🚀 Installation

### Prerequisites
- **Python 3.9+**
- **Node.js 18+** and npm

### 1. Backend

```bash
cd fitquest/backend
python3 -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

python app.py
```

The backend runs at **http://localhost:5000**. On first launch it **automatically creates the database and seeds demo data** (demo users, XP, badges, workout history, challenges, leaderboards).

> 🔑 **Demo account**
> ```
> username: demo
> password: demo1234
> ```

### 2. Frontend

In a second terminal:

```bash
cd fitquest/frontend
npm install
npm run dev
```

The app opens at **http://localhost:5173**. During development, Vite proxies `/api` requests to the Flask backend (see `vite.config.js`), so no CORS setup is needed.

### Production build

```bash
cd fitquest/frontend
npm run build      # outputs to frontend/dist
npm run preview
```

---

## 🔌 API Documentation

All endpoints return JSON. Authenticated routes require a header:
`Authorization: Bearer <token>`

### Authentication
| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `POST` | `/api/register` | `{email, username, password}` | Create account |
| `POST` | `/api/login` | `{username, password}` | Log in, get token |
| `GET` | `/api/user` | — | Current user |

### Fitness Profile
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/profile` | Get profile |
| `POST` | `/api/profile` | Create profile |
| `PUT` | `/api/profile` | Update profile |

### Assessment
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/assessment` | Get assessment + scores |
| `POST` | `/api/assessment` | Submit answers, get fitness score |

### Workout
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/workout/today` | Get personalized workout |
| `POST` | `/api/workout/complete` | Mark today's workout complete (+50 XP) |
| `GET` | `/api/workout/history` | Recent completions |

### Challenges
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/challenges` | Today's challenges |
| `POST` | `/api/challenges/{id}/complete` | Complete a challenge |

### Gamification
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/gamification` | XP, level, streak, badges |

### Leaderboard
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/leaderboard?filter=global\|college\|team\|weekly` | Rankings |

### Progress
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/progress` | Weekly activity, XP growth, completion rate |

### AI Assistant
| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `POST` | `/api/assistant` | `{question}` | Get coaching reply |

### AI Posture Coach
| Method | Endpoint | Body | Description |
| --- | --- | --- | --- |
| `POST` | `/api/posture/complete` | `{exercise, total_reps, correct_reps, incorrect_reps, avg_posture_score, duration_sec, xp_earned}` | Save a posture session, award XP, unlock badges |
| `GET` | `/api/posture/history` | — | Recent posture sessions |

---

## 🗄 Database Tables

`users`, `userprofiles`, `fitnessassessments`, `workouts`, `workoutcompletions`, `dailychallenges`, `challengecompletions`, `userxp`, `badges`, `userbadges`, `achievements`, `posturesessions` — with proper foreign-key relationships.

To use **PostgreSQL** in production, set the environment variable:

```bash
export DATABASE_URL=postgresql://user:pass@localhost:5432/fitquest
```

---

## ✅ Verification

- Frontend builds with `npm run build` (verified).
- All backend APIs were smoke-tested with a live Flask server (verified).
- Database initializes and seeds automatically on first run (verified).
- The Vite dev proxy correctly forwards `/api` requests (verified).

---

Built as a hackathon-ready MVP. The AI engine is deliberately structured so a machine-learning model or an LLM API can be slotted into `backend/ai_engine/` later without refactoring the routes.
