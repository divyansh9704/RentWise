import { create } from 'zustand'

export interface PendingAction {
  type: 'SAVE_LISTING' | 'REQUEST_VISIT' | 'SAVE_PREFERENCES' | 'CUSTOM_ACTION'
  listingId?: number
  listingTitle?: string
  payload?: any
  onSuccess?: () => void
}

interface AuthGateState {
  isOpen: boolean
  reason: string
  pendingAction: PendingAction | null
  openAuthGate: (action?: PendingAction, reason?: string) => void
  closeAuthGate: () => void
  clearPendingAction: () => void
}

export const useAuthGateStore = create<AuthGateState>((set) => ({
  isOpen: false,
  reason: 'Create an account or log in to personalize your recommendations, save properties, and continue where you left off.',
  pendingAction: null,

  openAuthGate: (action, reason) =>
    set({
      isOpen: true,
      pendingAction: action || null,
      reason:
        reason ||
        'Create an account or log in to personalize your recommendations, save properties, and continue where you left off.',
    }),

  closeAuthGate: () => set({ isOpen: false }),

  clearPendingAction: () => set({ pendingAction: null }),
}))
