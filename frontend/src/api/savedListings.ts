import client from './client'
import type { SavedListingDto } from '../types'
import { normalizeAmenities } from '../utils/amenitiesUtils'

const sanitizeSavedListing = (s: SavedListingDto): SavedListingDto => {
  if (!s || !s.listing) return s
  return {
    ...s,
    listing: {
      ...s.listing,
      amenities: normalizeAmenities(s.listing?.amenities),
    },
  }
}

export const getSavedListings = () =>
  client
    .get<SavedListingDto[]>('/api/saved-listings')
    .then((r) => (r.data || []).map(sanitizeSavedListing))

export const saveListing = (listingId: number) =>
  client
    .post<SavedListingDto>(`/api/saved-listings/${listingId}`)
    .then((r) => sanitizeSavedListing(r.data))

export const unsaveListing = (listingId: number) =>
  client.delete(`/api/saved-listings/${listingId}`)
