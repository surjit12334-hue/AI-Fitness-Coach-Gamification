/**
 * calculateAngle(pointA, pointB, pointC)
 *
 * Calculates the interior angle (in degrees) at point B formed by the three
 * 2D points A-B-C. Reusable for knee, hip, elbow and shoulder angle analysis.
 *
 * @param {{x:number,y:number}} a First point
 * @param {{x:number,y:number}} b Vertex point (where the angle is measured)
 * @param {{x:number,y:number}} c Third point
 * @returns {number} Angle in degrees (0-180)
 */
export function calculateAngle(a, b, c) {
  if (!a || !b || !c) return null
  const ba = Math.hypot(b.x - a.x, b.y - a.y)
  const bc = Math.hypot(b.x - c.x, b.y - c.y)
  if (ba === 0 || bc === 0) return null
  const dot = (a.x - b.x) * (c.x - b.x) + (a.y - b.y) * (c.y - b.y)
  const angle = (Math.acos(dot / (ba * bc)) * 180) / Math.PI
  return angle
}

/**
 * Convenience helpers that resolve landmark indices into 2D points.
 * Expects a landmarks array where each item has .x and .y properties
 * (MediaPipe normalised landmarks).
 */
export function point(lm, i) {
  const p = lm[i]
  return p ? { x: p.x, y: p.y } : null
}

export const POSE = {
  NOSE: 0,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_ELBOW: 13,
  RIGHT_ELBOW: 14,
  LEFT_WRIST: 15,
  RIGHT_WRIST: 16,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
}
