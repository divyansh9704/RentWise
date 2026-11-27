import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Listing } from '../types'

interface ComparisonState {
  selectedListings: Listing[]
  addToListings: (listing: Listing) => boolean
  removeFromListings: (listingId: number) => void
  clearComparison: () => void
  isInComparison: (listingId: number) => boolean
  isDrawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
}

export const useComparisonStore = create<ComparisonState>()(
  persist(
    (set, get) => ({
      selectedListings: [],
      isDrawerOpen: false,
      addToListings: (listing: Listing) => {
        const current = get().selectedListings
        if (current.some(item => item.id === listing.id)) {
          return false
        }
        if (current.length >= 4) {
          return false // Max 4 properties
        }
        set({ selectedListings: [...current, listing], isDrawerOpen: true })
        return true
      },
      removeFromListings: (listingId: number) => {
        set({
          selectedListings: get().selectedListings.filter(item => item.id !== listingId),
        })
      },
      clearComparison: () => set({ selectedListings: [], isDrawerOpen: false }),
      isInComparison: (listingId: number) => {
        return get().selectedListings.some(item => item.id === listingId)
      },
      setDrawerOpen: (open: boolean) => set({ isDrawerOpen: open }),
    }),
    {
      name: 'rentwise_comparison_store',
    }
  )
)
