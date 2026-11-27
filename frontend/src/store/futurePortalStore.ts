import { create } from 'zustand'

export type PortalType =
  | 'employee'
  | 'admin'
  | 'partner'
  | 'analytics'
  | 'roadmap'
  | 'vision'
  | 'support'
  | 'legal'
  | 'about'

export type PortalStage = 'idle' | 'brand_transition' | 'under_development'

interface FuturePortalState {
  isOpen: boolean
  stage: PortalStage
  portalType: PortalType | null
  openPortal: (type: PortalType) => void
  proceedToUnderDevelopment: () => void
  closePortal: () => void
}

export const useFuturePortalStore = create<FuturePortalState>((set) => ({
  isOpen: false,
  stage: 'idle',
  portalType: null,

  openPortal: (type: PortalType) => {
    set({
      isOpen: true,
      stage: 'brand_transition',
      portalType: type,
    })
  },

  proceedToUnderDevelopment: () => {
    set((state) => {
      if (!state.isOpen) return state
      return { stage: 'under_development' }
    })
  },

  closePortal: () => {
    set({
      isOpen: false,
      stage: 'idle',
      portalType: null,
    })
  },
}))
