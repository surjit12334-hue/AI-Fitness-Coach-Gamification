/**
 * Reusable toast notification with a tiny hook API.
 */

import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react'

const ToastContext = createContext(() => {})

export function ToastProvider({ children }) {
  const [msg, setMsg] = useState(null)
  const timer = useRef(null)

  const show = useCallback((message) => {
    setMsg(message)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMsg(null), 3500)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className={`toast ${msg ? 'show' : ''}`}>{msg}</div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
