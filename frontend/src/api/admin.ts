import client from './client'
import type { Listing, PageResponse, PartnerOrgResponse } from '../types'
import type { SupportTicket } from './support'

export interface UserManagementDto {
  id: number
  name: string
  email: string
  phone?: string
  isActive?: boolean
  roles: string[]
  partnerOrgId?: number
  partnerOrgName?: string
  createdAt?: string
}

export interface EmployeeProvisionRequest {
  name?: string
  fullName?: string
  email: string
  password: string
  roles: string[]
}

export interface UserStatusUpdateRequest {
  isActive: boolean
  reason?: string
}

export interface PartnerStatusUpdateRequest {
  status: string
  adminNotes?: string
}

export interface SupportOverviewDto {
  openTicketsCount: number
  waitingTicketsCount: number
  pendingEscalationsCount: number
  onlineAgentsCount: number
  waitingTickets: SupportTicket[]
  escalations: any[]
}

export interface RenterActivityDto {
  userId: number
  userName: string
  userEmail: string
  enquiries: any[]
  visits: any[]
  supportTickets: SupportTicket[]
  tickets?: SupportTicket[]
  auditLogs: AuditLog[]
}

export interface AuditLog {
  id: number
  actorId?: number
  actorEmail: string
  action: string
  entityType: string
  entityId?: string
  details?: string
  ipAddress?: string
  createdAt: string
}

export interface PlatformKpis {
  totalListings: number
  activeListings: number
  inReviewListings: number
  draftListings: number
  totalPartners: number
  verifiedPartners: number
  pendingPartners: number
  waitingTickets: number
  inProgressTickets: number
  resolvedTickets: number
  totalUsers: number
}

export interface EvaluationRun {
  id: number
  runName: string
  algorithmA: string
  algorithmB: string
  sampleSize: number
  seed: number
  metricsJson: string
  createdBy?: number
  createdAt: string
}

export const getPendingPartners = (): Promise<PartnerOrgResponse[]> =>
  client.get<PartnerOrgResponse[]>('/api/admin/partners/pending').then((r) => r.data)

export const getAllPartners = (): Promise<PartnerOrgResponse[]> =>
  client.get<PartnerOrgResponse[]>('/api/admin/partners').then((r) => r.data)

export const approvePartner = (id: number, adminNotes?: string): Promise<PartnerOrgResponse> =>
  client.post<PartnerOrgResponse>(`/api/admin/partners/${id}/approve`, { adminNotes }).then((r) => r.data)

export const rejectPartner = (id: number, adminNotes?: string): Promise<PartnerOrgResponse> =>
  client.post<PartnerOrgResponse>(`/api/admin/partners/${id}/reject`, { adminNotes }).then((r) => r.data)

export const updatePartnerStatus = (
  id: number,
  status: string,
  adminNotes?: string
): Promise<PartnerOrgResponse> =>
  client.put<PartnerOrgResponse>(`/api/admin/partners/${id}/status`, { status, adminNotes }).then((r) => r.data)

export const getListingReviewQueue = (page = 0, size = 20): Promise<PageResponse<Listing>> =>
  client.get<PageResponse<Listing>>('/api/admin/listings/review-queue', { params: { page, size } }).then((r) => r.data)

export const approveListing = (id: number): Promise<Listing> =>
  client.post<Listing>(`/api/admin/listings/${id}/approve`).then((r) => r.data)

export const rejectListing = (id: number, reason: string): Promise<Listing> =>
  client.post<Listing>(`/api/admin/listings/${id}/reject`, { adminNotes: reason }).then((r) => r.data)

export const getUsers = (): Promise<UserManagementDto[]> =>
  client.get<UserManagementDto[]>('/api/admin/users').then((r) => r.data)

export const provisionEmployee = (data: EmployeeProvisionRequest): Promise<UserManagementDto> =>
  client.post<UserManagementDto>('/api/admin/employees/provision', {
    name: data.name || data.fullName,
    email: data.email,
    password: data.password,
    roles: data.roles,
  }).then((r) => r.data)

export const updateUserRoles = (id: number, roles: string[]): Promise<UserManagementDto> =>
  client.put<UserManagementDto>(`/api/admin/users/${id}/roles`, { roles }).then((r) => r.data)

export const updateUserStatus = (
  id: number,
  isActive: boolean,
  reason?: string
): Promise<UserManagementDto> =>
  client.put<UserManagementDto>(`/api/admin/users/${id}/status`, { isActive, reason }).then((r) => r.data)

export const getUserActivity = (id: number): Promise<RenterActivityDto> =>
  client.get<RenterActivityDto>(`/api/admin/users/${id}/activity`).then((r) => r.data)

export const getSupportOverview = (): Promise<any> =>
  client.get<any>('/api/admin/support/overview').then((r) => r.data)

export const reassignTicketFromAdmin = (ticketId: number, newAgentId: number, adminNotes?: string): Promise<SupportTicket> =>
  client.post<SupportTicket>(`/api/admin/support/tickets/${ticketId}/reassign`, { newAgentId, adminNotes }).then((r) => r.data)

export const reassignSupportTicket = reassignTicketFromAdmin

export const getAuditLogs = (page = 0, size = 30): Promise<PageResponse<AuditLog>> =>
  client.get<PageResponse<AuditLog>>('/api/admin/audit-logs', { params: { page, size } }).then((r) => r.data)

export const getPlatformKpis = (): Promise<PlatformKpis> =>
  client.get<PlatformKpis>('/api/admin/analytics/kpis').then((r) => r.data)

export const saveEvaluationRun = (data: {
  runName: string
  algorithmA: string
  algorithmB: string
  sampleSize: number
  seed: number
  metrics: any
}): Promise<EvaluationRun> =>
  client.post<EvaluationRun>('/api/admin/evaluation/runs', data).then((r) => r.data)

export const getEvaluationRuns = (): Promise<EvaluationRun[]> =>
  client.get<EvaluationRun[]>('/api/admin/evaluation/runs').then((r) => r.data)

export const getAdminSupportRecords = (): Promise<SupportTicket[]> =>
  client.get<SupportTicket[]>('/api/admin/support/records').then((r) => r.data)

export const getAllAdminComplaintsGlobal = (): Promise<any[]> =>
  client.get<any[]>('/api/admin/support/complaints-all').then((r) => r.data)
