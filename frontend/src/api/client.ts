import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/',
  headers: { 'Content-Type': 'application/json' },
})

client.interceptors.request.use((config) => {
  const token =
    useAuthStore.getState().token ||
    (typeof localStorage !== 'undefined' ? localStorage.getItem('hb_token') : null)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status
    if (status === 401) {
      // Clean up stale or expired credentials
      try {
        localStorage.removeItem('hb_token')
        useAuthStore.getState().logout()
      } catch {
        // Ignore
      }
    }
    return Promise.reject(err)
  },
)

export default client
