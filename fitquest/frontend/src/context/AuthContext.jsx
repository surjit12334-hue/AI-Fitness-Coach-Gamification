/**
 * AuthProvider supplies the logged-in user and auth actions to the whole app.
 */

import { createContext, useContext, useState } from 'react'
import { api, setAuth, clearAuth, getUser, getToken } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getUser())

  async function login(identifier, password) {
    const data = await api.login({ username: identifier, password })
    setAuth(data.token, data.user)
    setUser(data.user)
    return data.user
  }

  async function register(payload) {
    const data = await api.register(payload)
    setAuth(data.token, data.user)
    setUser(data.user)
    return data.user
  }

  function logout() {
    clearAuth()
    setUser(null)
  }

  const value = {
    user,
    isAuthenticated: Boolean(user),
    hasToken: Boolean(getToken()),
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
