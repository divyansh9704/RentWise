import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemeMode = 'light' | 'dark'

interface ThemeState {
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void
  resolvedTheme: 'light' | 'dark'
}

function applyThemeToDom(theme: ThemeMode) {
  if (typeof document === 'undefined') return
  const root = document.documentElement

  if (theme === 'dark') {
    root.classList.add('dark')
  } else {
    root.classList.remove('dark')
  }
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'light',
      resolvedTheme: 'light',
      setTheme: (theme: ThemeMode) => {
        applyThemeToDom(theme)
        set({ theme, resolvedTheme: theme })
      },
    }),
    {
      name: 'rentwise_theme_store',
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Normalize any legacy 'system' value to 'light'
          if ((state.theme as string) === 'system') {
            state.theme = 'light'
          }
          applyThemeToDom(state.theme)
          state.resolvedTheme = state.theme
        }
      },
    }
  )
)
