/**
 * AI Posture Coach page.
 *
 * Real-time pose detection via MediaPipe. Users pick an exercise, start their
 * camera, and perform repetitions while the app:
 *   - detects body landmarks + draws a skeleton
 *   - counts reps via a state machine
 *   - computes a live posture score and coaching feedback
 * At the end, results are saved to the backend and XP/badges are awarded.
 */

import { useEffect, useRef, useState, useCallback } from 'react'
import { api } from '../services/api'
import { usePoseDetection } from '../hooks/usePoseDetection'
import { useCamera } from '../hooks/useCamera'
import { createDetector, buildSquatMetrics, buildPushUpMetrics, buildJumpingJackMetrics } from '../utils/exerciseDetection'
import { EXERCISE_DEFS, getFeedback, resetFeedback } from '../utils/postureAnalysis'
import { useToast } from '../components/Toast'
import Loading from '../components/Loading'

import CameraFeed from '../components/PostureCoach/CameraFeed'
import ExerciseSelector from '../components/PostureCoach/ExerciseSelector'
import RepCounter from '../components/PostureCoach/RepCounter'
import PostureScore from '../components/PostureCoach/PostureScore'
import FeedbackPanel from '../components/PostureCoach/FeedbackPanel'
import SessionResults from '../components/PostureCoach/SessionResults'
import ExerciseIllustration from '../components/ExerciseIllustration'

const METRIC_BUILDERS = {
  squat: (lm) => buildSquatMetrics(lm),
  pushup: (lm) => buildPushUpMetrics(lm),
  jumpingjack: (lm) => buildJumpingJackMetrics(lm),
}

function getMetricsBuilder(id) {
  return METRIC_BUILDERS[id] || null
}

const SESSION_XP = 50
const PERFECT_SCORE = 90

export default function PostureCoach() {
  const toast = useToast()
  const detection = usePoseDetection()
  const camera = useCamera()

  const [exerciseId, setExerciseId] = useState('squat')
  const [view, setView] = useState('live') // 'live' | 'done'
  const [pose, setPose] = useState('down') // pose preview toggle

  // Display state (synced at low frequency from refs).
  const [current, setCurrent] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [incorrect, setIncorrect] = useState(0)
  const [liveScore, setLiveScore] = useState(0)
  const [message, setMessage] = useState('')
  const [elapsed, setElapsed] = useState(0)
  const [saving, setSaving] = useState(false)
  const [results, setResults] = useState(null)

  // Mutable refs driving per-frame logic without re-renders.
  const [detector, setDetector] = useState(null)
  const stats = useRef({ total: 0, correct: 0, scoreSum: 0, scoreCount: 0 })
  const timerRef = useRef(null)
  const sessionStartRef = useRef(null)
  const disableDetectionRef = useRef(false)

  const exercise = EXERCISE_DEFS[exerciseId]

  // Reset everything when the exercise changes.
  const resetSession = useCallback(() => {
    stats.current = { total: 0, correct: 0, scoreSum: 0, scoreCount: 0 }
    setCurrent(0)
    setCorrect(0)
    setIncorrect(0)
    setLiveScore(0)
    setMessage('')
    resetFeedback()
  }, [])

  function switchExercise(id) {
    if (!camera || camera.status === 'requesting') return
    camera.stop()
    setExerciseId(id)
    resetSession()
  }

  // Build a fresh detector when the exercise changes.
  useEffect(() => {
    setDetector(createDetector(exerciseId))
    resetSession()
  }, [exerciseId, resetSession])

  // Timer while the camera is active and session in progress.
  useEffect(() => {
    if (camera.status === 'active' && view === 'live' && !disableDetectionRef.current) {
      if (!sessionStartRef.current) sessionStartRef.current = Date.now()
      timerRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - sessionStartRef.current) / 1000))
      }, 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [camera.status, view])

  // On rep detected: update mutable stats + display state.
  const handleRep = useCallback(
    (out) => {
      if (disableDetectionRef.current) return
      const exerciseNow = exerciseId
      const target = EXERCISE_DEFS[exerciseNow].target

      stats.current.total += 1
      if (out.correctRep) stats.current.correct += 1
      setCurrent(stats.current.total)
      setCorrect(stats.current.correct)
      setIncorrect(stats.current.total - stats.current.correct)
      setMessage(getFeedback(out.message))

      if (stats.current.total >= target) {
        finishSession()
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [exerciseId]
  )

  // On posture sample: accumulate running average + update display.
  const handleScoreSample = useCallback((score) => {
    if (disableDetectionRef.current) return
    stats.current.scoreSum += score ?? 0
    stats.current.scoreCount += 1
    setLiveScore(Math.round(stats.current.scoreSum / stats.current.scoreCount))
  }, [])

  function finishSession() {
    disableDetectionRef.current = true
    clearInterval(timerRef.current)
    camera.stop()

    const avgScore = stats.current.scoreCount
      ? Math.round(stats.current.scoreSum / stats.current.scoreCount)
      : 0

    const bonus = avgScore >= PERFECT_SCORE
    const totalXp = SESSION_XP + (bonus ? 25 : 0)

    setResults({
      exercise: EXERCISE_DEFS[exerciseId],
      totalReps: stats.current.total,
      correctReps: stats.current.correct,
      incorrectReps: stats.current.total - stats.current.correct,
      avgScore,
      durationSec: Math.max(1, Math.round((Date.now() - (sessionStartRef.current || Date.now())) / 1000)),
      xpEarned: totalXp,
      status: 'unsaved',
      _hasBonus: bonus,
    })
    setView('done')
  }

  async function saveResults() {
    if (!results) return
    setSaving(true)
    try {
      const res = await api.savePostureSession({
        exercise: results.exercise.id,
        exercise_name: results.exercise.name,
        total_reps: results.totalReps,
        correct_reps: results.correctReps,
        incorrect_reps: results.incorrectReps,
        avg_posture_score: results.avgScore,
        duration_sec: results.durationSec,
        xp_earned: results.xpEarned,
      })
      setResults((r) => ({
        ...r,
        status: 'saved',
        bonus: r._hasBonus,
        badgeUnlocked: res?.badgeUnlocked || null,
      }))
      toast(`Saved! +${results.xpEarned} XP`)
    } catch (err) {
      toast(err.message || 'Could not save session')
    } finally {
      setSaving(false)
    }
  }

  function newSession() {
    sessionStartRef.current = null
    disableDetectionRef.current = false
    resetSession()
    setResults(null)
    setView('live')
    camera.start()
  }

  // Stop the camera if the user navigates away.
  useEffect(() => {
    return () => camera.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ----- Results view -----
  if (view === 'done' && results) {
    return (
      <SessionResults
        results={results}
        onSave={saveResults}
        saving={saving}
        onNewSession={newSession}
      />
    )
  }

  // ----- Loading model -----
  if (detection.status === 'loading') {
    return <Loading label="Loading AI posture model… (first load may take a moment)" />
  }
  if (detection.status === 'error') {
    return (
      <div className="page">
        <h1>AI Posture Coach</h1>
        <div className="alert alert-error">{detection.error}</div>
      </div>
    )
  }

  return (
    <div className="page">
      <h1>🤖 AI Posture Coach</h1>
      <p className="subtitle">Real-time pose detection and rep counting using your webcam</p>

      <ExerciseSelector value={exerciseId} onChange={switchExercise} disabled={camera.status === 'active' || camera.status === 'requesting'} />

      <div className="grid grid-2" style={{ gridTemplateColumns: '1.5fr 1fr' }}>
        {/* Left: camera + controls */}
        <div>
          <CameraFeed
            detection={detection}
            camera={camera}
            exerciseId={exerciseId}
            metricsBuilder={getMetricsBuilder(exerciseId)}
            detector={detector}
            onRep={handleRep}
            onScoreSample={handleScoreSample}
            disableDetection={disableDetectionRef.current && view !== 'live'}
          />

          <div className="camera-controls">
            {camera.status === 'idle' && (
              <button className="btn-primary" onClick={() => camera.start()}>
                ▶ Start Camera
              </button>
            )}
            {camera.status === 'requesting' && (
              <button className="btn-ghost" disabled>Requesting…</button>
            )}
            {camera.status === 'active' && (
              <>
                <button className="btn-ghost" onClick={() => { camera.pause(); sessionStartRef.current = null }}>
                  ⏸ Pause
                </button>
                <button className="btn-primary" onClick={() => camera.stop()}>
                  ⏹ Stop Camera
                </button>
              </>
            )}
            {camera.status === 'paused' && (
              <button className="btn-primary" onClick={() => camera.resume()}>
                ▶ Resume
              </button>
            )}
            {camera.status !== 'denied' && (
              <select
                value={camera.activeDevice}
                onChange={(e) => camera.start(e.target.value)}
                disabled={!camera.devices.length}
              >
                <option value="">Auto camera</option>
                {camera.devices.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || 'Camera'}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="privacy-note">
            <span>🔒</span>
            <span>
              Your camera data is processed locally for posture analysis. Video is not stored or uploaded.
            </span>
          </div>
        </div>

        {/* Right: live stats */}
        <div>
          {/* Exercise guide: shows the current pose plus an up/down diagram */}
          <div className="card" style={{ marginBottom: 16, textAlign: 'center' }}>
            <h3 style={{ justifyContent: 'center' }}>{exercise.name} — Pose Guide</h3>
            <div className="ex-guide">
              <ExerciseIllustration
                exercise={exercise.id}
                pose={pose}
                size={170}
                color="#ff7a1a"
                joint="#2743a6"
              />
            </div>
            <div className="pose-toggle">
              <button
                className={`pose-btn ${pose === 'up' ? 'active' : ''}`}
                onClick={() => setPose('up')}
              >
                ▲ Start position
              </button>
              <button
                className={`pose-btn ${pose === 'down' ? 'active' : ''}`}
                onClick={() => setPose('down')}
              >
                ▼ Lowest position
              </button>
            </div>
          </div>

          <div className="feedback-panel" style={{ borderColor: 'var(--green)' }}>
            <span style={{ fontSize: '1.3rem' }}>💡</span>
            <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>{exercise.hint}</span>
          </div>

          <div style={{ marginTop: 16 }}>
            <RepCounter
              exercise={exercise}
              current={current}
              target={exercise.target}
              correct={correct}
              incorrect={incorrect}
            />
          </div>

          <div style={{ marginTop: 16 }}>
            <PostureScore score={liveScore} />
          </div>

          <div style={{ marginTop: 16 }}>
            <div className="card" style={{ textAlign: 'center' }}>
              <div className="camera-timer">⏱ {String(Math.floor(elapsed / 60)).padStart(2, '0')}:{String(elapsed % 60).padStart(2, '0')}</div>
              <div style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>Session Time</div>
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <FeedbackPanel message={message} score={liveScore} />
          </div>
        </div>
      </div>

      <p className="pos">
        Getting a stable read? Ensure good lighting and stand with your full body in frame.
      </p>
    </div>
  )
}
