/**
 * postureAnalysis.js
 *
 * Computes a real-time posture score (0-100) and provides feedback messages
 * for each exercise. The score blends several metrics requested in the spec:
 *   Knee Alignment, Squat Depth, Back Alignment, Movement Control.
 *
 * Designed to work with the metric objects produced by exerciseDetection.js.
 */

// Feedback smoothing: cache what we returned recently and only emit a new
// message after a cooldown, or when feedback becomes clearly worse/better.
let lastMessage = ''
let lastMessageTime = 0
const COOLDOWN_MS = 1200

/**
 * Return a single feedback message, respecting a cooldown to avoid flickering.
 * Priority: error/correction messages > positive messages; but don't spam.
 */
export function getFeedback(message, weight) {
  const now = Date.now()

  // If the message is "optimal" show neutral positives less often.
  // Corrections (negative) are shown with higher priority and shorter lag.
  const isNegative = /warn|too|lower|back|chest|knees|straight|hips|slightly|deeper|keep|avoid/i.test(message)

  if (message === lastMessage) {
    lastMessageTime = now
    return message
  }

  // A negative message overrides quickly; positive messages wait out cooldown.
  if (isNegative && message !== lastMessage) {
    lastMessage = message
    lastMessageTime = now
    return message
  }

  if (now - lastMessageTime > COOLDOWN_MS) {
    lastMessage = message
    lastMessageTime = now
    return message
  }

  return lastMessage // stale message until cooldown expires
}

export function resetFeedback() {
  lastMessage = ''
  lastMessageTime = 0
}

/**
 * Score a squat based on current body metrics.
 * @param {object} m metrics: kneeAngle (deg), hipDepth (0..1), backTilt (deg deviation),
 *                    kneeAlignment (deg deviation)
 */
export function scoreSquat(m) {
  if (!m || m.kneeAngle == null) return { score: 0, message: 'Align your body with the camera' }

  let score = 0
  const messages = []

  // 1) Knee Alignment (25 pts) — deviation of knee from straight (0=perfect).
  const kneeDev = m.kneeAlignment != null ? Math.min(Math.abs(m.kneeAlignment), 30) : 30
  if (kneeDev < 5) { score += 25; messages.push({ t: '✓ Knees well aligned', w: 25 }) }
  else if (kneeDev < 12) { score += 18; messages.push({ t: '⚠ Keep knees aligned with your feet', w: 18 }) }
  else if (kneeDev < 20) { score += 10; messages.push({ t: '⚠ Try not to let your knees collapse inward', w: 10 }) }
  else { score += 4; messages.push({ t: '⚠ Knees collapsing — push apart', w: 4 }) }

  // 2) Squat Depth (25 pts) — hipDepth 0=standing, 1=full parallel/below.
  const depth = m.hipDepth != null ? m.hipDepth : 0
  if (depth >= 0.85) { score += 25; messages.push({ t: '✓ Excellent squat depth!', w: 25 }) }
  else if (depth >= 0.6) { score += 20; messages.push({ t: '✓ Good depth!', w: 20 }) }
  else if (depth >= 0.4) { score += 12; messages.push({ t: '⚠ Go slightly lower', w: 12 }) }
  else { score += 5; messages.push({ t: '⚠ Bend your knees to squat deeper', w: 5 }) }

  // 3) Back Alignment (25 pts) — deviation of trunk from vertical.
  const back = m.backTilt != null ? Math.abs(m.backTilt) : 30
  if (back < 10) { score += 25; messages.push({ t: '✓ Neutral back — great!', w: 25 }) }
  else if (back < 20) { score += 17; messages.push({ t: '⚠ Keep your chest up', w: 17 }) }
  else { score += 8; messages.push({ t: '⚠ Try to maintain a neutral back', w: 8 }) }

  // 4) Movement Control (25 pts) — stable transitions, based on control factor.
  const control = m.control != null ? m.control : 0.5
  score += Math.round(control * 25)

  const msg = weightMessage(messages)

  return { score: Math.max(0, Math.min(100, score)), message: msg }
}

/**
 * Score a push-up based on body straightness, elbow depth and control.
 */
export function scorePushUp(m) {
  if (!m || m.elbowAngle == null) return { score: 0, message: 'Align side-on to the camera' }

  let score = 0
  const messages = []

  // 1) Elbow / depth (25) — push up counts when elbows bend deeply.
  const elbow = m.elbowAngle
  if (elbow < 70) { score += 25; messages.push({ t: '✓ Great depth', w: 25 }) }
  else if (elbow < 90) { score += 20; messages.push({ t: '✓ Lower a little more', w: 20 }) }
  else if (elbow < 110) { score += 12; messages.push({ t: '⚠ Lower your body slightly', w: 12 }) }
  else { score += 5; messages.push({ t: '⚠ Bend elbows to go deeper', w: 5 }) }

  // 2) Body straightness (25) — hips vs shoulder line.
  const straight = m.straightness != null ? Math.abs(m.straightness) : 20 // hip dip deviation
  if (straight < 8) { score += 25; messages.push({ t: '✓ Body straight — perfect line', w: 25 }) }
  else if (straight < 18) { score += 16; messages.push({ t: '⚠ Keep your body straight', w: 16 }) }
  else { score += 7; messages.push({ t: '⚠ Avoid dropping your hips', w: 7 }) }

  // 3) Shoulder / hand position (25) — hands under or slightly ahead of shoulders.
  const handPos = m.handOffset != null ? Math.abs(m.handOffset) : 20
  if (handPos < 10) { score += 25; messages.push({ t: '✓ Hands under shoulders', w: 25 }) }
  else if (handPos < 20) { score += 16; messages.push({ t: '⚠ Place hands under shoulders', w: 16 }) }
  else { score += 8; messages.push({ t: '⚠ Adjust hand position', w: 8 }) }

  // 4) Movement control (25).
  const control = m.control != null ? m.control : 0.5
  score += Math.round(control * 25)

  return { score: Math.max(0, Math.min(100, score)), message: weightMessage(messages) }
}

/**
 * Score a jumping jack: arms fully up, legs apart, and symmetric movement.
 */
export function scoreJumpingJack(m) {
  if (!m || m.armsUp == null) return { score: 0, message: 'Face the camera for jumping jacks' }

  let score = 0
  const messages = []

  // 1) Arms (25) — arms overhead when up.
  const armsUp = m.armsUp // 0..1
  if (armsUp >= 0.85) { score += 25; messages.push({ t: '✓ Arms all the way up', w: 25 }) }
  else if (armsUp >= 0.7) { score += 18; messages.push({ t: '⚠ Raise arms overhead', w: 18 }) }
  else { score += 8; messages.push({ t: '⚠ Reach your arms higher', w: 8 }) }

  // 2) Legs apart (25).
  const legs = m.legsApart // 0..1
  if (legs >= 0.8) { score += 25; messages.push({ t: '✓ Legs wide apart', w: 25 }) }
  else if (legs >= 0.5) { score += 16; messages.push({ t: '⚠ Spread legs further', w: 16 }) }
  else { score += 8; messages.push({ t: '⚠ Jump legs wider apart', w: 8 }) }

  // 3) Coordination (25) — arms up AND legs apart simultaneously.
  const sync = m.synchronized != null ? m.synchronized : 0
  if (sync >= 0.8) { score += 25; messages.push({ t: '✓ Smooth coordinated jump', w: 25 }) }
  else if (sync >= 0.5) { score += 14; messages.push({ t: '⚠ Sync arms with legs', w: 14 }) }
  else { score += 6; messages.push({ t: '⚠ Move arms and legs together', w: 6 }) }

  // 4) Movement control (25).
  const control = m.control != null ? m.control : 0.5
  score += Math.round(control * 25)

  return { score: Math.max(0, Math.min(100, score)), message: weightMessage(messages) }
}

/**
 * Pick the highest-weighted feedback message.
 */
function weightMessage(messages) {
  if (!messages.length) return 'Keep going!'
  messages.sort((a, b) => b.w - a.w)
  return messages[0].t
}

/**
 * Categorise a posture score.
 */
export function scoreCategory(score) {
  if (score >= 90) return { label: 'Excellent Posture 🟢', color: '#00b894' }
  if (score >= 70) return { label: 'Good Posture 🔵', color: '#2743a6' }
  if (score >= 50) return { label: 'Needs Improvement 🟡', color: '#fdcb6e' }
  return { label: 'Incorrect Posture 🔴', color: '#e17055' }
}

export const EXERCISE_DEFS = {
  squat: {
    id: 'squat',
    name: 'Squats',
    icon: '🏋️',
    target: 20,
    xp: 50,
    hint: 'Stand side-on to the camera. Squat until thighs are parallel to the ground.',
  },
  pushup: {
    id: 'pushup',
    name: 'Push-Ups',
    icon: '💪',
    target: 15,
    xp: 50,
    hint: 'Position side-on. Lower your chest toward the floor keeping your body straight.',
  },
  jumpingjack: {
    id: 'jumpingjack',
    name: 'Jumping Jacks',
    icon: '🤸',
    target: 20,
    xp: 50,
    hint: 'Face the camera. Jump legs apart and raise arms overhead, then return together.',
  },
}
