import client from './client'
import type { Listing, PageResponse, PartnerListingCreateRequest } from '../types'

export const getPartnerListings = (page = 0, size = 20): Promise<PageResponse<Listing>> =>
  client.get<PageResponse<Listing>>('/api/partner/listings', { params: { page, size } }).then((r) => r.data)

export const createPartnerListing = (data: PartnerListingCreateRequest): Promise<Listing> =>
  client.post<Listing>('/api/partner/listings', data).then((r) => r.data)

export const updatePartnerListing = (id: number, data: PartnerListingCreateRequest): Promise<Listing> =>
  client.put<Listing>(`/api/partner/listings/${id}`, data).then((r) => r.data)

export const submitPartnerListing = (id: number): Promise<Listing> =>
  client.post<Listing>(`/api/partner/listings/${id}/submit`).then((r) => r.data)

export const withdrawPartnerListing = (id: number): Promise<Listing> =>
  client.post<Listing>(`/api/partner/listings/${id}/withdraw`).then((r) => r.data)

export const deletePartnerListing = (id: number): Promise<void> =>
  client.delete<void>(`/api/partner/listings/${id}`).then((r) => r.data)
