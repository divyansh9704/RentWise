import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface AuthUser {
  id?: number
  email: string
  name: string
  roles?: string[]
}

export function isJwtExpired(token: string | null): boolean {
  if (!token) return true
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return true
    // base64url decode payload
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    const payload = JSON.parse(jsonPayload)
    if (!payload.exp) return false
    return Date.now() >= payload.exp * 1000
  } catch {
    return true
  }
}

interface AuthState {
  user: AuthUser | null
  token: string | null
  login: (token: string, user: AuthUser) => void
  logout: () => void
  isAuthenticated: () => boolean
  hasRole: (role: string) => boolean
  isAdmin: () => boolean
  isPartner: () => boolean
  isEmployee: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      login: (token, user) => {
        try {
          localStorage.setItem('hb_token', token)
        } catch {
          // Ignore localStorage errors
        }
        set({ token, user })
      },
      logout: () => {
        try {
          localStorage.removeItem('hb_token')
        } catch {
          // Ignore localStorage errors
        }
        set({ token: null, user: null })
      },
      isAuthenticated: () => {
        const token = get().token || (typeof localStorage !== 'undefined' ? localStorage.getItem('hb_token') : null)
        if (!token) return false
        if (isJwtExpired(token)) {
          // Defer state mutation so it never runs during a React render pass
          queueMicrotask(() => get().logout())
          return false
        }
        return true
      },
      hasRole: (role) => {
        const user = get().user
        if (!user || !user.roles) return false
        return user.roles.includes(role)
      },
      isAdmin: () => {
        const user = get().user
        if (!user || !user.roles) return false
        return user.roles.includes('ROLE_ADMIN') || user.roles.includes('ROLE_SUPER_ADMIN')
      },
      isPartner: () => {
        const user = get().user
        if (!user || !user.roles) return false
        return user.roles.includes('ROLE_PROPERTY_PARTNER')
      },
      isEmployee: () => {
        const user = get().user
        if (!user || !user.roles) return false
        return user.roles.some((r) =>
          r.startsWith('ROLE_SUPPORT') || r.startsWith('ROLE_PROPERTY_VERIFIER') || r.startsWith('ROLE_OPERATIONS')
        )
      },
    }),
    {
      name: 'hb_auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
      onRehydrateStorage: () => (state) => {
        if (state?.token && isJwtExpired(state.token)) {
          state.logout()
        } else if (state?.token) {
          try {
            localStorage.setItem('hb_token', state.token)
          } catch {
            // Ignore
          }
        }
      },
    },
  ),
)
