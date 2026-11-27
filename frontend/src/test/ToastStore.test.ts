import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useToastStore, toast } from '../store/toastStore'

describe('ToastStore', () => {
  beforeEach(() => {
    useToastStore.setState({ toasts: [] })
    vi.useFakeTimers()
  })

  it('adds success toast correctly', () => {
    toast.success('Property saved to shortlist')
    const toasts = useToastStore.getState().toasts
    expect(toasts.length).toBe(1)
    expect(toasts[0].message).toBe('Property saved to shortlist')
    expect(toasts[0].type).toBe('success')
  })

  it('adds error toast correctly', () => {
    toast.error('Network failure')
    const toasts = useToastStore.getState().toasts
    expect(toasts.length).toBe(1)
    expect(toasts[0].message).toBe('Network failure')
    expect(toasts[0].type).toBe('error')
  })

  it('removes toast by id', () => {
    toast.info('Test info')
    const id = useToastStore.getState().toasts[0].id
    useToastStore.getState().remove(id)
    expect(useToastStore.getState().toasts.length).toBe(0)
  })

  it('auto-dismisses toast after duration', () => {
    toast.success('Expiring toast', 2000)
    expect(useToastStore.getState().toasts.length).toBe(1)

    vi.advanceTimersByTime(2100)
    expect(useToastStore.getState().toasts.length).toBe(0)
  })
})
