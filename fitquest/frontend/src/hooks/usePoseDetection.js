/**
 * usePoseDetection — loads the MediaPipe Pose Landmarker once and exposes a
 * per-frame `detect(video)` function that returns normalised landmarks.
 *
 * The model and wasm runtime are served from the app's /public folder so the
 * feature works fully offline (no CDN dependency) and video never leaves the
 * browser — all processing happens locally.
 */

import { useRef, useState, useEffect } from 'react'

// Static import from the bundled package (no dynamic import needed).
import { PoseLandmarker, FilesetResolver } from '@mediapipe/tasks-vision'

const WASM_PATH = '/wasm'
const MODEL_PATH = '/models/pose_landmarker_lite.task'

export function usePoseDetection() {
  const poseRef = useRef(null)
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        const vision = await FilesetResolver.forVisionTasks(WASM_PATH)

        if (cancelled) {
          vision.close && vision.close()
          return
        }

        const model = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: MODEL_PATH,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5,
        })

        if (cancelled) {
          model.close()
          return
        }

        poseRef.current = model
        setStatus('ready')
      } catch (err) {
        console.error('Pose detection init error:', err)
        if (!cancelled) {
          setStatus('error')
          setError(
            'Could not load the pose detection model. Please check your connection and refresh.'
          )
        }
      }
    }

    init()

    return () => {
      cancelled = true
      // Dispose MediaPipe resources to free the WASM runtime.
      if (poseRef.current) {
        try {
          poseRef.current.close()
        } catch (e) {
          /* ignore */
        }
        poseRef.current = null
      }
    }
  }, [])

  /**
   * Run pose detection on a video element.
   * @returns {{landmarks:Array|null, landmarks3D:Array|null, detectionTimeMs:number, timestamp:number, regionOfInterest:null} | null}
   */
  function detect(video) {
    const model = poseRef.current
    if (!model || !video || video.readyState < 2) return null
    try {
      const now = performance.now()
      return model.detectForVideo(video, now)
    } catch (err) {
      // transient detection errors are safe to ignore
      return null
    }
  }

  return { detect, status, error, isReady: status === 'ready' }
}
