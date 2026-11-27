import client from './client'
import type { Listing, Page, SearchParams } from '../types'
import { normalizeAmenities } from '../utils/amenitiesUtils'

const sanitizeListing = (l: Listing): Listing => ({
  ...l,
  amenities: normalizeAmenities(l.amenities),
})

export const searchListings = (params: SearchParams): Promise<Page<Listing>> =>
  client.get<Page<Listing>>('/api/listings', { params }).then((r) => ({
    ...r.data,
    content: (r.data.content || []).map(sanitizeListing),
  }))

export const getListing = (id: number): Promise<Listing> =>
  client.get<Listing>(`/api/listings/${id}`).then((r) => sanitizeListing(r.data))
