/**
 * CameraFeed — live camera preview + MediaPipe pose skeleton overlay.
 *
 * Runs a requestAnimationFrame detection loop that:
 *   - runs pose detection on the current video frame
 *   - draws the body skeleton on a canvas overlay
 *   - computes exercise metrics and updates the detector (rep counting)
 *   - throttles state updates to React to keep rendering smooth
 *
 * Camera tracks and animation frames are cleaned up on unmount / stop.
 */

import { useEffect, useRef, useState, useCallback } from 'react'

const SKELETON_LINES = [
  [11, 12], // shoulders
  [11, 13], [13, 15], // left arm
  [12, 14], [14, 16], // right arm
  [11, 23], [12, 24], // torso
  [23, 24], // hips
  [23, 25], [25, 27], // left leg
  [24, 26], [26, 28], // right leg
]

export default function CameraFeed({
  detection,
  camera,
  exerciseId,
  metricsBuilder,
  detector,
  onRep,
  onScoreSample,
  disableDetection = false,
}) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const statRef = useRef({ lastDraw: 0, lastSync: 0 })
  const [camReady, setCamReady] = useState(false)
  const canvasSizeRef = useRef({ w: 0, h: 0 })

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current
    const video = camera.videoRef.current
    if (!canvas || !video || !video.videoWidth) return
    const { w, h } = canvasSizeRef.current
    if (w !== video.videoWidth || h !== video.videoHeight) {
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      canvasSizeRef.current = { w: video.videoWidth, h: video.videoHeight }
    }
  }, [camera.videoRef])

  // Keep the canvas aligned to the video on resize of the container.
  useEffect(() => {
    function onResize() {
      syncCanvasSize()
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [syncCanvasSize])

  useEffect(() => {
    setCamReady(camera.status === 'active')
  }, [camera.status])

  // Main detection loop.
  useEffect(() => {
    if (!detection.isReady || camera.status !== 'active' || disableDetection) return

    const loop = (now) => {
      const video = camera.videoRef.current
      const canvas = canvasRef.current
      const result = detection.detect(video)

      if (canvas && result?.landmarks && result.landmarks.length) {
        syncCanvasSize()
        drawSkeleton(canvas, result.landmarks[0])

        // Build metrics + update detector once per animation frame is fine.
        if (typeof metricsBuilder === 'function' && detector) {
          const out = detector.update(result.landmarks[0])

          // Bubble rep events immediately (they are infrequent).
          if (out.rep) {
            onRep && onRep(out)
          }
          // Throttle the posture-score sample feeding to ~5 Hz.
          if (now - statRef.current.lastSync > 180) {
            statRef.current.lastSync = now
            onScoreSample && onScoreSample(out.score)
          }
        }
      }

      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(rafRef.current)
    }
  }, [detection.isReady, camera.status, disableDetection, metricsBuilder, detector, onRep, onScoreSample, camera.videoRef, syncCanvasSize])

  return (
    <div className="camera-shell">
      <div className="camera-frame">
        <video ref={camera.videoRef} className="camera-video" playsInline muted />
        <canvas ref={canvasRef} className="camera-canvas" />
        {camera.status === 'idle' && (
          <div className="camera-placeholder">
            <div style={{ fontSize: '3rem' }}>📷</div>
            <p>Your camera preview will appear here</p>
          </div>
        )}
        {camera.status === 'paused' && (
          <div className="camera-placeholder">
            <div style={{ fontSize: '3rem' }}>⏸️</div>
            <p>Detection paused</p>
          </div>
        )}
        {camera.status === 'requesting' && (
          <div className="camera-placeholder">
            <div className="spinner" />
            <p>Requesting camera…</p>
          </div>
        )}
        {camera.status === 'denied' && (
          <div className="camera-placeholder">
            <div style={{ fontSize: '3rem' }}>🚫</div>
            <p style={{ color: 'var(--red)', maxWidth: 320, textAlign: 'center' }}>
              Camera permission denied. Please allow camera access and try again.
            </p>
          </div>
        )}
        {camera.status === 'error' && (
          <div className="camera-placeholder">
            <div style={{ fontSize: '3rem' }}>⚠️</div>
            <p style={{ color: 'var(--red)', maxWidth: 320, textAlign: 'center' }}>{camera.error}</p>
          </div>
        )}
      </div>
    </div>
  )
}

/**
 * Draw the body skeleton + joints onto the canvas.
 * x is mirrored so it matches the mirrored selfie video.
 */
function drawSkeleton(canvas, landmarks) {
  const ctx = canvas.getContext('2d')
  const w = canvas.width
  const h = canvas.height
  ctx.clearRect(0, 0, w, h)

  // joints
  ctx.fillStyle = '#1faa4a'
  landmarks.forEach((p) => {
    ctx.beginPath()
    ctx.arc((1 - p.x) * w, p.y * h, 6, 0, Math.PI * 2)
    ctx.fill()
  })

  // skeleton lines
  ctx.strokeStyle = '#fdcb6e'
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  SKELETON_LINES.forEach(([a, b]) => {
    const pa = landmarks[a]
    const pb = landmarks[b]
    if (!pa || !pb) return
    ctx.beginPath()
    ctx.moveTo((1 - pa.x) * w, pa.y * h)
    ctx.lineTo((1 - pb.x) * w, pb.y * h)
    ctx.stroke()
  })
}
