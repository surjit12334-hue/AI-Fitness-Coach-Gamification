/**
 * useCamera — manages webcam access via navigator.mediaDevices.getUserMedia.
 *
 * Handles start / pause / resume / stop, device selection, permission errors,
 * and guarantees all camera tracks are stopped when the hook unmounts or the
 * page is left. Video is displayed live and never recorded or uploaded.
 */

import { useRef, useState, useEffect, useCallback } from 'react'

export function useCamera() {
  const videoRef = useRef(null)
  const streamRef = useRef(null)

  const [status, setStatus] = useState('idle') // idle | requesting | active | paused | denied | error
  const [error, setError] = useState('')
  const [devices, setDevices] = useState([])
  const [activeDevice, setActiveDevice] = useState('')

  // Enumerate available video input devices.
  const loadDevices = useCallback(async () => {
    try {
      const all = await navigator.mediaDevices.enumerateDevices()
      const cams = all.filter((d) => d.kind === 'videoinput')
      setDevices(cams)
      return cams
    } catch {
      return []
    }
  }, [])

  const attachStream = (stream) => {
    streamRef.current = stream
    if (videoRef.current) {
      videoRef.current.srcObject = stream
      videoRef.current.play().catch(() => {})
    }
  }

  const start = useCallback(
    async (deviceId) => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setStatus('error')
        setError('Camera access is not supported in this browser.')
        return
      }
      setStatus('requesting')
      setError('')
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: deviceId ? { deviceId: { exact: deviceId } } : { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        })
        attachStream(stream)
        setActiveDevice(deviceId || stream.getVideoTracks()[0]?.getSettings()?.deviceId || '')
        setStatus('active')
        loadDevices()
      } catch (err) {
        console.error('Camera error:', err)
        if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError')) {
          setStatus('denied')
          setError('Camera permission was denied. Please allow camera access in your browser and try again.')
        } else if (err && err.name === 'NotFoundError') {
          setStatus('error')
          setError('No camera was found on this device.')
        } else {
          setStatus('error')
          setError('Could not access the camera: ' + (err.message || err.name || 'unknown error'))
        }
      }
    },
    [loadDevices]
  )

  const stop = useCallback(() => {
    const stream = streamRef.current
    if (stream) {
      stream.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
    setStatus('idle')
    setError('')
  }, [])

  const pause = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.enabled && t.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
    setStatus('paused')
  }, [])

  const resume = useCallback(async () => {
    // Re-acquire the stream with the same device and start detecting again.
    await start(activeDevice || undefined)
  }, [activeDevice, start])

  // Full cleanup on unmount: stop tracks so the camera LED turns off.
  useEffect(() => {
    return () => {
      const stream = streamRef.current
      if (stream) stream.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
  }, [])

  return {
    videoRef,
    status,
    error,
    devices,
    activeDevice,
    start,
    stop,
    pause,
    resume,
    loadDevices,
  }
}
