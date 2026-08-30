/**
 * API client for the Bharat Fitness backend.
 *
 * Uses fetch with the user's auth token stored in localStorage. All requests
 * go to relative /api paths which are proxied to the Flask backend during
 * development (see vite.config.js) or served statically in production.
 */

const TOKEN_KEY = 'fitquest_token'
const USER_KEY = 'fitquest_user'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY))
  } catch {
    return null
  }
}

export function setAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(path, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  let json = null
  try {
    json = await res.json()
  } catch {
    /* non-JSON response */
  }

  if (!res.ok) {
    const message = json?.error || `Request failed with status ${res.status}`
    if (res.status === 401) clearAuth()
    throw new Error(message)
  }
  return json?.data
}

export const api = {
  // Auth
  register: (body) => request('/api/register', { method: 'POST', body }),
  login: (body) => request('/api/login', { method: 'POST', body }),

  // Profile
  getProfile: () => request('/api/profile'),
  createProfile: (body) => request('/api/profile', { method: 'POST', body }),
  updateProfile: (body) => request('/api/profile', { method: 'PUT', body }),

  // Assessment
  getAssessment: () => request('/api/assessment'),
  submitAssessment: (body) => request('/api/assessment', { method: 'POST', body }),

  // Workout
  getTodayWorkout: () => request('/api/workout/today'),
  completeWorkout: (body) => request('/api/workout/complete', { method: 'POST', body }),
  getWorkoutHistory: () => request('/api/workout/history'),

  // Challenges
  getChallenges: () => request('/api/challenges'),
  completeChallenge: (id) => request(`/api/challenges/${id}/complete`, { method: 'POST' }),

  // Gamification
  getGamification: () => request('/api/gamification'),

  // Leaderboard
  getLeaderboard: (filter) => request(`/api/leaderboard?filter=${filter || 'global'}`),

  // Progress
  getProgress: () => request('/api/progress'),

  // Assistant
  askAssistant: (question) => request('/api/assistant', { method: 'POST', body: { question } }),

  // AI Posture Coach
  savePostureSession: (body) => request('/api/posture/complete', { method: 'POST', body }),
  getPostureHistory: () => request('/api/posture/history'),
}
