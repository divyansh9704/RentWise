import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Headphones,
  ShieldCheck,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Building,
  RefreshCw,
  X,
  Send,
  MessageSquare,
  Bot,
  User,
  Shield,
  AlertCircle,
  Flag,
  RotateCcw,
  Sparkles,
  Archive,
  EyeOff,
  Trash2,
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import {
  getUnassignedSupportQueue,
  getEscalatedSupportQueue,
  getMyAssignedSupportTickets,
  claimSupportTicket,
  releaseSupportTicket,
  resolveSupportTicket,
  addSupportTicketNote,
  getSupportTicketNotes,
  getSupportMessages,
  sendSupportMessage,
  escalateTicket,
  takeoverSupportTicket,
  hideSupportTicketForEmployee,
  archiveSupportTicketForSupervisor,
  getAllComplaints,
  investigateComplaint,
  escalateComplaintToAdmin,
  resolveComplaint,
  archiveComplaintForSupervisor,
  createIncidentReport,
  SupportTicket,
  TicketNote,
  SupportMessageDto,
  SupportComplaint,
} from '../../api/support'
import {
  getListingReviewQueue,
  approveListing,
  rejectListing,
  getPendingPartners,
  approvePartner,
  rejectPartner,
} from '../../api/admin'
import { useNativeSocket } from '../../hooks/useNativeSocket'
import type { Listing, PartnerOrgResponse } from '../../types'
import PortalHeader from '../../components/common/PortalHeader'
import { QUICK_REPLIES } from '../../utils/quickReplies'

type ActiveTab = 'support' | 'supervisor' | 'verifier' | 'operations'

export const EmployeeDashboardPage: React.FC = () => {
  const { user, isAuthenticated } = useAuthStore()
  const navigate = useNavigate()

  const userRoles = user?.roles || []
  const isSupervisorOrAdmin = userRoles.some((r) =>
    ['ROLE_SUPPORT_SUPERVISOR', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN'].includes(r)
  )

  const [activeTab, setActiveTab] = useState<ActiveTab>('support')
  const [supportSubTab, setSupportSubTab] = useState<'queue' | 'my-tickets'>('queue')

  // Support Desk state
  const [queue, setQueue] = useState<SupportTicket[]>([])
  const [myTickets, setMyTickets] = useState<SupportTicket[]>([])
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null)
  const [ticketNotes, setTicketNotes] = useState<TicketNote[]>([])
  const [newNoteText, setNewNoteText] = useState('')
  const [isInternalNote, setIsInternalNote] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  // Two-way Live Chat state
  const [chatMessages, setChatMessages] = useState<SupportMessageDto[]>([])
  const [chatInput, setChatInput] = useState('')
  const [sendingMessage, setSendingMessage] = useState(false)
  const [isTypingRemote, setIsTypingRemote] = useState(false)
  const [showAiTranscript, setShowAiTranscript] = useState(false)
  const [activeTicketPane, setActiveTicketPane] = useState<'chat' | 'notes'>('chat')
  const chatBottomRef = useRef<HTMLDivElement | null>(null)
  const typingTimerRef = useRef<any>(null)

  // Modals state
  const [resolveModalOpen, setResolveModalOpen] = useState(false)
  const [resolutionSummary, setResolutionSummary] = useState('')

  const [escalateModalOpen, setEscalateModalOpen] = useState(false)
  const [escalateReason, setEscalateReason] = useState('POLICY_EXCEPTION')
  const [escalatePriority, setEscalatePriority] = useState('HIGH')
  const [escalateNotes, setEscalateNotes] = useState('')
  const [escalateSubmitting, setEscalateSubmitting] = useState(false)

  const [flagConductModalOpen, setFlagConductModalOpen] = useState(false)
  const [conductType, setConductType] = useState('HARASSMENT')
  const [conductSeverity, setConductSeverity] = useState('HIGH')
  const [conductReason, setConductReason] = useState('')
  const [conductEvidence, setConductEvidence] = useState('')
  const [flagSubmitting, setFlagSubmitting] = useState(false)

  // Supervisor tab state
  const [escalatedTickets, setEscalatedTickets] = useState<SupportTicket[]>([])
  const [complaintsList, setComplaintsList] = useState<SupportComplaint[]>([])
  const [selectedComplaint, setSelectedComplaint] = useState<SupportComplaint | null>(null)
  const [complaintNotes, setComplaintNotes] = useState('')
  const [complaintRenterUpdate, setComplaintRenterUpdate] = useState('')
  const [complaintActionLoading, setComplaintActionLoading] = useState(false)

  // Property Verifier state
  const [listingsQueue, setListingsQueue] = useState<Listing[]>([])
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false)
  const [checklist, setChecklist] = useState({
    titleDocs: false,
    photosMatch: false,
    amenitiesVerified: false,
    depositTermsChecked: false,
    geocodingValid: false,
  })

  // Operations / Partner state
  const [pendingPartners, setPendingPartners] = useState<PartnerOrgResponse[]>([])
  const [loading, setLoading] = useState(false)

  // WebSocket for Live Queue Alerts & Live Chat
  const { connected, sendCommand, addListener } = useNativeSocket()

  // Verify authorization
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/employee/login')
      return
    }
    const hasEmployeeRole = userRoles.some((r) =>
      ['ROLE_SUPPORT_AGENT', 'ROLE_SUPPORT_SUPERVISOR', 'ROLE_PROPERTY_VERIFIER', 'ROLE_OPERATIONS', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN'].includes(r)
    )
    if (!hasEmployeeRole) {
      navigate('/')
    }
  }, [isAuthenticated, userRoles, navigate])

  // WebSocket event listeners
  useEffect(() => {
    const unsubAlert = addListener('EVT_SUPPORT_TICKET_ALERT', () => {
      loadSupportData()
    })
    const unsubClaimed = addListener('EVT_TICKET_CLAIMED', () => {
      loadSupportData()
    })
    const unsubChat = addListener('EVT_SUPPORT_MESSAGE', (msg: any) => {
      if (selectedTicket && msg.ticketId === selectedTicket.id) {
        setChatMessages((prev) => {
          if (
            prev.some(
              (m) =>
                (msg.id && m.id === msg.id) ||
                (msg.clientMessageId && m.clientMessageId === msg.clientMessageId)
            )
          ) {
            return prev
          }
          return [...prev, msg]
        })
      }
    })
    const unsubTyping = addListener('EVT_SUPPORT_TYPING', (payload: any) => {
      if (selectedTicket && payload.ticketId === selectedTicket.id && payload.userId !== user?.id) {
        setIsTypingRemote(Boolean(payload.isTyping))
      }
    })
    const unsubEscalated = addListener('EVT_TICKET_ESCALATED', () => {
      loadSupportData()
      if (isSupervisorOrAdmin) {
        loadSupervisorData()
      }
    })

    return () => {
      unsubAlert()
      unsubClaimed()
      unsubChat()
      unsubTyping()
      unsubEscalated()
    }
  }, [addListener, selectedTicket, isSupervisorOrAdmin, user])

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [chatMessages])

  // Initial data loading
  useEffect(() => {
    if (activeTab === 'support') loadSupportData()
    if (activeTab === 'supervisor' && isSupervisorOrAdmin) loadSupervisorData()
    if (activeTab === 'verifier') loadVerifierData()
    if (activeTab === 'operations') loadOperationsData()
  }, [activeTab, isSupervisorOrAdmin])

  const loadSupportData = async () => {
    try {
      setLoading(true)
      const [q, my] = await Promise.all([
        getUnassignedSupportQueue(),
        getMyAssignedSupportTickets(),
      ])
      setQueue(q)
      setMyTickets(my)
      if (selectedTicket) {
        const refreshed = my.find((t) => t.id === selectedTicket.id) || q.find((t) => t.id === selectedTicket.id)
        if (refreshed) setSelectedTicket(refreshed)
      }
    } catch (err) {
      console.error('Failed to load support tickets', err)
    } finally {
      setLoading(false)
    }
  }

  const loadSupervisorData = async () => {
    try {
      const [esc, comps] = await Promise.all([
        getEscalatedSupportQueue(),
        getAllComplaints(),
      ])
      setEscalatedTickets(esc)
      setComplaintsList(comps)
    } catch (err) {
      console.error('Failed to load supervisor data', err)
    }
  }

  const loadVerifierData = async () => {
    try {
      setLoading(true)
      const res = await getListingReviewQueue(0, 50)
      setListingsQueue(res.content)
      if (res.content.length > 0 && !selectedListing) {
        setSelectedListing(res.content[0])
      }
    } catch (err) {
      console.error('Failed to load verifier queue', err)
    } finally {
      setLoading(false)
    }
  }

  const loadOperationsData = async () => {
    try {
      setLoading(true)
      const partners = await getPendingPartners()
      setPendingPartners(partners)
    } catch (err) {
      console.error('Failed to load operations data', err)
    } finally {
      setLoading(false)
    }
  }

  // Claim Ticket (Atomic)
  const handleClaimTicket = async (ticketId: number) => {
    try {
      setActionLoading(true)
      const claimed = await claimSupportTicket(ticketId)
      setStatusMessage(`Ticket ${claimed.ticketNumber} successfully claimed!`)
      setSelectedTicket(claimed)
      setSupportSubTab('my-tickets')
      await loadSupportData()
      await selectTicketForWorkspace(claimed)
    } catch (err: any) {
      setStatusMessage(err.response?.data?.message || 'Failed to claim ticket. It may have been picked up.')
    } finally {
      setActionLoading(false)
    }
  }

  // Release Ticket
  const handleReleaseTicket = async (ticketId: number) => {
    try {
      setActionLoading(true)
      await releaseSupportTicket(ticketId)
      setStatusMessage('Ticket released back to unassigned queue.')
      setSelectedTicket(null)
      await loadSupportData()
    } catch (err: any) {
      setStatusMessage(err.response?.data?.message || 'Failed to release ticket.')
    } finally {
      setActionLoading(false)
    }
  }

  // Supervisor Takeover
  const handleTakeoverTicket = async (ticketId: number) => {
    try {
      setActionLoading(true)
      const taken = await takeoverSupportTicket(ticketId)
      setStatusMessage(`Supervisor takeover active on ticket ${taken.ticketNumber}!`)
      setSelectedTicket(taken)
      setActiveTab('support')
      setSupportSubTab('my-tickets')
      await loadSupportData()
      await selectTicketForWorkspace(taken)
    } catch (err: any) {
      setStatusMessage(err.response?.data?.message || 'Failed to take over ticket.')
    } finally {
      setActionLoading(false)
    }
  }

  // Resolve Ticket
  const handleConfirmResolve = async () => {
    if (!selectedTicket) return
    try {
      setActionLoading(true)
      const resolved = await resolveSupportTicket(selectedTicket.id, resolutionSummary || 'Resolved by support agent')
      setStatusMessage(`Ticket #${resolved.ticketNumber} marked as RESOLVED.`)
      setResolveModalOpen(false)
      setResolutionSummary('')
      await loadSupportData()
      setSelectedTicket(resolved)
    } catch (err: any) {
      setStatusMessage(err.response?.data?.message || 'Failed to resolve ticket.')
    } finally {
      setActionLoading(false)
    }
  }

  // Select Ticket for Workspace & load history
  const selectTicketForWorkspace = async (ticket: SupportTicket) => {
    setSelectedTicket(ticket)
    try {
      const [notes, msgs] = await Promise.all([
        getSupportTicketNotes(ticket.id).catch(() => []),
        getSupportMessages(ticket.id).catch(() => []),
      ])
      setTicketNotes(notes)
      setChatMessages(msgs)
    } catch (err) {
      console.error('Error fetching ticket data:', err)
    }
  }

  // Typing Handler
  const handleChatInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setChatInput(e.target.value)
    if (connected && selectedTicket) {
      sendCommand('CMD_SUPPORT_TYPING', { ticketId: selectedTicket.id, isTyping: true })
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
      typingTimerRef.current = setTimeout(() => {
        sendCommand('CMD_SUPPORT_TYPING', { ticketId: selectedTicket.id, isTyping: false })
      }, 2500)
    }
  }

  // Send Message with strict clientMessageId deduplication
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTicket || !chatInput.trim() || sendingMessage) return
    const textToSend = chatInput.trim()
    const clientMessageId = `agent-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
    setChatInput('')
    setSendingMessage(true)

    if (connected) {
      sendCommand('CMD_SUPPORT_TYPING', { ticketId: selectedTicket.id, isTyping: false })
    }

    try {
      const sent = await sendSupportMessage(selectedTicket.id, textToSend, clientMessageId)
      setChatMessages((prev) => {
        if (
          prev.some(
            (m) =>
              (sent.id && m.id === sent.id) ||
              (clientMessageId && m.clientMessageId === clientMessageId)
          )
        ) {
          return prev
        }
        return [...prev, sent]
      })
    } catch (err) {
      console.error('Failed to send live message', err)
      setStatusMessage('Failed to deliver message.')
    } finally {
      setSendingMessage(false)
    }
  }

  const applyQuickReply = (text: string) => {
    setChatInput(text)
  }

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTicket || !newNoteText.trim()) return
    try {
      setActionLoading(true)
      await addSupportTicketNote(selectedTicket.id, newNoteText, isInternalNote)
      setNewNoteText('')
      const notes = await getSupportTicketNotes(selectedTicket.id)
      setTicketNotes(notes)
    } catch (err) {
      console.error('Failed to add note', err)
    } finally {
      setActionLoading(false)
    }
  }

  // Escalate to Supervisor
  const handleEscalateSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTicket) return
    setEscalateSubmitting(true)
    try {
      await escalateTicket(selectedTicket.id, {
        reason: escalateReason,
        priority: escalatePriority,
        supervisorNotes: escalateNotes,
      })
      setStatusMessage(`Ticket #${selectedTicket.ticketNumber} escalated to Supervisor.`)
      setEscalateModalOpen(false)
      setEscalateNotes('')
      setSelectedTicket(null)
      await loadSupportData()
    } catch (err: any) {
      setStatusMessage(err.response?.data?.message || 'Failed to escalate ticket.')
    } finally {
      setEscalateSubmitting(false)
    }
  }

  // Flag Customer Conduct
  const handleFlagConductSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTicket || !conductReason.trim() || flagSubmitting) return
    setFlagSubmitting(true)
    try {
      await createIncidentReport({
        incidentType: 'CUSTOMER_CONDUCT',
        subjectUserId: selectedTicket.renterId,
        relatedTicketId: selectedTicket.id,
        severity: conductSeverity,
        reason: conductReason,
        evidence: conductEvidence || `Case: ${selectedTicket.ticketNumber} | Last agent message log`,
      })
      setStatusMessage(`Incident report logged for Admin adjudication.`)
      setFlagConductModalOpen(false)
      setConductReason('')
      setConductEvidence('')
    } catch (err: any) {
      setStatusMessage(err.response?.data?.message || 'Failed to log conduct report.')
    } finally {
      setFlagSubmitting(false)
    }
  }

  // Supervisor actions on complaints
  const handleInvestigateComplaint = async (cId: number) => {
    if (!complaintNotes.trim() && !complaintRenterUpdate.trim()) return
    setComplaintActionLoading(true)
    try {
      await investigateComplaint(cId, complaintNotes, 'UNDER_REVIEW', complaintRenterUpdate)
      setStatusMessage(`Complaint #${cId} updated with supervisor investigation and customer notes.`)
      setComplaintNotes('')
      setComplaintRenterUpdate('')
      await loadSupervisorData()
    } catch (err) {
      console.error('Failed to record investigation notes', err)
    } finally {
      setComplaintActionLoading(false)
    }
  }

  const handleEscalateComplaintAdmin = async (cId: number) => {
    setComplaintActionLoading(true)
    try {
      await escalateComplaintToAdmin(cId, complaintNotes || 'Requires executive administrative sanction')
      setStatusMessage(`Complaint #${cId} escalated to Admin Control Center.`)
      setComplaintNotes('')
      setComplaintRenterUpdate('')
      await loadSupervisorData()
    } catch (err) {
      console.error('Failed to escalate complaint', err)
    } finally {
      setComplaintActionLoading(false)
    }
  }

  const handleResolveComplaintAction = async (cId: number) => {
    if (!complaintNotes.trim()) return
    setComplaintActionLoading(true)
    try {
      await resolveComplaint(cId, complaintNotes)
      setStatusMessage(`Complaint #${cId} marked as RESOLVED.`)
      setComplaintNotes('')
      setComplaintRenterUpdate('')
      await loadSupervisorData()
    } catch (err) {
      console.error('Failed to resolve complaint', err)
    } finally {
      setComplaintActionLoading(false)
    }
  }

  // Soft Deletion Handlers (Employee & Supervisor)
  const handleHideTicketEmployee = async (ticketId: number) => {
    try {
      await hideSupportTicketForEmployee(ticketId)
      setMyTickets((prev) => prev.filter((t) => t.id !== ticketId))
      if (selectedTicket?.id === ticketId) {
        const remaining = myTickets.filter((t) => t.id !== ticketId)
        setSelectedTicket(remaining.length > 0 ? remaining[0] : null)
      }
      setStatusMessage(`Ticket #${ticketId} removed from your active workspace.`)
      await loadSupportData()
    } catch (err) {
      console.error('Failed to hide ticket from workspace', err)
    }
  }

  const handleArchiveTicketSupervisor = async (ticketId: number) => {
    try {
      await archiveSupportTicketForSupervisor(ticketId)
      setEscalatedTickets((prev) => prev.filter((t) => t.id !== ticketId))
      setStatusMessage(`Escalated case #${ticketId} archived from supervisor view.`)
      await loadSupervisorData()
    } catch (err) {
      console.error('Failed to archive ticket', err)
    }
  }

  const handleArchiveComplaintSupervisor = async (complaintId: number) => {
    try {
      await archiveComplaintForSupervisor(complaintId)
      setComplaintsList((prev) => prev.filter((c) => c.id !== complaintId))
      setStatusMessage(`Complaint #${complaintId} archived from supervisor view.`)
      await loadSupervisorData()
    } catch (err) {
      console.error('Failed to archive complaint', err)
    }
  }

  // Verifier Actions
  const handleApproveListing = async (listingId: number) => {
    try {
      setActionLoading(true)
      await approveListing(listingId)
      setStatusMessage(`Listing #${listingId} approved and published!`)
      setSelectedListing(null)
      resetChecklist()
      await loadVerifierData()
    } catch (err: any) {
      setStatusMessage(err.response?.data?.message || 'Failed to approve listing.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleRejectListing = async () => {
    if (!selectedListing || !rejectReason.trim()) return
    try {
      setActionLoading(true)
      await rejectListing(selectedListing.id, rejectReason)
      setStatusMessage(`Listing #${selectedListing.id} rejected with feedback.`)
      setIsRejectModalOpen(false)
      setRejectReason('')
      setSelectedListing(null)
      resetChecklist()
      await loadVerifierData()
    } catch (err: any) {
      setStatusMessage(err.response?.data?.message || 'Failed to reject listing.')
    } finally {
      setActionLoading(false)
    }
  }

  const resetChecklist = () => {
    setChecklist({
      titleDocs: false,
      photosMatch: false,
      amenitiesVerified: false,
      depositTermsChecked: false,
      geocodingValid: false,
    })
  }

  const allChecksPassed = Object.values(checklist).every(Boolean)

  // Operations Actions
  const handleApprovePartner = async (orgId: number) => {
    try {
      setActionLoading(true)
      await approvePartner(orgId, 'Verified and approved by Operations Desk')
      setStatusMessage(`Partner Organization #${orgId} verified successfully!`)
      await loadOperationsData()
    } catch (err: any) {
      setStatusMessage(err.response?.data?.message || 'Failed to approve partner.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleRejectPartner = async (orgId: number) => {
    try {
      setActionLoading(true)
      await rejectPartner(orgId, 'Incomplete verification documents')
      setStatusMessage(`Partner Organization #${orgId} rejected.`)
      await loadOperationsData()
    } catch (err: any) {
      setStatusMessage(err.response?.data?.message || 'Failed to reject partner.')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Standardized Portal Header */}
      <PortalHeader portalType="employee" portalName="Employee & Operations Desk" />

      {/* Status Alert Notification */}
      {statusMessage && (
        <div className="bg-teal-950 border-b border-teal-800 text-teal-200 px-6 py-2.5 flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-teal-400" />
            <span>{statusMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-teal-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Workspace Navigation Sub-Bar */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-2.5 flex items-center justify-between text-slate-800 dark:text-slate-100 overflow-x-auto">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('support')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'support'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Headphones className="w-3.5 h-3.5" />
            <span>Support Desk & Live Chat</span>
            {queue.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-slate-950 font-black animate-pulse">
                {queue.length} waiting
              </span>
            )}
          </button>

          {isSupervisorOrAdmin && (
            <button
              type="button"
              onClick={() => setActiveTab('supervisor')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'supervisor'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Shield className="w-3.5 h-3.5 text-purple-400" />
              <span>Supervisor Oversight & Escalations</span>
              {escalatedTickets.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-purple-600 text-white font-black">
                  {escalatedTickets.length}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveTab('verifier')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'verifier'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Listing Verification</span>
            {listingsQueue.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-teal-500/20 text-teal-300 font-bold">
                {listingsQueue.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('operations')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'operations'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            <span>Partner Approvals</span>
            {pendingPartners.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500/20 text-amber-300 font-bold">
                {pendingPartners.length}
              </span>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (activeTab === 'support') loadSupportData()
            if (activeTab === 'supervisor') loadSupervisorData()
            if (activeTab === 'verifier') loadVerifierData()
            if (activeTab === 'operations') loadOperationsData()
          }}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white px-2.5 py-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Sync Workspace</span>
        </button>
      </div>

      {/* Main Workspace Body */}
      <div className="flex-1 p-6 max-w-7xl w-full mx-auto">
        {/* ================= 1. SUPPORT DESK & 2-WAY LIVE CHAT ================= */}
        {activeTab === 'support' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-170px)] min-h-[600px]">
            {/* Left Queue & Assigned Column */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden shadow-xs">
              {/* Sub-Tabs: Unassigned Queue vs My Tickets */}
              <div className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 flex items-center justify-between">
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setSupportSubTab('queue')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      supportSubTab === 'queue'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>Incoming Queue</span>
                    {queue.length > 0 && (
                      <span className="px-1.5 py-0.2 rounded bg-amber-500 text-slate-950 font-black text-[10px]">
                        {queue.length}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSupportSubTab('my-tickets')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                      supportSubTab === 'my-tickets'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <span>My Assigned</span>
                    <span className="text-[10px] text-slate-400">({myTickets.length})</span>
                  </button>
                </div>
              </div>

              {/* Tickets List */}
              <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 p-2 space-y-1">
                {supportSubTab === 'queue' ? (
                  queue.length === 0 ? (
                    <div className="text-center py-16 text-xs text-slate-500">
                      No tickets currently waiting in queue.
                    </div>
                  ) : (
                    queue.map((t) => (
                      <div
                        key={t.id}
                        className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-indigo-500/40 transition-all flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-amber-400">{t.ticketNumber}</span>
                          <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                            {t.category}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-white line-clamp-1">{t.subject}</div>
                        <div className="text-[11px] text-slate-400 line-clamp-2">{t.initialSummary}</div>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] text-slate-500">Renter: {t.renterName}</span>
                          <button
                            type="button"
                            onClick={() => handleClaimTicket(t.id)}
                            disabled={actionLoading}
                            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer"
                          >
                            Claim Ticket
                          </button>
                        </div>
                      </div>
                    ))
                  )
                ) : myTickets.length === 0 ? (
                  <div className="text-center py-16 text-xs text-slate-500">
                    You have no active claimed tickets. Claim tickets from the Incoming Queue.
                  </div>
                ) : (
                  myTickets.map((t) => {
                    const isSelected = selectedTicket?.id === t.id
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => selectTicketForWorkspace(t)}
                        className={`w-full text-left p-3 rounded-xl transition-all cursor-pointer flex flex-col gap-2 ${
                          isSelected
                            ? 'bg-indigo-600/15 border border-indigo-500/40'
                            : 'hover:bg-slate-800/60 border border-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-indigo-400">{t.ticketNumber}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                            {t.status}
                          </span>
                        </div>
                        <div className="text-xs font-bold text-white line-clamp-1">{t.subject}</div>
                        <div className="text-[11px] text-slate-400">Renter: {t.renterName}</div>
                      </button>
                    )
                  })
                )}
              </div>
            </div>

            {/* Right Live Workspace Panel */}
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden shadow-xs">
              {selectedTicket ? (
                <>
                  {/* Workspace Header */}
                  <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-indigo-400">{selectedTicket.ticketNumber}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">
                          {selectedTicket.status}
                        </span>
                        <span className="text-xs text-slate-400">• Renter: {selectedTicket.renterName}</span>
                      </div>
                      <h3 className="text-sm font-bold text-white mt-1">{selectedTicket.subject}</h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setFlagConductModalOpen(true)}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-300 bg-rose-950/40 border border-rose-800/50 hover:bg-rose-900/50 transition-colors flex items-center gap-1 cursor-pointer"
                        title="Report abusive language or conduct"
                      >
                        <Flag className="w-3.5 h-3.5 text-rose-400" />
                        <span>Flag Conduct</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setEscalateModalOpen(true)}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold text-purple-300 bg-purple-950/40 border border-purple-800/50 hover:bg-purple-900/50 transition-colors flex items-center gap-1 cursor-pointer"
                      >
                        <Shield className="w-3.5 h-3.5 text-purple-400" />
                        <span>Escalate</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setResolveModalOpen(true)}
                        className="px-3 py-1 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 transition-colors flex items-center gap-1 cursor-pointer shadow-md"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Resolve & End</span>
                      </button>
                    </div>
                  </div>

                  {/* Toggle between Live Chat and Internal Notes */}
                  <div className="px-4 py-2 border-b border-slate-800 bg-slate-950/20 flex items-center justify-between">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveTicketPane('chat')}
                        className={`text-xs font-bold px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                          activeTicketPane === 'chat'
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        2-Way Live Chat ({chatMessages.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTicketPane('notes')}
                        className={`text-xs font-bold px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                          activeTicketPane === 'notes'
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        Internal Staff Notes ({ticketNotes.length})
                      </button>
                    </div>

                    {selectedTicket.aiTranscript && (
                      <button
                        type="button"
                        onClick={() => setShowAiTranscript(!showAiTranscript)}
                        className="text-[11px] text-teal-400 hover:underline flex items-center gap-1"
                      >
                        <Bot className="w-3.5 h-3.5" />
                        <span>{showAiTranscript ? 'Hide AI Transcript' : 'View AI Copilot Transcript'}</span>
                      </button>
                    )}
                  </div>

                  {/* AI Copilot Transcript Accordion */}
                  {showAiTranscript && selectedTicket.aiTranscript && (
                    <div className="p-3 bg-slate-950 border-b border-slate-800 text-xs text-slate-300 max-h-40 overflow-y-auto font-mono">
                      <span className="font-bold text-teal-400 block mb-1">Pre-Handoff Copilot Conversation:</span>
                      {selectedTicket.aiTranscript}
                    </div>
                  )}

                  {/* Pane Content */}
                  {activeTicketPane === 'chat' ? (
                    <div className="flex-1 flex flex-col overflow-hidden">
                      {/* Messages Flow */}
                      <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {/* Initial summary */}
                        <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-xs text-slate-300">
                          <span className="font-bold text-indigo-400 block mb-1">Renter's Issue Description:</span>
                          {selectedTicket.initialSummary}
                        </div>

                        {chatMessages.length === 0 ? (
                          <div className="text-center py-12 text-xs text-slate-500">
                            No messages yet. Greet the tenant to begin live resolution.
                          </div>
                        ) : (
                          chatMessages.map((m) => {
                            const isMe = m.senderId === user?.id || ['SUPPORT_AGENT', 'SUPPORT_SUPERVISOR', 'STAFF'].includes(m.senderRole)
                            return (
                              <div
                                key={m.id || m.clientMessageId}
                                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                              >
                                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-0.5">
                                  <span className="font-semibold">{isMe ? 'You' : m.senderName}</span>
                                  <span className="bg-slate-800 px-1.5 py-0.2 rounded text-[9px] text-indigo-300 font-mono">
                                    {m.senderRole}
                                  </span>
                                  <span>•</span>
                                  <span>
                                    {new Date(m.createdAt).toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </span>
                                </div>
                                <div
                                  className={`max-w-[75%] rounded-2xl px-4 py-2 text-xs leading-relaxed ${
                                    isMe
                                      ? 'bg-indigo-600 text-white rounded-br-none'
                                      : 'bg-slate-800 text-slate-100 rounded-bl-none border border-slate-700/80'
                                  }`}
                                >
                                  {m.messageText}
                                </div>
                              </div>
                            )
                          })
                        )}
                        {isTypingRemote && (
                          <div className="flex items-center gap-2 text-xs text-slate-400 italic">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce" />
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.2s]" />
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:0.4s]" />
                            <span>Customer is typing...</span>
                          </div>
                        )}
                        <div ref={chatBottomRef} />
                      </div>

                      {/* Message Input Bar or Terminal Resolved Notice */}
                      {selectedTicket.status === 'RESOLVED' || selectedTicket.status === 'CLOSED' ? (
                        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-emerald-50 dark:bg-emerald-950/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300 font-medium">
                            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500" />
                            <span>This conversation is resolved and ended. No further messages can be sent.</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleHideTicketEmployee(selectedTicket.id)}
                            className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs cursor-pointer shrink-0 transition-colors"
                          >
                            Remove from Workspace
                          </button>
                        </div>
                      ) : selectedTicket.status === 'ESCALATED' ? (
                        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-purple-50 dark:bg-purple-950/20 flex items-center gap-2 text-xs text-purple-800 dark:text-purple-300 font-medium">
                          <Shield className="w-4 h-4 text-purple-500 shrink-0" />
                          <span>This case has been escalated to a Support Supervisor. Active messaging ownership has ended.</span>
                        </div>
                      ) : (
                        <>
                          {/* Quick Replies Bar */}
                          <div className="px-3 py-1.5 border-t border-slate-200 dark:border-slate-800/80 bg-slate-50 dark:bg-slate-950/40 flex items-center gap-1.5 overflow-x-auto text-[11px]">
                            <span className="text-slate-400 font-bold uppercase shrink-0 text-[10px]">Quick:</span>
                            {QUICK_REPLIES.map((qr) => (
                              <button
                                key={qr.id}
                                type="button"
                                onClick={() => applyQuickReply(qr.text)}
                                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors shrink-0 cursor-pointer border border-slate-200 dark:border-slate-700/60"
                              >
                                {qr.label}
                              </button>
                            ))}
                          </div>

                          {/* Message Input Bar */}
                          <form onSubmit={handleSendChatMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center gap-2">
                            <input
                              type="text"
                              value={chatInput}
                              onChange={handleChatInputChange}
                              placeholder="Type your response to the renter..."
                              className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                            />
                            <button
                              type="submit"
                              disabled={sendingMessage || !chatInput.trim()}
                              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50 flex items-center gap-1.5 shadow-md cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>Send</span>
                            </button>
                          </form>
                        </>
                      )}
                    </div>
                  ) : (
                    /* Internal Staff Notes Flow */
                    <div className="flex-1 flex flex-col p-4 overflow-y-auto space-y-4">
                      <div className="space-y-3 flex-1 overflow-y-auto">
                        {ticketNotes.length === 0 ? (
                          <div className="text-center py-12 text-xs text-slate-500">
                            No internal staff notes recorded yet.
                          </div>
                        ) : (
                          ticketNotes.map((n) => (
                            <div key={n.id} className="p-3 rounded-xl bg-slate-800/60 border border-slate-700 text-xs">
                              <div className="flex items-center justify-between mb-1 text-[11px] text-slate-400">
                                <span className="font-bold text-indigo-300">{n.authorName}</span>
                                <span>{new Date(n.createdAt).toLocaleString()}</span>
                              </div>
                              <p className="text-slate-200">{n.noteText}</p>
                            </div>
                          ))
                        )}
                      </div>

                      <form onSubmit={handleAddNote} className="space-y-2 pt-2 border-t border-slate-800">
                        <textarea
                          rows={2}
                          value={newNoteText}
                          onChange={(e) => setNewNoteText(e.target.value)}
                          placeholder="Add internal staff note (visible to team only)..."
                          className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500"
                        />
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            disabled={actionLoading || !newNoteText.trim()}
                            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer"
                          >
                            Save Note
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center flex-1 text-center p-8 text-slate-500">
                  <Headphones className="w-12 h-12 text-slate-700 mb-3" />
                  <p className="text-sm font-bold text-slate-300">Support Desk Workspace</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm">
                    Select an unassigned ticket to claim it, or select an assigned ticket to continue 2-way live resolution.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= 2. SUPERVISOR OVERSIGHT & ESCALATIONS ================= */}
        {activeTab === 'supervisor' && isSupervisorOrAdmin && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center justify-between shadow-xs">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Shield className="w-5 h-5 text-purple-400" />
                  <span>Supervisor Oversight & Escalations Desk</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Dedicated interface strictly managing escalated tickets, complaints under investigation, and SLA breaches.
                </p>
              </div>
            </div>

            {/* Escalated Tickets Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/40">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Escalated Cases Awaiting Supervisor Action</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-purple-500/20 text-purple-300 font-mono font-bold">
                    {escalatedTickets.length} cases
                  </span>
                </h3>
              </div>

              {escalatedTickets.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No escalated tickets pending supervisor intervention.
                </div>
              ) : (
                <div className="divide-y divide-slate-800">
                  {escalatedTickets.map((t) => (
                    <div key={t.id} className="p-4 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-850 transition-colors">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-purple-400">{t.ticketNumber}</span>
                          <span className="px-2 py-0.2 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/30">
                            ESCALATED
                          </span>
                          <span className="text-xs text-slate-400">Renter: {t.renterName}</span>
                        </div>
                        <h4 className="text-xs font-bold text-white">{t.subject}</h4>
                        <p className="text-[11px] text-slate-400">{t.initialSummary}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleTakeoverTicket(t.id)}
                          disabled={actionLoading}
                          className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Take Over Case</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleArchiveTicketSupervisor(t.id)}
                          className="p-1.5 rounded-xl border border-slate-700 text-slate-400 hover:text-rose-400 hover:border-rose-800 transition-colors cursor-pointer"
                          title="Archive from Workspace"
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Complaints Under Investigation */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
              <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950/40">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Customer Formal Complaints Desk</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500/20 text-amber-300 font-mono font-bold">
                    {complaintsList.length} total
                  </span>
                </h3>
              </div>

              {complaintsList.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  No complaints registered on platform.
                </div>
              ) : (
                <div className="divide-y divide-slate-800">
                  {complaintsList.map((c) => (
                    <div key={c.id} className="p-5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-amber-400">{c.complaintReference}</span>
                          <span className="text-xs text-slate-400">• Renter: {c.renterName} ({c.renterEmail})</span>
                          <span className="text-xs text-slate-400">• Target: {c.targetType}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            c.status === 'RESOLVED'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : c.status === 'UNDER_REVIEW'
                              ? 'bg-purple-500/20 text-purple-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}>
                            {c.status}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleArchiveComplaintSupervisor(c.id)}
                            className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                            title="Archive Complaint"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-200 leading-relaxed">{c.description}</p>

                      {c.investigationNotes && (
                        <div className="p-2.5 rounded-xl bg-purple-950/30 border border-purple-800/40 text-xs text-purple-200">
                          <span className="font-bold">Investigation Notes (Internal): </span> {c.investigationNotes}
                        </div>
                      )}

                      {c.renterVisibleUpdate && (
                        <div className="p-2.5 rounded-xl bg-teal-950/30 border border-teal-800/40 text-xs text-teal-200">
                          <span className="font-bold">Customer-Visible Update: </span> {c.renterVisibleUpdate}
                        </div>
                      )}

                      {/* Supervisor Action Box */}
                      {c.status !== 'RESOLVED' && (
                        <div className="pt-2 space-y-2">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              placeholder="Internal investigation notes..."
                              value={complaintNotes}
                              onChange={(e) => setComplaintNotes(e.target.value)}
                              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-purple-500"
                            />
                            <input
                              type="text"
                              placeholder="Customer-visible status update..."
                              value={complaintRenterUpdate}
                              onChange={(e) => setComplaintRenterUpdate(e.target.value)}
                              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-teal-500"
                            />
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleInvestigateComplaint(c.id)}
                              disabled={complaintActionLoading}
                              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                            >
                              Accept & Update Notes
                            </button>
                            <button
                              type="button"
                              onClick={() => handleEscalateComplaintAdmin(c.id)}
                              disabled={complaintActionLoading}
                              className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold cursor-pointer"
                            >
                              Escalate to Admin
                            </button>
                            <button
                              type="button"
                              onClick={() => handleResolveComplaintAction(c.id)}
                              disabled={complaintActionLoading}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                            >
                              Resolve Complaint
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= 3. LISTING VERIFICATION (EXISTING) ================= */}
        {activeTab === 'verifier' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 space-y-3 shadow-xs">
              <h3 className="text-sm font-bold text-white mb-2">Submitted Properties Queue</h3>
              {listingsQueue.length === 0 ? (
                <div className="text-xs text-slate-500 text-center py-12">No listings pending verification.</div>
              ) : (
                listingsQueue.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => {
                      setSelectedListing(l)
                      resetChecklist()
                    }}
                    className={`w-full text-left p-3 rounded-xl transition-all ${
                      selectedListing?.id === l.id
                        ? 'bg-teal-500/10 border border-teal-500/30'
                        : 'bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-bold text-white line-clamp-1">{l.title}</div>
                    <div className="text-[11px] text-slate-400 mt-1">{l.neighbourhood || l.address} • ₹{l.price}/mo</div>
                  </button>
                ))
              )}
            </div>

            <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xs">
              {selectedListing ? (
                <>
                  <div>
                    <h3 className="text-base font-bold text-white">{selectedListing.title}</h3>
                    <p className="text-xs text-slate-400 mt-1">{selectedListing.neighbourhood || selectedListing.address} • ₹{selectedListing.price}/month</p>
                  </div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-teal-400 uppercase tracking-wider">Physical Verification Checklist</h4>
                    <div className="space-y-2">
                      {Object.keys(checklist).map((key) => (
                        <label key={key} className="flex items-center gap-3 text-xs text-slate-200 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={(checklist as any)[key]}
                            onChange={(e) => setChecklist({ ...checklist, [key]: e.target.checked })}
                            className="rounded border-slate-700 bg-slate-950 text-teal-500 focus:ring-0"
                          />
                          <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => handleApproveListing(selectedListing.id)}
                      disabled={!allChecksPassed || actionLoading}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold disabled:opacity-50 transition-colors"
                    >
                      Approve & Publish Listing
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsRejectModalOpen(true)}
                      disabled={actionLoading}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-colors"
                    >
                      Reject with Feedback
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-16 text-xs text-slate-500">
                  Select a listing from the queue to conduct physical verification.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= 4. OPERATIONS / PARTNERS (EXISTING) ================= */}
        {activeTab === 'operations' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-xs">
            <h3 className="text-sm font-bold text-white">Partner Organization Applications</h3>
            {pendingPartners.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-500">No partner applications pending review.</div>
            ) : (
              <div className="divide-y divide-slate-800">
                {pendingPartners.map((p) => (
                  <div key={p.id} className="py-4 flex items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-white">{p.name}</h4>
                      <p className="text-[11px] text-slate-400">{p.businessType} • {p.operatingCities} • PAN: {p.gstPanMasked || 'N/A'}</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleApprovePartner(p.id)}
                        disabled={actionLoading}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRejectPartner(p.id)}
                        disabled={actionLoading}
                        className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl"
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
      </div>

      {/* Resolve Ticket Modal */}
      {resolveModalOpen && selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setResolveModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-white mb-1">Resolve & End Conversation</h3>
            <p className="text-xs text-slate-400 mb-4">
              Marking this ticket as resolved will present the tenant with resolution summary and satisfaction rating.
            </p>
            <textarea
              rows={3}
              value={resolutionSummary}
              onChange={(e) => setResolutionSummary(e.target.value)}
              placeholder="State what actions were taken or how the query was resolved..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-emerald-500 mb-4"
            />
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setResolveModalOpen(false)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmResolve}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-colors"
              >
                {actionLoading ? 'Resolving...' : 'Confirm Resolve'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Escalate to Supervisor Modal */}
      {escalateModalOpen && selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setEscalateModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-white mb-1">Escalate Ticket to Supervisor</h3>
            <p className="text-xs text-slate-400 mb-4">
              Ticket will transition to ESCALATED status and transfer to the Supervisor Oversight queue.
            </p>
            <form onSubmit={handleEscalateSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Escalation Reason</label>
                <select
                  value={escalateReason}
                  onChange={(e) => setEscalateReason(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="POLICY_EXCEPTION">Deposit Policy Exception</option>
                  <option value="PARTNER_DISPUTE">Uncooperative Property Partner</option>
                  <option value="SLA_BREACH">Complex Query Requiring Authority</option>
                  <option value="CUSTOMER_DISSATISFACTION">Customer Dissatisfaction</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Priority</label>
                <select
                  value={escalatePriority}
                  onChange={(e) => setEscalatePriority(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
                >
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Notes for Supervisor</label>
                <textarea
                  rows={3}
                  value={escalateNotes}
                  onChange={(e) => setEscalateNotes(e.target.value)}
                  placeholder="Explain why this requires supervisor authority..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-purple-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEscalateModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={escalateSubmitting}
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md transition-colors"
                >
                  {escalateSubmitting ? 'Escalating...' : 'Confirm Escalation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Flag Customer Conduct Modal */}
      {flagConductModalOpen && selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setFlagConductModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-white mb-1">Flag Customer Conduct</h3>
            <p className="text-xs text-slate-400 mb-4">
              Submits a formal Incident Report to Admin Control Center for account warning or suspension.
            </p>
            <form onSubmit={handleFlagConductSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Conduct Type</label>
                <select
                  value={conductType}
                  onChange={(e) => setConductType(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
                >
                  <option value="HARASSMENT">Harassment / Abusive Language</option>
                  <option value="THREATS">Hostile Threats</option>
                  <option value="SPAM">Chat Flooding / Spam</option>
                  <option value="FRAUDULENT_INTENT">Fraudulent Identity / Misrepresentation</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Severity</label>
                <select
                  value={conductSeverity}
                  onChange={(e) => setConductSeverity(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-rose-500"
                >
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical (Immediate Suspension Candidate)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Reason & Specifics</label>
                <textarea
                  required
                  rows={3}
                  value={conductReason}
                  onChange={(e) => setConductReason(e.target.value)}
                  placeholder="Describe what occurred during the live chat..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-rose-500"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setFlagConductModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={flagSubmitting}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md transition-colors"
                >
                  {flagSubmitting ? 'Logging...' : 'Submit to Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Listing Modal */}
      {isRejectModalOpen && selectedListing && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              type="button"
              onClick={() => setIsRejectModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold text-white mb-2">Reject Listing</h3>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="State reasons for rejection..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-rose-500 mb-4"
            />
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsRejectModalOpen(false)}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRejectListing}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs"
              >
                Confirm Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
export default EmployeeDashboardPage
