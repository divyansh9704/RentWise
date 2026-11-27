import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PlaceItem, GeocodeResult } from '../api/maps'

interface LocationState {
  selectedDestination: PlaceItem | null
  userCurrentLocation: GeocodeResult | null
  searchRadius: number
  commuteMode: string
  isLocating: boolean
  locationError: string | null

  setSelectedDestination: (dest: PlaceItem | null) => void
  setUserCurrentLocation: (loc: GeocodeResult | null) => void
  setSearchRadius: (radius: number) => void
  setCommuteMode: (mode: string) => void
  setIsLocating: (locating: boolean) => void
  setLocationError: (err: string | null) => void
  clearDestination: () => void
}

export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      selectedDestination: null,
      userCurrentLocation: null,
      searchRadius: 15, // 15 km default radius
      commuteMode: 'metro',
      isLocating: false,
      locationError: null,

      setSelectedDestination: (dest) => set({ selectedDestination: dest, locationError: null }),
      setUserCurrentLocation: (loc) => set({ userCurrentLocation: loc }),
      setSearchRadius: (radius) => set({ searchRadius: radius }),
      setCommuteMode: (mode) => set({ commuteMode: mode }),
      setIsLocating: (locating) => set({ isLocating: locating }),
      setLocationError: (err) => set({ locationError: err }),
      clearDestination: () => set({ selectedDestination: null, locationError: null }),
    }),
    {
      name: 'rentwise_location_store',
    }
  )
)
