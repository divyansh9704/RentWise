import client from './client'
import type { ChatMessage, ConversationDto, Enquiry, PageResponse, VisitRequest } from '../types'

export const getWsTicket = (): Promise<{ ticket: string; expiresIn: number; userId: number }> =>
  client.post<{ ticket: string; expiresIn: number; userId: number }>('/api/auth/ws-ticket').then((r) => r.data)

// Enquiries
export const createEnquiry = (data: { listingId: number; moveInDate?: string; message: string }): Promise<Enquiry> =>
  client.post<Enquiry>('/api/enquiries', data).then((r) => r.data)

export const getMyEnquiries = (): Promise<Enquiry[]> =>
  client.get<Enquiry[]>('/api/enquiries/my').then((r) => r.data)

export const getPartnerEnquiries = (page = 0, size = 20): Promise<PageResponse<Enquiry>> =>
  client.get<PageResponse<Enquiry>>('/api/partner/enquiries', { params: { page, size } }).then((r) => r.data)

export const updateEnquiryStatus = (id: number, status: string): Promise<Enquiry> =>
  client.put<Enquiry>(`/api/partner/enquiries/${id}/status`, { status }).then((r) => r.data)

// Visits
export const scheduleVisit = (data: {
  listingId: number
  preferredDate: string
  preferredTimeSlot: string
  notes?: string
}): Promise<VisitRequest> =>
  client.post<VisitRequest>('/api/visits', data).then((r) => r.data)

export const getMyVisits = (): Promise<VisitRequest[]> =>
  client.get<VisitRequest[]>('/api/visits/my').then((r) => r.data)

export const getPartnerVisits = (page = 0, size = 20): Promise<PageResponse<VisitRequest>> =>
  client.get<PageResponse<VisitRequest>>('/api/partner/visits', { params: { page, size } }).then((r) => r.data)

export const updateVisitStatus = (id: number, status: string): Promise<VisitRequest> =>
  client.put<VisitRequest>(`/api/partner/visits/${id}/status`, { status }).then((r) => r.data)

// Chat
export const getConversations = (): Promise<ConversationDto[]> =>
  client.get<ConversationDto[]>('/api/chat/conversations').then((r) => r.data)

export const getOrCreateConversation = (listingId: number): Promise<ConversationDto> =>
  client.post<ConversationDto>('/api/chat/conversations', { listingId }).then((r) => r.data)

export const getMessages = (conversationId: string): Promise<ChatMessage[]> =>
  client.get<ChatMessage[]>(`/api/chat/conversations/${conversationId}/messages`).then((r) => r.data)
