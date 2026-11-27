import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Shield,
  CheckCircle2,
  Building2,
  MapPin,
  Phone,
  Mail,
  RefreshCw,
  Search,
  Layers,
  Users,
  BarChart3,
  ScrollText,
  X,
  AlertTriangle,
  UserCheck,
  UserX,
  UserPlus,
  Headphones,
  AlertCircle,
  Clock,
  Eye,
  Activity,
  UserCog,
  Calendar,
  MessageSquare,
  HelpCircle,
  Download,
  ChevronDown,
  ChevronUp,
  Check,
  EyeOff,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Filter,
} from 'lucide-react'
import {
  getPendingPartners,
  getAllPartners,
  approvePartner,
  rejectPartner,
  updatePartnerStatus,
  getListingReviewQueue,
  approveListing,
  rejectListing,
  getUsers,
  updateUserRoles,
  updateUserStatus,
  getUserActivity,
  provisionEmployee,
  getSupportOverview,
  reassignSupportTicket,
  getAuditLogs,
  getPlatformKpis,
  getAdminSupportRecords,
  UserManagementDto,
  AuditLog,
  PlatformKpis,
  RenterActivityDto,
  SupportOverviewDto,
} from '../../api/admin'
import {
  resolveEscalation,
  getAllComplaints,
  resolveComplaint,
  getAllIncidents,
  takeIncidentAction,
  getSupportMessages,
  SupportTicket,
  SupportComplaint,
  SupportMessage,
  IncidentReport,
} from '../../api/support'
import { useAuthStore } from '../../store/authStore'
import type { Listing, PartnerOrgResponse } from '../../types'
import PortalHeader from '../../components/common/PortalHeader'

type AdminSection = 'dashboard' | 'renters' | 'employees' | 'partners' | 'listings' | 'support' | 'complaints' | 'audit'

const ALL_ROLES = [
  { id: 'ROLE_ADMIN', label: 'Administrator', desc: 'Full administrative governance over listings, partners & employees' },
  { id: 'ROLE_SUPER_ADMIN', label: 'Super Admin', desc: 'Master root authority & role configuration permissions' },
  { id: 'ROLE_SUPPORT_AGENT', label: 'Support Agent', desc: 'Handle red alerts, claim tickets and engage in live chat with renters' },
  { id: 'ROLE_SUPPORT_SUPERVISOR', label: 'Support Supervisor', desc: 'Oversee support desk, review escalated tickets and reassign staff' },
  { id: 'ROLE_PROPERTY_VERIFIER', label: 'Property Verifier', desc: 'Verify physical listings, inspect evidence and approve properties' },
  { id: 'ROLE_OPERATIONS', label: 'Operations Specialist', desc: 'Partner compliance, dispute management and workforce coordination' },
  { id: 'ROLE_PROPERTY_PARTNER', label: 'Property Partner', desc: 'Manage partner property listings and respond to tenant inquiries' },
  { id: 'ROLE_RENTER', label: 'Renter', desc: 'Standard tenant exploration and booking access' },
]

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate()
  const { user, isAdmin } = useAuthStore()

  // Active section
  const [section, setSection] = useState<AdminSection>('dashboard')

  // Data states
  const [kpis, setKpis] = useState<PlatformKpis | null>(null)
  const [usersList, setUsersList] = useState<UserManagementDto[]>([])
  const [partners, setPartners] = useState<PartnerOrgResponse[]>([])
  const [partnerFilter, setPartnerFilter] = useState<'pending' | 'all'>('pending')
  const [reviewListings, setReviewListings] = useState<Listing[]>([])
  const [supportOverview, setSupportOverview] = useState<SupportOverviewDto | null>(null)
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [complaints, setComplaints] = useState<SupportComplaint[]>([])
  const [incidents, setIncidents] = useState<IncidentReport[]>([])
  const [complaintResolveText, setComplaintResolveText] = useState<{ [id: number]: string }>({})
  const [incidentActionSelect, setIncidentActionSelect] = useState<{ [id: number]: string }>({})
  const [incidentActionNotes, setIncidentActionNotes] = useState<{ [id: number]: string }>({})

  // Global Support Records & Audit Centre State (Requirement 5)
  const [adminSupportRecords, setAdminSupportRecords] = useState<SupportTicket[]>([])
  const [selectedRecordForInspection, setSelectedRecordForInspection] = useState<SupportTicket | null>(null)
  const [inspectionMessages, setInspectionMessages] = useState<SupportMessage[]>([])
  const [loadingInspectionMessages, setLoadingInspectionMessages] = useState(false)
  const [supportRecordsFilterStatus, setSupportRecordsFilterStatus] = useState<string>('ALL')
  const [supportRecordsFilterArchived, setSupportRecordsFilterArchived] = useState<string>('ALL')
  const [supportRecordsSearch, setSupportRecordsSearch] = useState<string>('')
  const [expandedLogId, setExpandedLogId] = useState<number | null>(null)

  // Search & Filter
  const [renterSearch, setRenterSearch] = useState('')
  const [employeeSearch, setEmployeeSearch] = useState('')
  const [auditSearch, setAuditSearch] = useState('')
  const [auditActionFilter, setAuditActionFilter] = useState<string>('ALL')
  const [auditActorFilter, setAuditActorFilter] = useState<string>('')
  const [auditStartDate, setAuditStartDate] = useState<string>('')
  const [auditEndDate, setAuditEndDate] = useState<string>('')

  // Modals & Drawers
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<number | string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Manage Roles Modal (Section 4.H)
  const [selectedUserForRoles, setSelectedUserForRoles] = useState<UserManagementDto | null>(null)
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])
  const [roleError, setRoleError] = useState<string | null>(null)

  // Provision Employee Modal (Section 4.C)
  const [provisionModalOpen, setProvisionModalOpen] = useState(false)
  const [newEmployeeName, setNewEmployeeName] = useState('')
  const [newEmployeeEmail, setNewEmployeeEmail] = useState('')
  const [newEmployeePassword, setNewEmployeePassword] = useState('')
  const [newEmployeeRoles, setNewEmployeeRoles] = useState<string[]>(['ROLE_SUPPORT_AGENT'])
  const [provisionError, setProvisionError] = useState<string | null>(null)

  // Renter History Modal (Section 4.B)
  const [selectedRenterForActivity, setSelectedRenterForActivity] = useState<UserManagementDto | null>(null)
  const [renterActivity, setRenterActivity] = useState<RenterActivityDto | null>(null)
  const [loadingActivity, setLoadingActivity] = useState(false)

  // Reject Partner Modal (Section 4.D)
  const [rejectPartnerModalOpen, setRejectPartnerModalOpen] = useState(false)
  const [selectedPartnerId, setSelectedPartnerId] = useState<number | null>(null)
  const [partnerRejectReason, setPartnerRejectReason] = useState('')

  // Reject Listing Modal (Section 4.E)
  const [rejectListingModalOpen, setRejectListingModalOpen] = useState(false)
  const [selectedListingId, setSelectedListingId] = useState<number | null>(null)
  const [listingRejectReason, setListingRejectReason] = useState('')

  // Reassign Support Ticket Modal (Section 4.F)
  const [reassignModalOpen, setReassignModalOpen] = useState(false)
  const [selectedTicketId, setSelectedTicketId] = useState<number | null>(null)
  const [selectedReassignAgentId, setSelectedReassignAgentId] = useState<number>(0)
  const [reassignNote, setReassignNote] = useState('')

  useEffect(() => {
    if (!isAdmin()) {
      navigate('/admin/login')
      return
    }
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [section, partnerFilter])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 4000)
  }

  const fetchData = async () => {
    setLoading(true)
    try {
      if (section === 'dashboard') {
        const [kpiData, auditData, supData] = await Promise.all([
          getPlatformKpis().catch(() => null),
          getAuditLogs(0, 8).catch(() => ({ content: [] })),
          getSupportOverview().catch(() => null),
        ])
        if (kpiData) setKpis(kpiData)
        setAuditLogs(auditData.content || [])
        if (supData) setSupportOverview(supData)
      } else if (section === 'renters' || section === 'employees') {
        const usersData = await getUsers()
        setUsersList(usersData)
      } else if (section === 'partners') {
        if (partnerFilter === 'pending') {
          const data = await getPendingPartners()
          setPartners(data)
        } else {
          const data = await getAllPartners()
          setPartners(data)
        }
      } else if (section === 'listings') {
        const data = await getListingReviewQueue(0, 50)
        setReviewListings(data.content || [])
      } else if (section === 'support') {
        const [supData, usersData, recordsData] = await Promise.all([
          getSupportOverview(),
          getUsers(),
          getAdminSupportRecords().catch(() => []),
        ])
        setSupportOverview(supData)
        setUsersList(usersData)
        setAdminSupportRecords(recordsData)
      } else if (section === 'complaints') {
        const [complaintsData, incidentsData] = await Promise.all([
          getAllComplaints().catch(() => []),
          getAllIncidents().catch(() => []),
        ])
        setComplaints(complaintsData)
        setIncidents(incidentsData)
      } else if (section === 'audit') {
        const [auditData, kpiData] = await Promise.all([
          getAuditLogs(0, 100),
          getPlatformKpis().catch(() => null),
        ])
        setAuditLogs(auditData.content || [])
        if (kpiData) setKpis(kpiData)
      }
    } catch (err) {
      console.error('Error fetching admin data:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenInspection = async (ticket: SupportTicket) => {
    setSelectedRecordForInspection(ticket)
    setLoadingInspectionMessages(true)
    try {
      const msgs = await getSupportMessages(ticket.id)
      setInspectionMessages(msgs)
    } catch {
      setInspectionMessages(ticket.messages || [])
    } finally {
      setLoadingInspectionMessages(false)
    }
  }

  // --- SECTION B: Renter Actions ---
  const handleToggleUserStatus = async (targetUser: UserManagementDto) => {
    setActionLoading(`status-${targetUser.id}`)
    try {
      const nextActive = !targetUser.isActive
      await updateUserStatus(targetUser.id, nextActive)
      showToast(`User ${targetUser.name} has been ${nextActive ? 'reactivated' : 'suspended'}.`)
      fetchData()
    } catch {
      showToast('Failed to update user account status.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleOpenRenterActivity = async (renter: UserManagementDto) => {
    setSelectedRenterForActivity(renter)
    setLoadingActivity(true)
    try {
      const data = await getUserActivity(renter.id)
      setRenterActivity(data)
    } catch (err) {
      console.error('Failed to load renter activity:', err)
      showToast('Could not load renter activity history.')
    } finally {
      setLoadingActivity(false)
    }
  }

  // --- SECTION C: Employee Provisioning & Manage Roles ---
  const handleOpenUserRoles = (u: UserManagementDto) => {
    setRoleError(null)
    setSelectedUserForRoles(u)
    setSelectedRoles([...u.roles])
  }

  const handleToggleRole = (roleId: string) => {
    if (selectedRoles.includes(roleId)) {
      setSelectedRoles(selectedRoles.filter((r) => r !== roleId))
    } else {
      setSelectedRoles([...selectedRoles, roleId])
    }
  }

  const handleSaveRoles = async () => {
    if (!selectedUserForRoles || selectedRoles.length === 0) return
    setRoleError(null)

    // Check self-promotion protection
    if (selectedUserForRoles.email === user?.email && !selectedRoles.includes('ROLE_ADMIN')) {
      setRoleError('You cannot revoke your own Administrator authority.')
      return
    }

    try {
      await updateUserRoles(selectedUserForRoles.id, selectedRoles)
      showToast(`Roles updated and permissions synchronized for ${selectedUserForRoles.name}!`)
      setSelectedUserForRoles(null)
      fetchData()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to update roles.'
      setRoleError(msg)
    }
  }

  const handleProvisionEmployee = async (e: React.FormEvent) => {
    e.preventDefault()
    setProvisionError(null)
    if (!newEmployeeName || !newEmployeeEmail || !newEmployeePassword) {
      setProvisionError('All fields are required.')
      return
    }
    if (newEmployeePassword.length < 8) {
      setProvisionError('Password must be at least 8 characters.')
      return
    }
    if (newEmployeeRoles.length === 0) {
      setProvisionError('Select at least one authorized role.')
      return
    }

    try {
      await provisionEmployee({
        fullName: newEmployeeName,
        email: newEmployeeEmail,
        password: newEmployeePassword,
        roles: newEmployeeRoles,
      })
      showToast(`Employee ${newEmployeeName} successfully provisioned!`)
      setProvisionModalOpen(false)
      setNewEmployeeName('')
      setNewEmployeeEmail('')
      setNewEmployeePassword('')
      setNewEmployeeRoles(['ROLE_SUPPORT_AGENT'])
      fetchData()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to provision employee.'
      setProvisionError(msg)
    }
  }

  // --- SECTION D: Partner Actions ---
  const handleApprovePartner = async (id: number) => {
    setActionLoading(id)
    try {
      await approvePartner(id)
      showToast('Partner organization approved and verified successfully.')
      fetchData()
    } catch {
      showToast('Failed to approve partner organization.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleOpenRejectPartner = (id: number) => {
    setSelectedPartnerId(id)
    setPartnerRejectReason('')
    setRejectPartnerModalOpen(true)
  }

  const handleConfirmRejectPartner = async () => {
    if (!selectedPartnerId) return
    setActionLoading(selectedPartnerId)
    try {
      await rejectPartner(selectedPartnerId, partnerRejectReason || undefined)
      showToast('Partner application rejected with notes.')
      setRejectPartnerModalOpen(false)
      fetchData()
    } catch {
      showToast('Failed to reject partner organization.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleTogglePartnerStatus = async (orgId: number, currentStatus: string) => {
    setActionLoading(`partner-${orgId}`)
    try {
      const nextStatus = currentStatus === 'SUSPENDED' ? 'ACTIVE' : 'SUSPENDED'
      await updatePartnerStatus(orgId, nextStatus)
      showToast(`Partner organization status updated to ${nextStatus}.`)
      fetchData()
    } catch {
      showToast('Failed to update partner organization status.')
    } finally {
      setActionLoading(null)
    }
  }

  // --- SECTION E: Listing Moderation ---
  const handleApproveListing = async (id: number) => {
    setActionLoading(id)
    try {
      await approveListing(id)
      showToast(`Listing #${id} approved! Published to active public inventory.`)
      fetchData()
    } catch {
      showToast('Failed to approve listing.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleOpenRejectListing = (id: number) => {
    setSelectedListingId(id)
    setListingRejectReason('')
    setRejectListingModalOpen(true)
  }

  const handleConfirmRejectListing = async () => {
    if (!selectedListingId || !listingRejectReason.trim()) return
    setActionLoading(selectedListingId)
    try {
      await rejectListing(selectedListingId, listingRejectReason)
      showToast(`Listing #${selectedListingId} rejected with moderation feedback.`)
      setRejectListingModalOpen(false)
      fetchData()
    } catch {
      showToast('Failed to reject listing.')
    } finally {
      setActionLoading(null)
    }
  }

  // --- SECTION F: Support Oversight Actions ---
  const handleOpenReassign = (ticketId: number) => {
    setSelectedTicketId(ticketId)
    setReassignNote('')
    const agents = usersList.filter((u) => u.roles.some((r) => r.includes('SUPPORT') || r.includes('OPERATIONS')))
    if (agents.length > 0) {
      setSelectedReassignAgentId(agents[0].id)
    }
    setReassignModalOpen(true)
  }

  const handleConfirmReassign = async () => {
    if (!selectedTicketId || !selectedReassignAgentId) return
    setActionLoading(selectedTicketId)
    try {
      await reassignSupportTicket(selectedTicketId, selectedReassignAgentId, reassignNote)
      showToast(`Ticket #${selectedTicketId} successfully reassigned.`)
      setReassignModalOpen(false)
      fetchData()
    } catch {
      showToast('Failed to reassign support ticket.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleResolveStaffEscalation = async (escalationId: number) => {
    setActionLoading(`esc-${escalationId}`)
    try {
      await resolveEscalation(escalationId, 'Resolved by Administrator oversight.')
      showToast(`Escalation #${escalationId} marked resolved.`)
      fetchData()
    } catch {
      showToast('Failed to resolve escalation.')
    } finally {
      setActionLoading(null)
    }
  }

  // --- Complaints & Incidents Actions ---
  const handleAdminResolveComplaint = async (complaintId: number) => {
    const text = complaintResolveText[complaintId] || 'Formal resolution issued by Platform Administrator.'
    try {
      setActionLoading(`comp-${complaintId}`)
      await resolveComplaint(complaintId, text)
      showToast(`Complaint #${complaintId} resolved successfully.`)
      fetchData()
    } catch {
      showToast('Failed to resolve complaint.')
    } finally {
      setActionLoading(null)
    }
  }

  const handleAdminTakeIncidentAction = async (incidentId: number) => {
    const action = incidentActionSelect[incidentId] || 'INTERNAL_WARNING'
    const notes = incidentActionNotes[incidentId] || 'Adjudicated by platform administrator.'
    try {
      setActionLoading(`inc-${incidentId}`)
      await takeIncidentAction(incidentId, action, notes)
      showToast(`Incident report adjudicated with action: ${action}`)
      fetchData()
    } catch {
      showToast('Failed to adjudicate incident report.')
    } finally {
      setActionLoading(null)
    }
  }

  // Filtered lists
  const isEmployeeRole = (roles: string[]) =>
    roles.some((r) =>
      ['ROLE_ADMIN', 'ROLE_SUPER_ADMIN', 'ROLE_SUPPORT_AGENT', 'ROLE_SUPPORT_SUPERVISOR', 'ROLE_PROPERTY_VERIFIER', 'ROLE_OPERATIONS'].includes(r)
    )

  const rentersOnly = usersList.filter(
    (u) =>
      !isEmployeeRole(u.roles) &&
      (u.name?.toLowerCase().includes(renterSearch.toLowerCase()) ||
        u.email?.toLowerCase().includes(renterSearch.toLowerCase()))
  )

  const employeesOnly = usersList.filter(
    (u) =>
      isEmployeeRole(u.roles) &&
      (u.name?.toLowerCase().includes(employeeSearch.toLowerCase()) ||
        u.email?.toLowerCase().includes(employeeSearch.toLowerCase()))
  )

  const filteredAuditLogs = auditLogs.filter((l) => {
    // Action category filter
    if (auditActionFilter !== 'ALL') {
      const act = l.action?.toUpperCase() || ''
      if (auditActionFilter === 'USER_MANAGEMENT' && !act.includes('USER') && !act.includes('ROLE')) return false
      if (auditActionFilter === 'PARTNER' && !act.includes('PARTNER')) return false
      if (auditActionFilter === 'LISTING' && !act.includes('LISTING') && !act.includes('PROPERTY')) return false
      if (auditActionFilter === 'SUPPORT' && !act.includes('SUPPORT') && !act.includes('TICKET') && !act.includes('COMPLAINT') && !act.includes('INCIDENT') && !act.includes('ESCALAT')) return false
      if (auditActionFilter === 'SECURITY' && !act.includes('SECURITY') && !act.includes('ADMIN') && !act.includes('AUTH')) return false
    }
    // Actor email filter
    if (auditActorFilter.trim() && !l.actorEmail?.toLowerCase().includes(auditActorFilter.toLowerCase().trim())) {
      return false
    }
    // Date range filter
    if (auditStartDate) {
      const logTime = new Date(l.createdAt).getTime()
      const startTime = new Date(auditStartDate).getTime()
      if (logTime < startTime) return false
    }
    if (auditEndDate) {
      const logTime = new Date(l.createdAt).getTime()
      const endTime = new Date(auditEndDate).getTime() + (24 * 60 * 60 * 1000 - 1)
      if (logTime > endTime) return false
    }
    // Text search filter
    if (auditSearch.trim()) {
      const q = auditSearch.toLowerCase().trim()
      const matches =
        l.action?.toLowerCase().includes(q) ||
        l.actorEmail?.toLowerCase().includes(q) ||
        l.entityType?.toLowerCase().includes(q) ||
        l.details?.toLowerCase().includes(q)
      if (!matches) return false
    }
    return true
  })

  const handleExportAuditCsv = () => {
    const headers = ['Log ID', 'Timestamp', 'Actor Email', 'Action Category', 'Entity Type', 'Entity ID', 'Details / Payload']
    const rows = filteredAuditLogs.map((log) => [
      log.id,
      `"${new Date(log.createdAt).toISOString()}"`,
      `"${log.actorEmail || 'System Actor'}"`,
      `"${log.action}"`,
      `"${log.entityType || ''}"`,
      `"${log.entityId || ''}"`,
      `"${(log.details || '').replace(/"/g, '""')}"`,
    ])
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `rentwise_audit_log_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    showToast('Audit log CSV exported successfully.')
  }

  const formatAuditActivity = (log: AuditLog) => {
    let title = 'Platform Event'
    let description = log.details || `Entity ${log.entityType || ''} #${log.entityId || ''}`
    let badgeColor = 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20'
    let parsedDetails: any = null

    try {
      if (log.details && (log.details.startsWith('{') || log.details.startsWith('['))) {
        parsedDetails = JSON.parse(log.details)
      }
    } catch {}

    switch (log.action) {
      case 'USER_STATUS_CHANGE':
        title = 'Account Status Changed'
        badgeColor = 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20'
        if (parsedDetails?.newStatus) {
          description = `User account updated to ${parsedDetails.newStatus}. Reason: ${parsedDetails.reason || 'Administrative action'}`
        }
        break
      case 'ROLES_UPDATE':
        title = 'Employee Role Updated'
        badgeColor = 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20'
        if (parsedDetails?.roles) {
          description = `Assigned roles updated to: ${Array.isArray(parsedDetails.roles) ? parsedDetails.roles.join(', ') : parsedDetails.roles}`
        }
        break
      case 'PARTNER_APPROVE':
        title = 'Partner Organization Approved'
        badgeColor = 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
        description = `Partner organization approved and verified. Notes: ${parsedDetails?.notes || 'Application accepted'}`
        break
      case 'PARTNER_REJECT':
        title = 'Partner Organization Rejected'
        badgeColor = 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20'
        description = `Partner application rejected. Feedback: ${parsedDetails?.notes || 'Incomplete documentation'}`
        break
      case 'PARTNER_STATUS_UPDATE':
        title = 'Partner Status Updated'
        badgeColor = 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20'
        description = `Status changed to ${parsedDetails?.newStatus || 'UPDATED'}`
        break
      case 'LISTING_APPROVE':
        title = 'Property Listing Approved'
        badgeColor = 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
        description = `Physical listing #${log.entityId} approved and published to inventory.`
        break
      case 'LISTING_REJECT':
        title = 'Property Listing Rejected'
        badgeColor = 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20'
        description = `Listing #${log.entityId} rejected with moderation notes.`
        break
      case 'TICKET_REASSIGN':
        title = 'Support Case Reassigned'
        badgeColor = 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20'
        description = `Ticket #${log.entityId} reassigned to agent #${parsedDetails?.newAgentId || 'N/A'}`
        break
      case 'TICKET_RESOLVED':
        title = 'Support Case Resolved'
        badgeColor = 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
        description = `Support ticket #${log.entityId} successfully resolved.`
        break
      case 'TICKET_ESCALATED':
        title = 'Support Case Escalated'
        badgeColor = 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20'
        description = `Ticket #${log.entityId} escalated to Support Supervisor.`
        break
      case 'TICKET_REOPENED':
        title = 'Support Case Reopened'
        badgeColor = 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/20'
        description = `Ticket #${log.entityId} reopened by customer.`
        break
      case 'COMPLAINT_CREATED':
        title = 'Complaint Registered'
        badgeColor = 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20'
        description = `Customer formal complaint registered.`
        break
      case 'COMPLAINT_RESOLVED':
        title = 'Complaint Resolved'
        badgeColor = 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
        description = `Complaint record #${log.entityId} formal resolution issued.`
        break
      case 'TICKET_HIDE_RENTER':
      case 'TICKET_HIDE_EMPLOYEE':
      case 'TICKET_ARCHIVE_SUPERVISOR':
        title = 'Support Record Soft-Deleted'
        badgeColor = 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20'
        description = `Record #${log.entityId} archived from portal view.`
        break
      default:
        title = log.action.replace(/_/g, ' ')
        break
    }

    return { title, description, badgeColor, parsedDetails }
  }

  const filteredAdminRecords = adminSupportRecords.filter((t) => {
    if (supportRecordsFilterStatus !== 'ALL' && t.status !== supportRecordsFilterStatus) {
      return false
    }
    if (supportRecordsFilterArchived === 'ARCHIVED_ONLY') {
      const isArchived = Boolean(t.hiddenByRenter || t.hiddenByEmployee || t.archivedBySupervisor)
      if (!isArchived) return false
    } else if (supportRecordsFilterArchived === 'ACTIVE_ONLY') {
      const isArchived = Boolean(t.hiddenByRenter || t.hiddenByEmployee || t.archivedBySupervisor)
      if (isArchived) return false
    } else if (supportRecordsFilterArchived === 'HIDDEN_RENTER') {
      if (!t.hiddenByRenter) return false
    } else if (supportRecordsFilterArchived === 'HIDDEN_EMPLOYEE') {
      if (!t.hiddenByEmployee) return false
    } else if (supportRecordsFilterArchived === 'ARCHIVED_SUPERVISOR') {
      if (!t.archivedBySupervisor) return false
    }
    if (supportRecordsSearch) {
      const q = supportRecordsSearch.toLowerCase()
      const matchNumber = t.ticketNumber?.toLowerCase().includes(q)
      const matchSubject = t.subject?.toLowerCase().includes(q)
      const matchRenter = t.renterName?.toLowerCase().includes(q) || t.renterEmail?.toLowerCase().includes(q)
      const matchAgent = t.assignedAgentName?.toLowerCase().includes(q)
      if (!matchNumber && !matchSubject && !matchRenter && !matchAgent) return false
    }
    return true
  })

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-rose-950 border border-rose-500/50 text-rose-100 px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-rose-400 shrink-0" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Unified Portal Header */}
      <PortalHeader portalType="admin" portalName="Admin Control Center" />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* Navigation Tabs (7 Distinct Sections) */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setSection('dashboard')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                section === 'dashboard'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-md shadow-rose-950/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => setSection('renters')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                section === 'renters'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-md shadow-rose-950/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Renters</span>
            </button>

            <button
              onClick={() => setSection('employees')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                section === 'employees'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-md shadow-rose-950/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
              }`}
            >
              <UserCog className="w-3.5 h-3.5" />
              <span>Employee Workspaces</span>
            </button>

            <button
              onClick={() => setSection('partners')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                section === 'partners'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-md shadow-rose-950/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Partner Orgs</span>
            </button>

            <button
              onClick={() => setSection('listings')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                section === 'listings'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-md shadow-rose-950/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Property Moderation</span>
            </button>

            <button
              onClick={() => setSection('support')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                section === 'support'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-md shadow-rose-950/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
              <span>Support Oversight</span>
            </button>

            <button
              onClick={() => setSection('complaints')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                section === 'complaints'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-md shadow-rose-950/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span>Complaints & Incidents</span>
            </button>

            <button
              onClick={() => setSection('audit')}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                section === 'audit'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-md shadow-rose-950/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" />
              <span>Audit & Analytics</span>
            </button>
          </div>

          <button
            onClick={fetchData}
            disabled={loading}
            className="p-2 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* ========================================================================= */}
        {/* SECTION A: PLATFORM DASHBOARD                                             */}
        {/* ========================================================================= */}
        {section === 'dashboard' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-white">Platform Health & Real-time Operations</h2>
              <p className="text-xs text-slate-400">
                Live database indicators, active inventory metrics, and recent administrative audit stream.
              </p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2 shadow-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold uppercase">Total Renters</span>
                  <Users className="w-4 h-4 text-emerald-400" />
                </div>
                <h3 className="text-2xl font-black text-white">{kpis ? kpis.totalUsers - kpis.totalPartners : '—'}</h3>
                <p className="text-[11px] text-slate-400">Authenticated consumer identities</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2 shadow-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold uppercase">Partner Organizations</span>
                  <Building2 className="w-4 h-4 text-sky-400" />
                </div>
                <h3 className="text-2xl font-black text-white">{kpis ? kpis.totalPartners : '—'}</h3>
                <p className="text-[11px] text-amber-400">
                  {partners.filter((p) => p.verificationStatus === 'PENDING_APPROVAL').length} awaiting verification
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2 shadow-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold uppercase">Active Listings</span>
                  <Layers className="w-4 h-4 text-emerald-400" />
                </div>
                <h3 className="text-2xl font-black text-emerald-400">{kpis ? kpis.activeListings : '—'}</h3>
                <p className="text-[11px] text-amber-400">{kpis ? kpis.inReviewListings : 0} in review queue</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2 shadow-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-xs font-semibold uppercase">Support Desk</span>
                  <Headphones className="w-4 h-4 text-rose-400" />
                </div>
                <h3 className="text-2xl font-black text-rose-400">
                  {supportOverview ? supportOverview.waitingTicketsCount : kpis ? kpis.waitingTickets : 0}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {supportOverview?.openTicketsCount || 0} open tickets · {supportOverview?.onlineAgentsCount || 0} agents online
                </p>
              </div>
            </div>

            {/* Quick Actions & Recent Platform Activities */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Quick Governance</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setSection('employees')}
                    className="w-full text-left p-3 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 transition-colors flex items-center justify-between"
                  >
                    <span className="font-semibold">Provision Employee Account</span>
                    <UserPlus className="w-4 h-4 text-rose-400" />
                  </button>
                  <button
                    onClick={() => {
                      setSection('partners')
                      setPartnerFilter('pending')
                    }}
                    className="w-full text-left p-3 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 transition-colors flex items-center justify-between"
                  >
                    <span className="font-semibold">Review Partner Applications</span>
                    <Building2 className="w-4 h-4 text-sky-400" />
                  </button>
                  <button
                    onClick={() => setSection('listings')}
                    className="w-full text-left p-3 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 transition-colors flex items-center justify-between"
                  >
                    <span className="font-semibold">Moderate In-Review Properties</span>
                    <Layers className="w-4 h-4 text-emerald-400" />
                  </button>
                  <button
                    onClick={() => setSection('support')}
                    className="w-full text-left p-3 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-xs text-slate-200 transition-colors flex items-center justify-between"
                  >
                    <span className="font-semibold">Inspect Support Desk & Escalations</span>
                    <Headphones className="w-4 h-4 text-indigo-400" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                      Recent Administrative Activity
                    </h3>
                    <p className="text-[11px] text-slate-500">Human-readable governance stream & verified audit events</p>
                  </div>
                  <button
                    onClick={() => setSection('audit')}
                    className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline font-bold"
                  >
                    View Full Audit Log →
                  </button>
                </div>

                {auditLogs.length === 0 ? (
                  <p className="text-xs text-slate-400 py-8 text-center">No platform audit logs recorded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                    {auditLogs.slice(0, 6).map((log) => {
                      const activity = formatAuditActivity(log)
                      const isExpanded = expandedLogId === log.id
                      return (
                        <div key={log.id} className="py-3 space-y-2">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${activity.badgeColor}`}>
                                  {activity.title}
                                </span>
                                <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">
                                  {log.actorEmail || 'System Actor'}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                                {activity.description}
                              </p>
                            </div>
                            <div className="flex flex-col items-end gap-1 shrink-0">
                              <span className="text-[10px] font-mono text-slate-400">
                                {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              <button
                                type="button"
                                onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                                className="text-[10px] font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
                              >
                                {isExpanded ? 'Hide Details' : 'View Details'}
                              </button>
                            </div>
                          </div>

                          {/* Expandable Technical Details */}
                          {isExpanded && (
                            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] space-y-2">
                              <div className="grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-400">
                                <div><strong>Audit ID:</strong> #{log.id}</div>
                                <div><strong>Entity:</strong> {log.entityType} #{log.entityId}</div>
                                <div><strong>IP Address:</strong> {log.ipAddress || 'Internal/Session'}</div>
                                <div><strong>Timestamp:</strong> {new Date(log.createdAt).toLocaleString()}</div>
                              </div>
                              {log.details && (
                                <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                                  <span className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                                    Technical Payload (Authorized Admin Inspection):
                                  </span>
                                  <pre className="p-2 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-mono text-[10px] overflow-x-auto">
                                    {log.details}
                                  </pre>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION B: RENTER MANAGEMENT                                              */}
        {/* ========================================================================= */}
        {section === 'renters' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-base font-bold text-white">Renter Management</h2>
                <p className="text-xs text-slate-400">
                  Search and inspect authentic tenant accounts, account status, and associated activity history.
                </p>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={renterSearch}
                  onChange={(e) => setRenterSearch(e.target.value)}
                  placeholder="Search renter name or email..."
                  className="pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500 w-64 transition-colors"
                />
              </div>
            </div>

            {loading ? (
              <div className="py-20 text-center text-slate-500 text-xs">Loading renter directory...</div>
            ) : rentersOnly.length === 0 ? (
              <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400 text-xs">
                No renters match your query.
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm dark:shadow-xl">
                <table className="w-full text-left text-xs text-slate-800 dark:text-slate-300">
                  <thead className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Renter</th>
                      <th className="py-3 px-4">Account Status</th>
                      <th className="py-3 px-4">Role Badge</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {rentersOnly.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-850/50">
                        <td className="py-3 px-4">
                          <div className="font-bold text-white">{r.name}</div>
                          <div className="text-[11px] text-slate-400">{r.email}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              r.isActive
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-red-500/20 text-red-300 border border-red-500/30'
                            }`}
                          >
                            {r.isActive ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                            {r.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                            RENTER
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => handleOpenRenterActivity(r)}
                            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Eye className="w-3 h-3 text-sky-400" />
                            <span>View History</span>
                          </button>
                          <button
                            onClick={() => handleToggleUserStatus(r)}
                            disabled={actionLoading === `status-${r.id}`}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                              r.isActive
                                ? 'bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-800/60'
                                : 'bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/60'
                            }`}
                          >
                            {r.isActive ? 'Suspend' : 'Reactivate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION C: EMPLOYEE WORKSPACES & MANAGEMENT                                */}
        {/* ========================================================================= */}
        {section === 'employees' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-base font-bold text-white">Employee & Operations Workforce</h2>
                <p className="text-xs text-slate-400">
                  Provision new employee accounts and manage RBAC authorities for Support Agents, Supervisors, Verifiers, and Operations Specialists.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={employeeSearch}
                    onChange={(e) => setEmployeeSearch(e.target.value)}
                    placeholder="Search employees..."
                    className="pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500 w-56 transition-colors"
                  />
                </div>
                <button
                  onClick={() => setProvisionModalOpen(true)}
                  className="px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Provision Employee</span>
                </button>
              </div>
            </div>

            {loading ? (
              <div className="py-20 text-center text-slate-500 text-xs">Loading employee registry...</div>
            ) : employeesOnly.length === 0 ? (
              <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400 text-xs">
                No provisioned employees found.
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm dark:shadow-xl">
                <table className="w-full text-left text-xs text-slate-800 dark:text-slate-300">
                  <thead className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-3 px-4">Employee</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Authorized Roles</th>
                      <th className="py-3 px-4 text-right">RBAC Governance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {employeesOnly.map((emp) => (
                      <tr key={emp.id} className="hover:bg-slate-850/50">
                        <td className="py-3 px-4">
                          <div className="font-bold text-white">{emp.name}</div>
                          <div className="text-[11px] text-slate-400">{emp.email}</div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              emp.isActive
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-red-500/20 text-red-300 border border-red-500/30'
                            }`}
                          >
                            {emp.isActive ? <UserCheck className="w-3 h-3" /> : <UserX className="w-3 h-3" />}
                            {emp.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex flex-wrap gap-1">
                            {emp.roles?.map((r) => (
                              <span
                                key={r}
                                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                                  r.includes('ADMIN')
                                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                    : r.includes('SUPERVISOR')
                                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                                    : r.includes('SUPPORT')
                                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                                    : r.includes('VERIFIER')
                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                    : 'bg-slate-800 text-slate-300'
                                }`}
                              >
                                {r.replace('ROLE_', '')}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => handleOpenUserRoles(emp)}
                            className="px-2.5 py-1 bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1"
                          >
                            <Shield className="w-3 h-3 text-rose-400" />
                            <span>Manage Roles</span>
                          </button>
                          <button
                            onClick={() => handleToggleUserStatus(emp)}
                            disabled={actionLoading === `status-${emp.id}`}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                              emp.isActive
                                ? 'bg-red-950/60 hover:bg-red-900 text-red-300 border border-red-800/60'
                                : 'bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/60'
                            }`}
                          >
                            {emp.isActive ? 'Suspend' : 'Reactivate'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION D: PARTNER MANAGEMENT                                             */}
        {/* ========================================================================= */}
        {section === 'partners' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-base font-bold text-white">Partner Organization Management</h2>
                <p className="text-xs text-slate-400">
                  Review partner applications, verify company credentials, and suspend/reactivate partner organizations.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPartnerFilter('pending')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    partnerFilter === 'pending'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-900'
                  }`}
                >
                  Pending Applications
                </button>
                <button
                  onClick={() => setPartnerFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    partnerFilter === 'all'
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-900'
                  }`}
                >
                  All Partner Organizations
                </button>
              </div>
            </div>

            {loading ? (
              <div className="py-20 text-center text-slate-500 text-xs">Loading partner records...</div>
            ) : partners.length === 0 ? (
              <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400 text-xs">
                No partner organizations found in this view.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {partners.map((p) => (
                  <div
                    key={p.id}
                    className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4 hover:border-slate-700 transition-all shadow-md"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-sm text-white">{p.name}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">{p.businessType}</p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.verificationStatus === 'APPROVED'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : p.verificationStatus === 'REJECTED'
                            ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                            : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {p.verificationStatus}
                      </span>
                    </div>

                    <div className="space-y-1 text-xs text-slate-300">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-500" />
                        <span>Operating Cities: {p.operatingCities}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-slate-500" />
                        <span>{p.contactEmail || 'No email provided'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        <span>{p.contactPhone || 'No phone provided'}</span>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center gap-2 border-t border-slate-800">
                      {p.verificationStatus === 'PENDING_APPROVAL' ? (
                        <>
                          <button
                            onClick={() => handleApprovePartner(p.id)}
                            disabled={actionLoading === p.id}
                            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
                          >
                            Approve Application
                          </button>
                          <button
                            onClick={() => handleOpenRejectPartner(p.id)}
                            disabled={actionLoading === p.id}
                            className="flex-1 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 rounded-xl text-xs font-bold transition-all cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => handleTogglePartnerStatus(p.id, p.verificationStatus)}
                          disabled={actionLoading === `partner-${p.id}`}
                          className="w-full py-1.5 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all cursor-pointer"
                        >
                          {p.verificationStatus === 'SUSPENDED' ? 'Reactivate Organization' : 'Suspend Organization'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION E: PROPERTY MODERATION                                            */}
        {/* ========================================================================= */}
        {section === 'listings' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-white">Property Moderation Review Queue</h2>
              <p className="text-xs text-slate-400">
                Inspect submitted listings awaiting public clearance. Approved properties appear instantly in the Renter Portal.
              </p>
            </div>

            {loading ? (
              <div className="py-20 text-center text-slate-500 text-xs">Loading moderation queue...</div>
            ) : reviewListings.length === 0 ? (
              <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-12 text-center text-slate-500 dark:text-slate-400 text-xs">
                No listings awaiting moderation. All partner submissions have been reviewed!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviewListings.map((l) => (
                  <div
                    key={l.id}
                    className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-4 hover:border-slate-700 transition-all shadow-md"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-mono text-xs font-bold text-rose-400">Listing #{l.id}</span>
                        <h3 className="font-bold text-sm text-white mt-1">{l.title}</h3>
                        <p className="text-xs text-slate-400">
                          {l.neighbourhood}, {l.city}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300">
                        {l.publicationStatus || 'IN_REVIEW'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200">
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase font-bold">Monthly Rent</span>
                        <p className="font-bold text-white">₹{l.price?.toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] uppercase font-bold">Room Type</span>
                        <p className="font-bold text-white">{l.roomType}</p>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center gap-2">
                      <button
                        onClick={() => handleApproveListing(l.id)}
                        disabled={actionLoading === l.id}
                        className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
                      >
                        Approve & Publish
                      </button>
                      <button
                        onClick={() => handleOpenRejectListing(l.id)}
                        disabled={actionLoading === l.id}
                        className="flex-1 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION F: SUPPORT OVERSIGHT                                              */}
        {/* ========================================================================= */}
        {section === 'support' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-white">Support Operations Oversight</h2>
              <p className="text-xs text-slate-400">
                Monitor open support requests, unassigned tickets, internal staff escalations, and reassign unresolved cases.
              </p>
            </div>

            {/* Quick Support Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
                <span className="text-xs uppercase font-bold text-slate-400">Waiting For Agent</span>
                <p className="text-2xl font-black text-rose-400 mt-1">
                  {supportOverview?.waitingTicketsCount || 0}
                </p>
                <p className="text-[11px] text-slate-500">Unclaimed incoming requests</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
                <span className="text-xs uppercase font-bold text-slate-400">Total Open Tickets</span>
                <p className="text-2xl font-black text-indigo-400 mt-1">
                  {supportOverview?.openTicketsCount || 0}
                </p>
                <p className="text-[11px] text-slate-500">Active or in-progress</p>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs">
                <span className="text-xs uppercase font-bold text-slate-400">Active Escalations</span>
                <p className="text-2xl font-black text-purple-400 mt-1">
                  {supportOverview?.pendingEscalationsCount || 0}
                </p>
                <p className="text-[11px] text-slate-500">Staff to supervisor/admin escalations</p>
              </div>
            </div>

            {/* Escalations Table */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-purple-400" />
                    <span>Staff Escalation Requests</span>
                  </h3>
                  <p className="text-xs text-slate-400">Cases escalated by support agents requiring higher-level intervention.</p>
                </div>
              </div>

              {(!supportOverview?.escalations || supportOverview.escalations.length === 0) ? (
                <p className="text-xs text-slate-500 py-4 text-center">No active escalations recorded.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-800 dark:text-slate-300">
                    <thead className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">Escalation</th>
                        <th className="py-2.5 px-3">Ticket</th>
                        <th className="py-2.5 px-3">Priority</th>
                        <th className="py-2.5 px-3">Reason & Notes</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {(supportOverview.escalations || []).map((esc: any) => (
                        <tr key={esc.id} className="hover:bg-slate-850/50">
                          <td className="py-2.5 px-3 font-mono text-slate-300">#{esc.id}</td>
                          <td className="py-2.5 px-3 font-mono font-bold text-indigo-400">
                            Ticket #{esc.ticketId}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                esc.priority === 'CRITICAL'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {esc.priority}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-200">{esc.reason}</div>
                            {esc.notes && <div className="text-[11px] text-slate-400 mt-0.5">{esc.notes}</div>}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                esc.status === 'RESOLVED'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-purple-500/20 text-purple-300'
                              }`}
                            >
                              {esc.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            {esc.status !== 'RESOLVED' && (
                              <button
                                onClick={() => handleResolveStaffEscalation(esc.id)}
                                disabled={actionLoading === `esc-${esc.id}`}
                                className="px-2.5 py-1 bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 border border-purple-500/40 rounded-lg text-xs font-semibold cursor-pointer"
                              >
                                Resolve
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Waiting / Open Support Tickets */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Headphones className="w-4 h-4 text-rose-400" />
                    <span>Support Ticket Caseload</span>
                  </h3>
                  <p className="text-xs text-slate-400">View live tenant support tickets and reassign agents where authorized.</p>
                </div>
              </div>

              {(!supportOverview?.waitingTickets || supportOverview.waitingTickets.length === 0) ? (
                <p className="text-xs text-slate-500 py-4 text-center">No waiting support tickets. All queues clear!</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-800 dark:text-slate-300">
                    <thead className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">Ticket #</th>
                        <th className="py-2.5 px-3">Subject & Category</th>
                        <th className="py-2.5 px-3">Assigned Agent</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {(supportOverview.waitingTickets || []).map((t: any) => (
                        <tr key={t.id} className="hover:bg-slate-850/50">
                          <td className="py-2.5 px-3 font-mono font-bold text-white">{t.ticketNumber}</td>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-200">{t.subject}</div>
                            <span className="text-[10px] text-slate-500 uppercase">{t.category}</span>
                          </td>
                          <td className="py-2.5 px-3">
                            {t.assignedAgentName ? (
                              <span className="text-slate-300 font-medium">{t.assignedAgentName}</span>
                            ) : (
                              <span className="text-amber-400 font-semibold italic">Unassigned</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                t.status === 'WAITING_FOR_AGENT'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                  : 'bg-indigo-500/20 text-indigo-300'
                              }`}
                            >
                              {t.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              onClick={() => handleOpenReassign(t.id)}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-semibold cursor-pointer"
                            >
                              Reassign
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Global Support Records & Audit Centre (Requirement 5) */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Shield className="w-4 h-4 text-rose-500" />
                    <span>Global Support Records & Audit Centre</span>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
                      {adminSupportRecords.length} Total
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Immutable master registry across all platform support cases, soft-deleted tenant histories, and staff workspace archives.
                  </p>
                </div>
              </div>

              {/* Filters & Search Controls */}
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={supportRecordsSearch}
                    onChange={(e) => setSupportRecordsSearch(e.target.value)}
                    placeholder="Search by Case ID, renter, agent, subject..."
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                </div>

                <select
                  value={supportRecordsFilterStatus}
                  onChange={(e) => setSupportRecordsFilterStatus(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 cursor-pointer"
                >
                  <option value="ALL">All Case Statuses</option>
                  <option value="WAITING_FOR_AGENT">Waiting for Agent</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="ESCALATED">Escalated</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>

                <select
                  value={supportRecordsFilterArchived}
                  onChange={(e) => setSupportRecordsFilterArchived(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 cursor-pointer"
                >
                  <option value="ALL">All Lifecycles</option>
                  <option value="ACTIVE_ONLY">Active Across All Portals</option>
                  <option value="ARCHIVED_ONLY">Any Soft-Deletion</option>
                  <option value="HIDDEN_RENTER">Archived by Renter</option>
                  <option value="HIDDEN_EMPLOYEE">Removed by Employee</option>
                  <option value="ARCHIVED_SUPERVISOR">Archived by Supervisor</option>
                </select>
              </div>

              {filteredAdminRecords.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-400">
                  No support cases match the specified search or filter criteria.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
                    <thead className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2.5 px-3">Case ID & Subject</th>
                        <th className="py-2.5 px-3">Renter</th>
                        <th className="py-2.5 px-3">Assigned Agent</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Portal Footprint</th>
                        <th className="py-2.5 px-3">Created</th>
                        <th className="py-2.5 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredAdminRecords.map((t) => (
                        <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/50">
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-slate-900 dark:text-white">{t.ticketNumber}</span>
                              <span className="px-1.5 py-0.2 rounded text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium uppercase">
                                {t.category}
                              </span>
                            </div>
                            <div className="text-slate-600 dark:text-slate-300 font-medium truncate max-w-xs mt-0.5">
                              {t.subject}
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-semibold text-slate-900 dark:text-white">{t.renterName}</div>
                            <div className="text-[10px] text-slate-400">{t.renterEmail}</div>
                          </td>
                          <td className="py-2.5 px-3">
                            {t.assignedAgentName ? (
                              <span className="text-slate-800 dark:text-slate-200 font-medium">{t.assignedAgentName}</span>
                            ) : (
                              <span className="text-amber-500 dark:text-amber-400 italic">Unassigned</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                t.status === 'WAITING_FOR_AGENT'
                                  ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20'
                                  : t.status === 'IN_PROGRESS'
                                  ? 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20'
                                  : t.status === 'ESCALATED'
                                  ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20'
                                  : t.status === 'RESOLVED'
                                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20'
                                  : 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border border-slate-500/20'
                              }`}
                            >
                              {t.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex flex-wrap gap-1">
                              {t.hiddenByRenter && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20" title="Renter soft-deleted this ticket">
                                  Archived by Renter
                                </span>
                              )}
                              {t.hiddenByEmployee && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20" title="Employee removed this ticket from workspace">
                                  Removed by Employee
                                </span>
                              )}
                              {t.archivedBySupervisor && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20" title="Supervisor archived this case">
                                  Archived by Supervisor
                                </span>
                              )}
                              {!t.hiddenByRenter && !t.hiddenByEmployee && !t.archivedBySupervisor && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                                  Active in All Portals
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {new Date(t.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleOpenInspection(t)}
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                              <span>Timeline</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* COMPLAINTS & INCIDENTS (ADMIN OVERSIGHT)                                  */}
        {/* ========================================================================= */}
        {section === 'complaints' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-base font-bold text-white">Platform Complaints & Conduct Adjudication</h2>
              <p className="text-xs text-slate-400">
                Review formal tenant complaints, supervisor investigation notes, and staff-flagged customer conduct reports.
              </p>
            </div>

            {/* Block 1: Complaints Desk */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <span>Tenant Complaints Registry ({complaints.length})</span>
                </h3>
              </div>

              {complaints.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500">
                  No complaints filed on platform.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800 font-semibold uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3">Reference</th>
                        <th className="py-2.5 px-3">Renter</th>
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3">Target</th>
                        <th className="py-2.5 px-3">Description</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Supervisor Notes</th>
                        <th className="py-2.5 px-3 text-right">Admin Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {complaints.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-850">
                          <td className="py-2.5 px-3 font-mono font-bold text-amber-400">{c.complaintReference}</td>
                          <td className="py-2.5 px-3">
                            <span className="font-semibold text-white block">{c.renterName}</span>
                            <span className="text-[10px] text-slate-500">{c.renterEmail}</span>
                          </td>
                          <td className="py-2.5 px-3 font-medium">{c.category}</td>
                          <td className="py-2.5 px-3 text-[11px] text-slate-400">{c.targetType}</td>
                          <td className="py-2.5 px-3 max-w-xs truncate">{c.description}</td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                              {c.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-[11px] text-purple-300 max-w-xs truncate">
                            {c.investigationNotes || '—'}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            {c.status !== 'RESOLVED' ? (
                              <div className="flex items-center justify-end gap-1.5">
                                <input
                                  type="text"
                                  placeholder="Resolution findings..."
                                  value={complaintResolveText[c.id] || ''}
                                  onChange={(e) =>
                                    setComplaintResolveText({ ...complaintResolveText, [c.id]: e.target.value })
                                  }
                                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-white placeholder-slate-600 focus:outline-none focus:border-rose-500 w-36"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleAdminResolveComplaint(c.id)}
                                  disabled={actionLoading === `comp-${c.id}`}
                                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs transition-colors shrink-0 cursor-pointer"
                                >
                                  Resolve
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-emerald-400 font-bold">Resolved</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Block 2: Staff Incident Reports & Sanctions */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Shield className="w-4 h-4 text-rose-400" />
                  <span>Customer Conduct Incident Reports ({incidents.length})</span>
                </h3>
              </div>

              {incidents.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500">
                  No conduct incidents reported by staff members.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800 font-semibold uppercase text-[10px] tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3">Incident Ref</th>
                        <th className="py-2.5 px-3">Type</th>
                        <th className="py-2.5 px-3">Reported By</th>
                        <th className="py-2.5 px-3">Subject User</th>
                        <th className="py-2.5 px-3">Severity</th>
                        <th className="py-2.5 px-3">Reason & Evidence</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Adjudication & Sanction</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {incidents.map((inc) => (
                        <tr key={inc.id} className="hover:bg-slate-850">
                          <td className="py-2.5 px-3 font-mono font-bold text-rose-400">{inc.incidentReference}</td>
                          <td className="py-2.5 px-3 font-semibold text-white">{inc.incidentType}</td>
                          <td className="py-2.5 px-3 text-slate-400">{inc.reportedByName}</td>
                          <td className="py-2.5 px-3">
                            <span className="font-bold text-white block">{inc.subjectUserName || 'N/A'}</span>
                            <span className="text-[10px] text-slate-500">{inc.subjectUserEmail}</span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                inc.severity === 'CRITICAL'
                                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {inc.severity}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 max-w-xs">
                            <p className="font-medium text-slate-200 truncate">{inc.reason}</p>
                            {inc.evidence && (
                              <p className="text-[10px] text-slate-500 truncate">{inc.evidence}</p>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300">
                              {inc.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            {inc.status !== 'ACTION_TAKEN' ? (
                              <div className="flex flex-col sm:flex-row items-end sm:items-center justify-end gap-1.5">
                                <select
                                  value={incidentActionSelect[inc.id] || 'FORMAL_ACCOUNT_WARNING'}
                                  onChange={(e) =>
                                    setIncidentActionSelect({
                                      ...incidentActionSelect,
                                      [inc.id]: e.target.value,
                                    })
                                  }
                                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-rose-500"
                                >
                                  <option value="INTERNAL_WARNING">Internal Warning</option>
                                  <option value="FORMAL_ACCOUNT_WARNING">Formal Account Warning</option>
                                  <option value="TEMPORARY_RESTRICTION">Temporary Restriction</option>
                                  <option value="SUSPENSION">Account Suspension</option>
                                  <option value="DEACTIVATION">Account Deactivation</option>
                                  <option value="NO_ACTION">No Action Required</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() => handleAdminTakeIncidentAction(inc.id)}
                                  disabled={actionLoading === `inc-${inc.id}`}
                                  className="px-2.5 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg text-xs transition-colors shrink-0 cursor-pointer"
                                >
                                  Enforce
                                </button>
                              </div>
                            ) : (
                              <div className="text-right">
                                <span className="text-[11px] text-rose-400 font-bold block">{inc.adminAction}</span>
                                <span className="text-[10px] text-slate-500">{inc.adminNotes}</span>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* SECTION G: AUDIT LOGS & PLATFORM ANALYTICS                                */}
        {/* ========================================================================= */}
        {section === 'audit' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ScrollText className="w-4 h-4 text-rose-500" />
                  <span>Platform Audit Trail & Compliance Ledger</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20">
                    {filteredAuditLogs.length} Events
                  </span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Cryptographically tracked administrative, verification, partner onboarding, and role provisioning transactions in Neon PostgreSQL.
                </p>
              </div>

              <button
                type="button"
                onClick={handleExportAuditCsv}
                disabled={filteredAuditLogs.length === 0}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Audit CSV</span>
              </button>
            </div>

            {/* Advanced Audit Filter Bar (Requirement 7) */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
                <Filter className="w-3.5 h-3.5 text-rose-500" />
                <span>Audit Filters & Criteria</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {/* Search */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={auditSearch}
                    onChange={(e) => setAuditSearch(e.target.value)}
                    placeholder="Search keywords..."
                    className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                  />
                </div>

                {/* Action Category */}
                <select
                  value={auditActionFilter}
                  onChange={(e) => setAuditActionFilter(e.target.value)}
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20 cursor-pointer"
                >
                  <option value="ALL">All Action Categories</option>
                  <option value="USER_MANAGEMENT">User Management & Roles</option>
                  <option value="PARTNER">Partner Approvals & Status</option>
                  <option value="LISTING">Listing Moderation</option>
                  <option value="SUPPORT">Support Desk & Escalations</option>
                  <option value="SECURITY">Security & Admin Access</option>
                </select>

                {/* Actor Email */}
                <input
                  type="text"
                  value={auditActorFilter}
                  onChange={(e) => setAuditActorFilter(e.target.value)}
                  placeholder="Filter by actor email..."
                  className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                />

                {/* Start Date */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400">From</span>
                  <input
                    type="date"
                    value={auditStartDate}
                    onChange={(e) => setAuditStartDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-1 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                  />
                </div>

                {/* End Date */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-400">To</span>
                  <input
                    type="date"
                    value={auditEndDate}
                    onChange={(e) => setAuditEndDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-2 py-1 text-xs text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                  />
                </div>
              </div>
            </div>

            {/* Human-Readable Activity Cards Stream (Requirement 7) */}
            {loading ? (
              <div className="py-20 text-center text-slate-400 text-xs">Loading audit records from database...</div>
            ) : filteredAuditLogs.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center text-slate-400 text-xs">
                No audit events match your active filters.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredAuditLogs.map((log) => {
                  const activity = formatAuditActivity(log)
                  const isExpanded = expandedLogId === log.id
                  return (
                    <div
                      key={log.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-2.5"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${activity.badgeColor}`}>
                            {activity.title}
                          </span>
                          <span className="font-semibold text-xs text-slate-900 dark:text-white">
                            by {log.actorEmail || 'System Actor'}
                          </span>
                          {log.entityType && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {log.entityType} #{log.entityId}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-[11px] font-mono text-slate-400">
                            {new Date(log.createdAt).toLocaleString()}
                          </span>
                          <button
                            type="button"
                            onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                            className="text-[11px] font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-0.5 cursor-pointer"
                          >
                            <span>{isExpanded ? 'Hide Payload' : 'Technical Details'}</span>
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Clean human readable description */}
                      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                        {activity.description}
                      </p>

                      {/* Expandable Technical Details with JSON highlighting */}
                      {isExpanded && (
                        <div className="mt-2 p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs font-mono overflow-x-auto animate-in fade-in">
                          <div className="flex items-center justify-between text-slate-400 text-[10px] mb-1.5 pb-1 border-b border-slate-800">
                            <span>RAW TRANSACTION AUDIT PAYLOAD (NEON DB)</span>
                            <span>ACTION: {log.action}</span>
                          </div>
                          <pre className="text-teal-300 text-[11px] leading-relaxed whitespace-pre-wrap">
                            {activity.parsedDetails
                              ? JSON.stringify(activity.parsedDetails, null, 2)
                              : log.details || 'No extended payload'}
                          </pre>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* ========================================================================= */}
      {/* MODALS                                                                    */}
      {/* ========================================================================= */}

      {/* MANAGE ROLES MODAL (Section 4.H) */}
      {selectedUserForRoles && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">Manage Employee Roles</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedUserForRoles.name} ({selectedUserForRoles.email})
                </p>
              </div>
              <button
                onClick={() => setSelectedUserForRoles(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {roleError && (
              <div className="p-3 bg-red-950/60 border border-red-800/80 rounded-xl text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{roleError}</span>
              </div>
            )}

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {ALL_ROLES.map((r) => {
                const isSelected = selectedRoles.includes(r.id)
                // Disallow Super Admin assignment unless user is super admin
                const isSuperAdminDisabled = r.id === 'ROLE_SUPER_ADMIN' && !user?.roles?.includes('ROLE_SUPER_ADMIN')

                return (
                  <div
                    key={r.id}
                    onClick={() => {
                      if (!isSuperAdminDisabled) handleToggleRole(r.id)
                    }}
                    className={`p-3 rounded-xl border transition-all flex items-start gap-3 ${
                      isSuperAdminDisabled
                        ? 'opacity-40 cursor-not-allowed bg-slate-100 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                        : isSelected
                        ? 'bg-rose-950/40 border-rose-500/60 cursor-pointer'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      disabled={isSuperAdminDisabled}
                      onChange={() => {}}
                      className="mt-0.5 rounded text-rose-600 focus:ring-rose-500"
                    />
                    <div>
                      <p className="text-xs font-bold text-white flex items-center gap-2">
                        <span>{r.label}</span>
                        {isSuperAdminDisabled && (
                          <span className="text-[10px] text-slate-500 font-normal">(Requires Super Admin)</span>
                        )}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">{r.desc}</p>
                      <span className="text-[10px] font-mono text-rose-400">{r.id}</span>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setSelectedUserForRoles(null)}
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRoles}
                disabled={selectedRoles.length === 0}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
              >
                Save Roles & Commit Audit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PROVISION EMPLOYEE MODAL (Section 4.C) */}
      {provisionModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleProvisionEmployee}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">Provision New Employee</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Create an authorized staff account with initial credentials and designated operational roles.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProvisionModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {provisionError && (
              <div className="p-3 bg-red-950/60 border border-red-800/80 rounded-xl text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{provisionError}</span>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-300 uppercase">Full Name</label>
              <input
                type="text"
                required
                value={newEmployeeName}
                onChange={(e) => setNewEmployeeName(e.target.value)}
                placeholder="e.g. Priya Sharma"
                className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 uppercase">Corporate Email</label>
              <input
                type="email"
                required
                value={newEmployeeEmail}
                onChange={(e) => setNewEmployeeEmail(e.target.value)}
                placeholder="e.g. priya.support@rentwise.in"
                className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 uppercase">Temporary Password</label>
              <input
                type="password"
                required
                value={newEmployeePassword}
                onChange={(e) => setNewEmployeePassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 uppercase mb-1.5 block">Assign Roles</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {[
                  { id: 'ROLE_SUPPORT_AGENT', label: 'Support Agent' },
                  { id: 'ROLE_SUPPORT_SUPERVISOR', label: 'Support Supervisor' },
                  { id: 'ROLE_PROPERTY_VERIFIER', label: 'Property Verifier' },
                  { id: 'ROLE_OPERATIONS', label: 'Operations Specialist' },
                  { id: 'ROLE_ADMIN', label: 'Administrator' },
                ].map((r) => {
                  const checked = newEmployeeRoles.includes(r.id)
                  return (
                    <label
                      key={r.id}
                      className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                        checked ? 'bg-rose-950/40 border-rose-500/60 text-white' : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          if (checked) {
                            setNewEmployeeRoles(newEmployeeRoles.filter((role) => role !== r.id))
                          } else {
                            setNewEmployeeRoles([...newEmployeeRoles, r.id])
                          }
                        }}
                        className="rounded text-rose-600 focus:ring-rose-500"
                      />
                      <span className="font-semibold text-xs">{r.label}</span>
                    </label>
                  )
                })}
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setProvisionModalOpen(false)}
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
              >
                Provision Account
              </button>
            </div>
          </form>
        </div>
      )}

      {/* RENTER ACTIVITY & HISTORY MODAL (Section 4.B) */}
      {selectedRenterForActivity && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-5 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">Renter Activity & History</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {selectedRenterForActivity.name} ({selectedRenterForActivity.email})
                </p>
              </div>
              <button
                onClick={() => setSelectedRenterForActivity(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingActivity ? (
              <div className="py-12 text-center text-slate-500 text-xs">Loading activity history...</div>
            ) : !renterActivity ? (
              <div className="py-12 text-center text-slate-500 text-xs">No activity records found.</div>
            ) : (
              <div className="space-y-6">
                {/* Support Tickets */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Headphones className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Support Tickets ({renterActivity.supportTickets?.length || renterActivity.tickets?.length || 0})</span>
                  </h4>
                  {(!renterActivity.supportTickets && !renterActivity.tickets) || (renterActivity.supportTickets?.length === 0 && (!renterActivity.tickets || renterActivity.tickets.length === 0)) ? (
                    <p className="text-xs text-slate-500 italic">No support tickets submitted.</p>
                  ) : (
                    <div className="space-y-2">
                      {(renterActivity.supportTickets || renterActivity.tickets || []).map((t: any) => (
                        <div key={t.id} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1 text-slate-800 dark:text-slate-200">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white">{t.ticketNumber}: {t.subject}</span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/20 text-indigo-300">
                              {t.status}
                            </span>
                          </div>
                          <p className="text-slate-400 text-[11px]">{t.initialSummary || t.description || 'No summary'}</p>
                          <span className="text-[10px] text-slate-500 block">
                            Created: {new Date(t.createdAt).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Property Enquiries */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-sky-400" />
                    <span>Property Inquiries ({renterActivity.enquiries?.length || 0})</span>
                  </h4>
                  {renterActivity.enquiries?.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">No partner enquiries initiated.</p>
                  ) : (
                    <div className="space-y-2">
                      {renterActivity.enquiries?.map((enq) => (
                        <div key={enq.id} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1 text-slate-800 dark:text-slate-200">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white">Listing #{enq.listingId}</span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/20 text-sky-300">
                              {enq.status || 'SENT'}
                            </span>
                          </div>
                          <p className="text-slate-400 text-[11px]">{enq.message}</p>
                          <span className="text-[10px] text-slate-500 block">
                            Sent: {new Date(enq.createdAt).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Scheduled Visits */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Scheduled Apartment Visits ({renterActivity.visits?.length || 0})</span>
                  </h4>
                  {renterActivity.visits?.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">No property visits booked.</p>
                  ) : (
                    <div className="space-y-2">
                      {renterActivity.visits?.map((v) => (
                        <div key={v.id} className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-xs space-y-1 text-slate-800 dark:text-slate-200">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-white">Listing #{v.listingId}</span>
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                              {v.status || 'PENDING'}
                            </span>
                          </div>
                          <p className="text-slate-400 text-[11px]">Preferred Time: {v.scheduledDate || v.preferredTime || 'Not specified'}</p>
                          <span className="text-[10px] text-slate-500 block">
                            Booked: {new Date(v.createdAt).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-800">
              <button
                onClick={() => setSelectedRenterForActivity(null)}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close History
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECT PARTNER MODAL (Section 4.D) */}
      {rejectPartnerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Reject Partner Application</h3>
            <p className="text-xs text-slate-400">
              Provide specific feedback on missing verification credentials.
            </p>
            <textarea
              rows={3}
              value={partnerRejectReason}
              onChange={(e) => setPartnerRejectReason(e.target.value)}
              placeholder="e.g. GSTIN could not be validated against GST portal records."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setRejectPartnerModalOpen(false)}
                className="flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRejectPartner}
                className="flex-1 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REJECT LISTING MODAL (Section 4.E) */}
      {rejectListingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Reject Listing #{selectedListingId}</h3>
            <p className="text-xs text-slate-400">
              Provide feedback for the landlord explaining the moderation rejection reason.
            </p>
            <textarea
              rows={3}
              value={listingRejectReason}
              onChange={(e) => setListingRejectReason(e.target.value)}
              placeholder="e.g. Rental pricing exceeds locality benchmark by over 150% without premium justification."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setRejectListingModalOpen(false)}
                className="flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRejectListing}
                disabled={!listingRejectReason.trim()}
                className="flex-1 py-2 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REASSIGN SUPPORT TICKET MODAL (Section 4.F) */}
      {reassignModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white">Reassign Ticket #{selectedTicketId}</h3>
            <p className="text-xs text-slate-400">
              Select an authorized support agent or operations employee to take ownership of this ticket.
            </p>

            <div>
              <label className="text-xs font-bold text-slate-300 uppercase">Target Agent</label>
              <select
                value={selectedReassignAgentId}
                onChange={(e) => setSelectedReassignAgentId(Number(e.target.value))}
                className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
              >
                {usersList
                  .filter((u) => u.roles.some((r) => r.includes('SUPPORT') || r.includes('OPERATIONS') || r.includes('ADMIN')))
                  .map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name} ({agent.email}) - {agent.roles.map((r) => r.replace('ROLE_', '')).join(', ')}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 uppercase">Supervisor Handover Note</label>
              <textarea
                rows={2}
                value={reassignNote}
                onChange={(e) => setReassignNote(e.target.value)}
                placeholder="e.g. High priority tenant dispute. Escalated to senior agent."
                className="mt-1 w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setReassignModalOpen(false)}
                className="flex-1 py-2 bg-slate-800 text-slate-300 rounded-xl text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReassign}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
              >
                Confirm Reassignment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CASE INSPECTION & CONVERSATION TIMELINE MODAL (Requirement 5) */}
      {selectedRecordForInspection && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3 shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-rose-600 dark:text-rose-400">
                    {selectedRecordForInspection.ticketNumber}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {selectedRecordForInspection.category}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      selectedRecordForInspection.status === 'RESOLVED'
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20'
                        : selectedRecordForInspection.status === 'ESCALATED'
                        ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20'
                        : 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20'
                    }`}
                  >
                    {selectedRecordForInspection.status}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                  {selectedRecordForInspection.subject}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecordForInspection(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Metadata Summary Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 dark:bg-slate-950 p-3 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs shrink-0">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Renter</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">
                  {selectedRecordForInspection.renterName}
                </span>
                <span className="text-[10px] text-slate-500 truncate block">
                  {selectedRecordForInspection.renterEmail}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Assigned Staff</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {selectedRecordForInspection.assignedAgentName || 'Unassigned'}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Created At</span>
                <span className="text-slate-700 dark:text-slate-300 font-mono text-[11px]">
                  {new Date(selectedRecordForInspection.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-bold block">Resolved At</span>
                <span className="text-slate-700 dark:text-slate-300 font-mono text-[11px]">
                  {selectedRecordForInspection.resolvedAt
                    ? new Date(selectedRecordForInspection.resolvedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
                    : 'Unresolved'}
                </span>
              </div>
            </div>

            {/* Visibility Footprint Badge Bar */}
            <div className="flex flex-wrap items-center gap-2 text-xs shrink-0 bg-slate-100/60 dark:bg-slate-800/40 px-3 py-2 rounded-xl">
              <span className="font-bold text-slate-600 dark:text-slate-400 text-[11px]">Portal Visibility:</span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                selectedRecordForInspection.hiddenByRenter
                  ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                  : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              }`}>
                Renter: {selectedRecordForInspection.hiddenByRenter ? 'Archived (Hidden)' : 'Active'}
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                selectedRecordForInspection.hiddenByEmployee
                  ? 'bg-purple-500/20 text-purple-700 dark:text-purple-300 border border-purple-500/30'
                  : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              }`}>
                Employee: {selectedRecordForInspection.hiddenByEmployee ? 'Removed from Workspace' : 'Active'}
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                selectedRecordForInspection.archivedBySupervisor
                  ? 'bg-blue-500/20 text-blue-700 dark:text-blue-300 border border-blue-500/30'
                  : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              }`}>
                Supervisor: {selectedRecordForInspection.archivedBySupervisor ? 'Archived' : 'Active'}
              </span>
            </div>

            {/* Resolution or Escalation notes if present */}
            {selectedRecordForInspection.resolutionSummary && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 text-xs text-emerald-900 dark:text-emerald-200 shrink-0">
                <span className="font-bold block mb-0.5">Final Resolution Summary:</span>
                {selectedRecordForInspection.resolutionSummary}
              </div>
            )}

            {/* Conversation Timeline */}
            <div className="flex-1 overflow-y-auto space-y-3 p-3 bg-slate-50 dark:bg-slate-950/80 rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                <span className="font-bold text-rose-600 dark:text-rose-400 block mb-0.5">Initial Problem Summary:</span>
                {selectedRecordForInspection.initialSummary}
              </div>

              {loadingInspectionMessages ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  Loading verified chat timeline from database...
                </div>
              ) : inspectionMessages.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No interactive chat messages logged in this record.
                </div>
              ) : (
                inspectionMessages.map((m: SupportMessage) => {
                  const isRenter = m.senderRole === 'RENTER'
                  return (
                    <div
                      key={m.id || m.clientMessageId}
                      className={`flex flex-col ${isRenter ? 'items-start' : 'items-end'}`}
                    >
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-0.5">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">{m.senderName}</span>
                        <span className="px-1.5 py-0.2 rounded text-[9px] bg-slate-200 dark:bg-slate-800 font-mono text-slate-700 dark:text-slate-300">
                          {m.senderRole}
                        </span>
                        <span>•</span>
                        <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      <div
                        className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                          isRenter
                            ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 shadow-xs'
                            : 'bg-rose-600 text-white shadow-xs'
                        }`}
                      >
                        {m.messageText}
                      </div>
                    </div>
                  )
                })
              )}
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedRecordForInspection(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Close Audit Inspection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboardPage
