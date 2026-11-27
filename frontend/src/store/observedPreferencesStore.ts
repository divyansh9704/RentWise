import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Listing } from '../types'
import type { UserPriorityWeights } from '../utils/aiMatchEngine'

export interface PropertyInteraction {
  id: number
  price: number
  roomType?: string
  foodIncluded?: boolean
  hasAC?: boolean
  hasWiFi?: boolean
  safetyScore?: number
  timestamp: number
  type: 'view' | 'save' | 'compare'
}

interface ObservedPreferencesState {
  interactions: PropertyInteraction[]
  logInteraction: (listing: Listing, type: 'view' | 'save' | 'compare') => void
  clearInteractions: () => void
  getObservedInsights: () => {
    summary: string[]
    suggestedWeights: Partial<UserPriorityWeights> | null
    interactionCount: number
  }
}

export const useObservedPreferencesStore = create<ObservedPreferencesState>()(
  persist(
    (set, get) => ({
      interactions: [],

      logInteraction: (listing: Listing, type: 'view' | 'save' | 'compare') => {
        if (!listing || !listing.id) return

        const newInteraction: PropertyInteraction = {
          id: listing.id,
          price: listing.price || 12000,
          roomType: listing.roomType || 'shared',
          foodIncluded: Boolean(listing.foodIncluded),
          hasAC: Boolean(
            listing.amenities?.some((a: any) =>
              (typeof a === 'string' ? a : a?.name || '').toLowerCase().includes('ac')
            )
          ),
          hasWiFi: Boolean(
            listing.amenities?.some((a: any) =>
              (typeof a === 'string' ? a : a?.name || '').toLowerCase().includes('wifi')
            ) || listing.internetIncluded
          ),
          safetyScore: listing.safetyScore || 4.2,
          timestamp: Date.now(),
          type,
        }

        set((state) => {
          // Keep the last 50 interactions to avoid storage bloat
          const filtered = state.interactions.filter(
            (it) => !(it.id === listing.id && it.type === type)
          )
          return { interactions: [newInteraction, ...filtered].slice(0, 50) }
        })
      },

      clearInteractions: () => set({ interactions: [] }),

      getObservedInsights: () => {
        const { interactions } = get()
        if (interactions.length < 3) {
          return {
            summary: [],
            suggestedWeights: null,
            interactionCount: interactions.length,
          }
        }

        const count = interactions.length
        const singleRoomCount = interactions.filter((i) =>
          (i.roomType || '').toLowerCase().includes('single')
        ).length
        const acCount = interactions.filter((i) => i.hasAC).length
        const wifiCount = interactions.filter((i) => i.hasWiFi).length
        const foodCount = interactions.filter((i) => i.foodIncluded).length
        const avgPrice = Math.round(
          interactions.reduce((acc, i) => acc + i.price, 0) / count
        )

        const summary: string[] = []
        const suggested: Partial<UserPriorityWeights> = {}

        if (singleRoomCount / count >= 0.5) {
          summary.push(`Strong focus on Single Private Rooms (${Math.round((singleRoomCount / count) * 100)}% of viewed)`)
          suggested.room = 85
        }

        if (acCount / count >= 0.6) {
          summary.push(`High priority on Air Conditioned (AC) properties (${Math.round((acCount / count) * 100)}%)`)
          suggested.amenities = 85
        }

        if (foodCount / count >= 0.5) {
          summary.push(`Frequent interest in bundled meals & mess (${Math.round((foodCount / count) * 100)}%)`)
          suggested.food = 80
        } else if (foodCount / count <= 0.2) {
          suggested.food = 35
        }

        if (wifiCount / count >= 0.7) {
          summary.push(`High-speed Wi-Fi consistently expected across shortlisted spaces`)
        }

        summary.push(`Average viewed sticker rent: ₹${avgPrice.toLocaleString()}/month`)

        return {
          summary,
          suggestedWeights: suggested,
          interactionCount: count,
        }
      },
    }),
    {
      name: 'rentwise-observed-preferences',
    }
  )
)
