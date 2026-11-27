import api from './client'

export interface SupportTicket {
  id: number
  ticketNumber: string
  renterId: number
  renterName: string
  renterEmail: string
  subject: string
  category: string
  initialSummary?: string
  aiTranscript?: string
  priority?: string
  status: 'WAITING_FOR_AGENT' | 'IN_PROGRESS' | 'ESCALATED' | 'RESOLVED' | 'CLOSED'
  assignedAgentId?: number
  assignedAgentName?: string
  escalatedToSupervisor: boolean
  escalatedAt?: string
  resolvedAt?: string
  resolutionSummary?: string
  idempotencyKey?: string
  satisfactionScore?: number
  reopenedAt?: string
  closedAt?: string
  hiddenByRenter?: boolean
  hiddenByEmployee?: boolean
  archivedBySupervisor?: boolean
  messages?: SupportMessage[]
  createdAt: string
  updatedAt: string
}

export interface SupportMessage {
  id: number
  ticketId: number
  senderId: number
  senderName: string
  senderRole: string
  messageText: string
  clientMessageId?: string
  content?: string
  senderType?: string
  isRead: boolean
  createdAt: string
}

export interface TicketNote {
  id: number
  ticketId: number
  authorId: number
  authorName: string
  noteText: string
  isInternal: boolean
  createdAt: string
}

export interface TicketEscalation {
  id: number
  ticketId: number
  ticketNumber: string
  ticketSubject: string
  escalatedById: number
  escalatedByName: string
  supervisorId?: number
  supervisorName?: string
  reason: string
  priority: string
  status: string
  supervisorNotes?: string
  notes?: string
  createdAt: string
  resolvedAt?: string
}

export interface SupportRating {
  id: number
  ticketId: number
  renterId: number
  renterName: string
  agentId?: number
  agentName?: string
  score: number // 1 to 5
  feedback?: string
  createdAt: string
}

export interface SupportComplaint {
  id: number
  complaintReference: string
  renterId: number
  renterName: string
  renterEmail: string
  category: string
  targetType: string
  targetId?: string
  relatedTicketId?: number
  relatedTicketNumber?: string
  description: string
  status: string
  supervisorId?: number
  supervisorName?: string
  investigationNotes?: string
  resolutionNotes?: string
  renterVisibleUpdate?: string
  hiddenByRenter?: boolean
  archivedBySupervisor?: boolean
  createdAt: string
  resolvedAt?: string
}

export interface IncidentReport {
  id: number
  incidentReference: string
  incidentType: string
  reportedById: number
  reportedByName: string
  reportedByRole: string
  subjectUserId?: number
  subjectUserName?: string
  subjectUserEmail?: string
  relatedTicketId?: number
  relatedComplaintId?: number
  severity: string
  reason: string
  evidence?: string
  status: string
  adminNotes?: string
  adminAction?: string
  createdAt: string
  resolvedAt?: string
}

export type SupportMessageDto = SupportMessage
export type TicketEscalationDto = TicketEscalation
export type SupportTicketDto = SupportTicket
export type SupportRatingDto = SupportRating
export type SupportComplaintDto = SupportComplaint
export type IncidentReportDto = IncidentReport

export interface CreateSupportTicketRequest {
  subject: string
  category: string
  initialSummary: string
  aiTranscript?: string
  priority?: string
  idempotencyKey?: string
}

export interface TicketEscalateRequest {
  reason: string
  priority?: string
  supervisorId?: number
  supervisorNotes?: string
  notes?: string
}

export const createSupportTicket = async (data: CreateSupportTicketRequest): Promise<SupportTicket> => {
  const res = await api.post<SupportTicket>('/api/support/tickets', data)
  return res.data
}

export const getTicketById = async (ticketId: number): Promise<SupportTicket> => {
  const res = await api.get<SupportTicket>(`/api/support/tickets/${ticketId}`)
  return res.data
}

export const getMySupportTickets = async (): Promise<SupportTicket[]> => {
  const res = await api.get<SupportTicket[]>('/api/support/tickets/my')
  return res.data
}

export const getUnassignedSupportQueue = async (): Promise<SupportTicket[]> => {
  const res = await api.get<SupportTicket[]>('/api/support/tickets/queue')
  return res.data
}

export const getEscalatedSupportQueue = async (): Promise<SupportTicket[]> => {
  const res = await api.get<SupportTicket[]>('/api/support/tickets/escalated')
  return res.data
}

export const getMyAssignedSupportTickets = async (): Promise<SupportTicket[]> => {
  const res = await api.get<SupportTicket[]>('/api/support/tickets/assigned')
  return res.data
}

export const claimSupportTicket = async (ticketId: number): Promise<SupportTicket> => {
  const res = await api.post<SupportTicket>(`/api/support/tickets/${ticketId}/claim`)
  return res.data
}

export const releaseSupportTicket = async (ticketId: number): Promise<SupportTicket> => {
  const res = await api.post<SupportTicket>(`/api/support/tickets/${ticketId}/release`)
  return res.data
}

export const resolveSupportTicket = async (
  ticketId: number,
  resolutionSummary?: string
): Promise<SupportTicket> => {
  const res = await api.post<SupportTicket>(`/api/support/tickets/${ticketId}/resolve`, {
    resolutionSummary,
  })
  return res.data
}

export const reopenSupportTicket = async (
  ticketId: number,
  reason?: string
): Promise<SupportTicket> => {
  const res = await api.post<SupportTicket>(`/api/support/tickets/${ticketId}/reopen`, {
    reason,
  })
  return res.data
}

export const closeSupportTicket = async (
  ticketId: number,
  reason?: string
): Promise<SupportTicket> => {
  const res = await api.post<SupportTicket>(`/api/support/tickets/${ticketId}/close`, {
    reason,
  })
  return res.data
}

export const takeoverSupportTicket = async (ticketId: number): Promise<SupportTicket> => {
  const res = await api.post<SupportTicket>(`/api/support/tickets/${ticketId}/takeover`)
  return res.data
}

// ==========================================
// SATISFACTION RATINGS
// ==========================================

export const rateSupportTicket = async (
  ticketId: number,
  score: number,
  feedback?: string
): Promise<SupportRating> => {
  const res = await api.post<SupportRating>(`/api/support/tickets/${ticketId}/rate`, {
    score,
    feedback,
  })
  return res.data
}

export const getSupportTicketRating = async (ticketId: number): Promise<SupportRating | null> => {
  try {
    const res = await api.get<SupportRating>(`/api/support/tickets/${ticketId}/rating`)
    return res.data
  } catch {
    return null
  }
}

// ==========================================
// 2-WAY LIVE CHAT API
// ==========================================

export const getSupportMessages = async (ticketId: number): Promise<SupportMessage[]> => {
  const res = await api.get<SupportMessage[]>(`/api/support/tickets/${ticketId}/messages`)
  return res.data
}

export const sendSupportMessage = async (
  ticketId: number,
  messageText: string,
  clientMessageId?: string
): Promise<SupportMessage> => {
  const res = await api.post<SupportMessage>(`/api/support/tickets/${ticketId}/messages`, {
    messageText,
    clientMessageId,
  })
  return res.data
}

export const markSupportMessagesRead = async (ticketId: number): Promise<void> => {
  await api.post(`/api/support/tickets/${ticketId}/messages/read`)
}

// ==========================================
// TICKET NOTES API
// ==========================================

export const addSupportTicketNote = async (
  ticketId: number,
  noteText: string,
  isInternal: boolean = false
): Promise<TicketNote> => {
  const res = await api.post<TicketNote>(`/api/support/tickets/${ticketId}/notes`, {
    noteText,
    isInternal,
  })
  return res.data
}

export const getSupportTicketNotes = async (ticketId: number): Promise<TicketNote[]> => {
  const res = await api.get<TicketNote[]>(`/api/support/tickets/${ticketId}/notes`)
  return res.data
}

// ==========================================
// ESCALATION & REASSIGNMENT API
// ==========================================

export const escalateTicket = async (
  ticketIdOrData: number | (TicketEscalateRequest & { ticketId?: number }),
  maybeData?: TicketEscalateRequest
): Promise<TicketEscalation> => {
  const ticketId = typeof ticketIdOrData === 'number' ? ticketIdOrData : ticketIdOrData.ticketId!
  const payload = typeof ticketIdOrData === 'number' ? maybeData : ticketIdOrData
  const res = await api.post<TicketEscalation>(`/api/support/tickets/${ticketId}/escalate`, payload)
  return res.data
}

export const getTicketEscalations = async (ticketId: number): Promise<TicketEscalation[]> => {
  const res = await api.get<TicketEscalation[]>(`/api/support/tickets/${ticketId}/escalations`)
  return res.data
}

export const getAllEscalations = async (): Promise<TicketEscalation[]> => {
  const res = await api.get<TicketEscalation[]>('/api/support/escalations')
  return res.data
}

export const resolveEscalation = async (
  escalationId: number,
  supervisorNotes?: string
): Promise<TicketEscalation> => {
  const res = await api.put<TicketEscalation>(`/api/support/escalations/${escalationId}/resolve`, {
    supervisorNotes,
  })
  return res.data
}

export const reassignSupportTicket = async (
  ticketId: number,
  newAgentId: number
): Promise<SupportTicket> => {
  const res = await api.post<SupportTicket>(`/api/support/tickets/${ticketId}/reassign`, {
    newAgentId,
  })
  return res.data
}

// ==========================================
// COMPLAINTS API
// ==========================================

export const createSupportComplaint = async (data: {
  category: string
  targetType?: string
  targetId?: string
  relatedTicketId?: number
  description: string
}): Promise<SupportComplaint> => {
  const res = await api.post<SupportComplaint>('/api/support/complaints', data)
  return res.data
}

export const getMyComplaints = async (): Promise<SupportComplaint[]> => {
  const res = await api.get<SupportComplaint[]>('/api/support/complaints/my')
  return res.data
}

export const getAllComplaints = async (): Promise<SupportComplaint[]> => {
  const res = await api.get<SupportComplaint[]>('/api/support/complaints')
  return res.data
}

export const investigateComplaint = async (
  complaintId: number,
  investigationNotes: string,
  status?: string,
  renterVisibleUpdate?: string
): Promise<SupportComplaint> => {
  const res = await api.put<SupportComplaint>(`/api/support/complaints/${complaintId}/investigate`, {
    investigationNotes,
    status,
    renterVisibleUpdate,
  })
  return res.data
}

// ==========================================
// SOFT DELETION APIS
// ==========================================

export const hideSupportTicketForRenter = async (ticketId: number): Promise<void> => {
  await api.delete(`/api/support/tickets/${ticketId}/renter`)
}

export const hideSupportTicketForEmployee = async (ticketId: number): Promise<void> => {
  await api.delete(`/api/support/tickets/${ticketId}/employee`)
}

export const archiveSupportTicketForSupervisor = async (ticketId: number): Promise<void> => {
  await api.delete(`/api/support/tickets/${ticketId}/supervisor`)
}

export const hideComplaintForRenter = async (complaintId: number): Promise<void> => {
  await api.delete(`/api/support/complaints/${complaintId}/renter`)
}

export const archiveComplaintForSupervisor = async (complaintId: number): Promise<void> => {
  await api.delete(`/api/support/complaints/${complaintId}/supervisor`)
}

export const escalateComplaintToAdmin = async (
  complaintId: number,
  reason: string
): Promise<SupportComplaint> => {
  const res = await api.put<SupportComplaint>(`/api/support/complaints/${complaintId}/escalate`, {
    reason,
  })
  return res.data
}

export const resolveComplaint = async (
  complaintId: number,
  resolutionNotes: string
): Promise<SupportComplaint> => {
  const res = await api.put<SupportComplaint>(`/api/support/complaints/${complaintId}/resolve`, {
    resolutionNotes,
  })
  return res.data
}

// ==========================================
// INCIDENT REPORT API
// ==========================================

export const createIncidentReport = async (data: {
  incidentType: string
  subjectUserId?: number
  relatedTicketId?: number
  relatedComplaintId?: number
  severity?: string
  reason: string
  evidence?: string
}): Promise<IncidentReport> => {
  const res = await api.post<IncidentReport>('/api/support/incidents', data)
  return res.data
}

export const getAllIncidents = async (): Promise<IncidentReport[]> => {
  const res = await api.get<IncidentReport[]>('/api/support/incidents')
  return res.data
}

export const takeIncidentAction = async (
  incidentId: number,
  adminAction: string,
  adminNotes?: string
): Promise<IncidentReport> => {
  const res = await api.put<IncidentReport>(`/api/support/incidents/${incidentId}/action`, {
    adminAction,
    adminNotes,
  })
  return res.data
}
