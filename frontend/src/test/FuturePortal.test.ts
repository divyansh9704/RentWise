import { describe, it, expect, beforeEach } from 'vitest'
import { useFuturePortalStore } from '../store/futurePortalStore'

describe('FuturePortalStore', () => {
  beforeEach(() => {
    useFuturePortalStore.getState().closePortal()
  })

  it('starts in idle state', () => {
    const state = useFuturePortalStore.getState()
    expect(state.isOpen).toBe(false)
    expect(state.stage).toBe('idle')
    expect(state.portalType).toBeNull()
  })

  it('transitions to brand_transition when opening employee portal', () => {
    useFuturePortalStore.getState().openPortal('employee')
    const state = useFuturePortalStore.getState()
    expect(state.isOpen).toBe(true)
    expect(state.stage).toBe('brand_transition')
    expect(state.portalType).toBe('employee')
  })

  it('progresses from brand_transition to under_development', () => {
    useFuturePortalStore.getState().openPortal('admin')
    expect(useFuturePortalStore.getState().stage).toBe('brand_transition')

    useFuturePortalStore.getState().proceedToUnderDevelopment()
    const state = useFuturePortalStore.getState()
    expect(state.isOpen).toBe(true)
    expect(state.stage).toBe('under_development')
    expect(state.portalType).toBe('admin')
  })

  it('resets to idle when closed', () => {
    useFuturePortalStore.getState().openPortal('partner')
    useFuturePortalStore.getState().proceedToUnderDevelopment()
    useFuturePortalStore.getState().closePortal()

    const state = useFuturePortalStore.getState()
    expect(state.isOpen).toBe(false)
    expect(state.stage).toBe('idle')
    expect(state.portalType).toBeNull()
  })
})
