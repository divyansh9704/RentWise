import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getSavedListings, saveListing, unsaveListing } from '../api/savedListings'
import { useAuthStore } from '../store/authStore'
import { useAuthGateStore } from '../store/authGateStore'
import { toast } from '../store/toastStore'
import type { Listing, SavedListingDto } from '../types'

export type SaveListingParam = number | { listingId: number; listing?: Listing }

const savedListingsKey = (email?: string | null) =>
  ['saved-listings', email ?? 'anonymous'] as const

export const useSavedListings = () => {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated())
  const userEmail = useAuthStore((s) => s.user?.email)
  return useQuery({
    queryKey: savedListingsKey(userEmail),
    queryFn: getSavedListings,
    enabled: isAuthenticated,
  })
}

export const useSaveListing = () => {
  const qc = useQueryClient()
  const userEmail = useAuthStore((s) => s.user?.email)
  const cacheKey = savedListingsKey(userEmail)
  return useMutation({
    mutationFn: (param: SaveListingParam) => {
      const id = typeof param === 'number' ? param : param.listingId
      return saveListing(id)
    },
    onMutate: async (param: SaveListingParam) => {
      const listingId = typeof param === 'number' ? param : param.listingId
      const passedListing = typeof param === 'object' ? param.listing : undefined

      await qc.cancelQueries({ queryKey: cacheKey })
      const previousSaved = qc.getQueryData<SavedListingDto[]>(cacheKey) || []

      // If already present in cache, do nothing
      if (previousSaved.some((s) => s.listing.id === listingId)) {
        return { previousSaved }
      }

      // Resolve listing object optimistically
      const resolvedListing: Listing =
        passedListing ||
        qc.getQueryData<Listing>(['listing', listingId]) ||
        ({
          id: listingId,
          title: 'Saving property...',
          price: 0,
          type: 'RENTAL',
          neighbourhood: '',
          address: '',
          imageUrl: '',
        } as Listing)

      const optimisticItem: SavedListingDto = {
        id: -Date.now(),
        listing: resolvedListing,
        savedAt: new Date().toISOString(),
      }

      qc.setQueryData<SavedListingDto[]>(cacheKey, [optimisticItem, ...previousSaved])
      return { previousSaved }
    },
    onError: (err: any, param, context) => {
      if (context?.previousSaved) {
        qc.setQueryData(cacheKey, context.previousSaved)
      }

      const status = err?.response?.status
      if (status === 401 || status === 403) {
        useAuthStore.getState().logout()
        const listingId = typeof param === 'number' ? param : param.listingId
        const listing = typeof param === 'object' ? param.listing : undefined
        useAuthGateStore.getState().openAuthGate(
          {
            type: 'SAVE_LISTING',
            listingId,
            listingTitle: listing?.title || `Property #${listingId}`,
          },
          'Your session has expired. Please log in or create an account to save this property.'
        )
      } else {
        toast.error('Unable to save property. Please try again.')
      }
    },
    onSuccess: () => {
      toast.success('Property saved to your shortlist.')
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['saved-listings'] })
    },
  })
}

export const useUnsaveListing = () => {
  const qc = useQueryClient()
  const userEmail = useAuthStore((s) => s.user?.email)
  const cacheKey = savedListingsKey(userEmail)
  return useMutation({
    mutationFn: (listingId: number) => unsaveListing(listingId),
    onMutate: async (listingId: number) => {
      await qc.cancelQueries({ queryKey: cacheKey })
      const previousSaved = qc.getQueryData<SavedListingDto[]>(cacheKey) || []

      qc.setQueryData<SavedListingDto[]>(
        cacheKey,
        previousSaved.filter((s) => s.listing.id !== listingId)
      )
      return { previousSaved }
    },
    onError: (err: any, _listingId, context) => {
      if (context?.previousSaved) {
        qc.setQueryData(cacheKey, context.previousSaved)
      }

      const status = err?.response?.status
      if (status === 401 || status === 403) {
        useAuthStore.getState().logout()
        toast.info('Session expired. Please log in to manage your saved properties.')
      } else {
        toast.error('Unable to remove property from saved shortlist.')
      }
    },
    onSuccess: () => {
      toast.info('Property removed from your shortlist.')
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['saved-listings'] })
    },
  })
}
