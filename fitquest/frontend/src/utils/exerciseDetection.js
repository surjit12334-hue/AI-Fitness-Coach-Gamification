/**
 * exerciseDetection.js
 *
 * State-machine based exercise detectors. Each detector consumes a compact
 * `metrics` object (angles/positions computed from pose landmarks) and returns
 * the current posture analysis plus whether a repetition was completed.
 *
 * Detectors are stateful (they remember their movement phase) but that state
 * lives in the detector instance, NOT in React — so the detection loop can run
 * every frame without causing re-renders.
 */

import { calculateAngle, point, POSE } from './calculateAngle.js'
import { scoreSquat, scorePushUp, scoreJumpingJack } from './postureAnalysis.js'

// ---------------------------------------------------------------------------
// Shared metrics builders: convert raw landmarks -> compact metrics per exercise
// ---------------------------------------------------------------------------

/**
 * Build squat metrics from landmarks (side view recommended).
 * Uses whichever side has clearer pose.
 */
export function buildSquatMetrics(lm) {
  const hip = point(lm, POSE.LEFT_HIP) || point(lm, POSE.RIGHT_HIP)
  const knee = point(lm, POSE.LEFT_KNEE) || point(lm, POSE.RIGHT_KNEE)
  const ankle = point(lm, POSE.LEFT_ANKLE) || point(lm, POSE.RIGHT_ANKLE)
  const shoulder = point(lm, POSE.LEFT_SHOULDER) || point(lm, POSE.RIGHT_SHOULDER)
  const hip2 = point(lm, POSE.RIGHT_HIP) || point(lm, POSE.LEFT_HIP)
  const knee2 = point(lm, POSE.RIGHT_KNEE) || point(lm, POSE.LEFT_KNEE)
  const ankle2 = point(lm, POSE.RIGHT_ANKLE) || point(lm, POSE.LEFT_ANKLE)
  const shoulder2 = point(lm, POSE.RIGHT_SHOULDER) || point(lm, POSE.LEFT_SHOULDER)

  if (!hip || !knee || !ankle || !shoulder) return null

  // Knee angle (side) and hip angle for depth.
  const kneeAngle = calculateAngle(hip, knee, ankle)
  const hipAngle = calculateAngle(shoulder, hip, knee)

  // Squat depth: how far the hip drops toward/below the knee level.
  // hipDepth = normalised 0..1 where 1 = hips at/below knee height.
  const hipToKnee = Math.abs(knee.y - hip.y)
  const hipToAnkle = Math.abs(ankle.y - hip.y)
  const depthRaw = hipToAnkle > 0 ? hipToKnee / hipToAnkle : 0
  const hipDepth = Math.max(0, Math.min(1, depthRaw))

  // Back tilt: angle of trunk from vertical (shoulder->hip line vs vertical).
  const trunk = Math.atan2(Math.abs(shoulder.x - hip.x), Math.abs(shoulder.y - hip.y))
    * (180 / Math.PI)

  // Knee alignment: horizontal offset of knee vs ankle (side-to-side drift).
  const kneeAlign = Math.abs(knee.x - ankle.x) * 10

  return { kneeAngle, hipAngle, hipDepth, backTilt: trunk, kneeAlignment: kneeAlign }
}

/**
 * Build push-up metrics (side view recommended).
 */
export function buildPushUpMetrics(lm) {
  const shoulder = point(lm, POSE.LEFT_SHOULDER) || point(lm, POSE.RIGHT_SHOULDER)
  const elbow = point(lm, POSE.LEFT_ELBOW) || point(lm, POSE.RIGHT_ELBOW)
  const wrist = point(lm, POSE.LEFT_WRIST) || point(lm, POSE.RIGHT_WRIST)
  const hip = point(lm, POSE.LEFT_HIP) || point(lm, POSE.RIGHT_HIP)
  const ankle = point(lm, POSE.LEFT_ANKLE) || point(lm, POSE.RIGHT_ANKLE)

  if (!shoulder || !elbow || !wrist || !hip) return null

  const elbowAngle = calculateAngle(shoulder, elbow, wrist)

  // Straightness: hips dropped below the shoulder-ankle line.
  // Reference line between shoulder and ankle; deviation of hip from it.
  const straightness = lineDeviation(shoulder, ankle, hip)

  // Hand offset: horizontal distance between wrist and shoulder projection.
  const handOffset = Math.abs(wrist.x - shoulder.x) * 10

  return { elbowAngle, straightness, handOffset }
}

/**
 * Build jumping-jack metrics (front view recommended).
 */
export function buildJumpingJackMetrics(lm) {
  const nose = point(lm, POSE.NOSE)
  const lSh = point(lm, POSE.LEFT_SHOULDER)
  const rSh = point(lm, POSE.RIGHT_SHOULDER)
  const lW = point(lm, POSE.LEFT_WRIST)
  const rW = point(lm, POSE.RIGHT_WRIST)
  const lH = point(lm, POSE.LEFT_HIP)
  const rH = point(lm, POSE.RIGHT_HIP)
  const lK = point(lm, POSE.LEFT_KNEE)
  const rK = point(lm, POSE.RIGHT_KNEE)

  if (!lSh || !rSh || !lW || !lH || !rH) return null

  // Arms up factor: average wrist height relative to shoulder height.
  const shY = (lSh.y + rSh.y) / 2
  const wristY = (lW.y + rW.y) / 2
  const armsUp = Math.max(0, Math.min(1, (shY - wristY) / 0.5 + 0.5))

  // Legs apart factor: hip-to-knee horizontal split compared to hip width.
  const hipWidth = Math.abs(lH.x - rH.x) || 0.2
  const kneeWidth = Math.abs(lK.x - rK.x)
  const legsApart = Math.max(0, Math.min(1, kneeWidth / Math.max(hipWidth, 0.2) / 2.5))

  // Synchronization: are arms up AND legs apart at once?
  const sync = Math.max(0, Math.min(1, armsUp * legsApart * 2))

  return { armsUp, legsApart, synchronized: sync }
}

function lineDeviation(a, b, p) {
  // Perpendicular pixel distance (scaled) from point p to line a->b.
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
  const cross = Math.abs((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x))
  return (cross / len) * 10
}

// ---------------------------------------------------------------------------
// Stateful detectors
// ---------------------------------------------------------------------------

class SquatDetector {
  constructor() {
    this.phase = 'standing' // standing | descending | low -> counts when rising from low
    this.wasLow = false
    // configurable thresholds
    this.threshold = {
      standAngle: 155, // knee angle above which = standing/locked out
      squatAngle: 95, // knee angle at/below which = deep enough to count
    }
  }

  update(metrics, cfg) {
    const c = { ...this.threshold, ...(cfg && cfg.squat) }
    const m = this.analysis = buildSquatMetrics(metrics)
    let rep = 0
    let correctRep = false

    if (m) {
      const knee = m.kneeAngle

      if (this.phase === 'standing') {
        if (knee < c.standAngle && knee < c.squatAngle + 30) {
          this.phase = 'descending'
          this.wasLow = false
        }
      } else if (this.phase === 'descending') {
        if (knee <= c.squatAngle) {
          this.phase = 'low'
          this.wasLow = true
        } else if (knee >= c.standAngle) {
          // went back up without reaching depth -> abandoned rep, reset
          this.phase = 'standing'
          this.wasLow = false
        }
      } else if (this.phase === 'low') {
        if (knee > c.squatAngle + 15) {
          // Rising: count a rep only if we truly reached depth.
          if (this.wasLow) {
            rep = 1
            correctRep = this.lastPostureScore >= 70
          }
          this.wasLow = false
          this.phase = knee >= c.standAngle ? 'standing' : 'descending'
        }
      }
    }

    return this.finalize(m, rep, correctRep)
  }

  finalize(m, rep, correctRep) {
    const analysis = m ? scoreSquat(m) : { score: 0, message: 'No pose detected — face the camera' }
    this.lastPostureScore = analysis.score
    return {
      rep,
      correctRep,
      score: analysis.score,
      message: analysis.message,
      phase: this.phase,
      metrics: m,
    }
  }
}

class PushUpDetector {
  constructor() {
    this.phase = 'up' // up | descending | low -> counts when rising from low
    this.wasDown = false
    this.threshold = { downAngle: 90, upAngle: 155 }
  }

  update(metrics, cfg) {
    const c = { ...this.threshold, ...(cfg && cfg.pushup) }
    const m = this.analysis = buildPushUpMetrics(metrics)
    let rep = 0
    let correctRep = false

    if (m) {
      const elbow = m.elbowAngle

      if (this.phase === 'up') {
        if (elbow < c.upAngle && elbow < c.downAngle + 30) {
          this.phase = 'descending'
          this.wasDown = false
        }
      } else if (this.phase === 'descending') {
        if (elbow <= c.downAngle) {
          this.phase = 'low'
          this.wasDown = true
        } else if (elbow >= c.upAngle) {
          this.phase = 'up'
          this.wasDown = false
        }
      } else if (this.phase === 'low') {
        if (elbow > c.downAngle + 15) {
          if (this.wasDown) {
            rep = 1
            correctRep = this.lastPostureScore >= 70
          }
          this.wasDown = false
          this.phase = elbow >= c.upAngle ? 'up' : 'descending'
        }
      }
    }

    const analysis = m ? scorePushUp(m) : { score: 0, message: 'No pose detected' }
    this.lastPostureScore = analysis.score
    return { rep, correctRep, score: analysis.score, message: analysis.message, phase: this.phase, metrics: m }
  }
}

class JumpingJackDetector {
  constructor() {
    this.phase = 'down' // down (arms down) | up (arms up) -> counts when returning down
    this.wasUp = false
    this.threshold = { upArms: 0.65, downArms: 0.4 }
  }

  update(metrics, cfg) {
    const c = { ...this.threshold, ...(cfg && cfg.jumpingjack) }
    const m = this.analysis = buildJumpingJackMetrics(metrics)
    let rep = 0
    let correctRep = false

    if (m) {
      const arms = m.armsUp
      if (this.phase === 'down' && arms >= c.upArms && m.legsApart >= 0.4) {
        this.phase = 'up'
        this.wasUp = true
      } else if (this.phase === 'up') {
        if (arms <= c.downArms && this.wasUp) {
          rep = 1
          this.wasUp = false
          this.phase = 'down'
          correctRep = this.lastPostureScore >= 70
        }
      }
    }

    const analysis = m ? scoreJumpingJack(m) : { score: 0, message: 'No pose detected' }
    this.lastPostureScore = analysis.score
    return { rep, correctRep, score: analysis.score, message: analysis.message, phase: this.phase, metrics: m }
  }
}

const detectorFactory = {
  squat: () => new SquatDetector(),
  pushup: () => new PushUpDetector(),
  jumpingjack: () => new JumpingJackDetector(),
}

export function createDetector(exerciseId) {
  const factory = detectorFactory[exerciseId]
  if (!factory) throw new Error('Unknown exercise: ' + exerciseId)
  return factory()
}
