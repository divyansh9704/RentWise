import React, { useState, useEffect, useRef } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import {
  Headphones,
  Clock,
  CheckCircle2,
  AlertCircle,
  Send,
  MessageSquare,
  Bot,
  User,
  ShieldAlert,
  ArrowLeft,
  RefreshCw,
  Plus,
  X,
  Star,
  FileText,
  AlertTriangle,
  RotateCcw,
  Check,
  Trash2,
  ShieldCheck,
  EyeOff,
  Sparkles,
} from 'lucide-react'
import {
  getMySupportTickets,
  getTicketById,
  getSupportMessages,
  sendSupportMessage,
  createSupportTicket,
  rateSupportTicket,
  getSupportTicketRating,
  reopenSupportTicket,
  closeSupportTicket,
  hideSupportTicketForRenter,
  getMyComplaints,
  createSupportComplaint,
  hideComplaintForRenter,
  SupportTicket,
  SupportMessage,
  SupportRating,
  SupportComplaint,
} from '../../api/support'
import { useAuthStore } from '../../store/authStore'
import { useNativeSocket } from '../../hooks/useNativeSocket'
import Spinner from '../../components/common/Spinner'
import PortalHeader from '../../components/common/PortalHeader'

const SMILEY_RATINGS = [
  { score: 1, emoji: '😡', label: 'Very Poor' },
  { score: 2, emoji: '🙁', label: 'Poor' },
  { score: 3, emoji: '😐', label: 'Average' },
  { score: 4, emoji: '🙂', label: 'Good' },
  { score: 5, emoji: '😍', label: 'Excellent' },
]

export const MySupportTicketsPage: React.FC = () => {
  const { user } = useAuthStore()
  const [searchParams] = useSearchParams()
  const initialTicketId = searchParams.get('ticketId')

  const [activeMainTab, setActiveMainTab] = useState<'tickets' | 'complaints'>('tickets')

  // Tickets state
  const [tickets, setTickets] = useState<SupportTicket[]>([])
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null)
  const [messages, setMessages] = useState<SupportMessage[]>([])
  const [newMessageText, setNewMessageText] = useState('')
  const [loading, setLoading] = useState(true)
  const [messagesLoading, setMessagesLoading] = useState(false)
  const [sending, setSending] = useState(false)
  const [isTypingRemote, setIsTypingRemote] = useState(false)
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'RESOLVED_CLOSED'>('ALL')

  // Rating & Resolution state
  const [ticketRating, setTicketRating] = useState<SupportRating | null>(null)
  const [selectedScore, setSelectedScore] = useState<number>(5)
  const [ratingFeedback, setRatingFeedback] = useState('')
  const [ratingSubmitting, setRatingSubmitting] = useState(false)
  const [ratingSubmittedSuccess, setRatingSubmittedSuccess] = useState(false)

  // Reopen & Close action state
  const [actionLoading, setActionLoading] = useState(false)
  const [reopenReason, setReopenReason] = useState('')
  const [isReopenModalOpen, setIsReopenModalOpen] = useState(false)

  // Soft Deletion Modal
  const [isHideTicketModalOpen, setIsHideTicketModalOpen] = useState(false)
  const [ticketToHide, setTicketToHide] = useState<SupportTicket | null>(null)

  // New ticket modal
  const [isNewModalOpen, setIsNewModalOpen] = useState(false)
  const [newSubject, setNewSubject] = useState('')
  const [newCategory, setNewCategory] = useState('TENANT_SUPPORT')
  const [newSummary, setNewSummary] = useState('')
  const [newLoading, setNewLoading] = useState(false)
  const [newTicketError, setNewTicketError] = useState<string | null>(null)

  // Complaints state
  const [complaints, setComplaints] = useState<SupportComplaint[]>([])
  const [selectedComplaint, setSelectedComplaint] = useState<SupportComplaint | null>(null)
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false)
  const [complaintCategory, setComplaintCategory] = useState('SUPPORT_EMPLOYEE_BEHAVIOUR')
  const [complaintTargetType, setComplaintTargetType] = useState('EMPLOYEE')
  const [complaintTargetId, setComplaintTargetId] = useState('')
  const [complaintRelatedTicketId, setComplaintRelatedTicketId] = useState<number | undefined>(undefined)
  const [complaintDescription, setComplaintDescription] = useState('')
  const [complaintSubmitting, setComplaintSubmitting] = useState(false)
  const [complaintSuccessRef, setComplaintSuccessRef] = useState<string | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<any>(null)
  const { connected, sendCommand, addListener } = useNativeSocket()

  useEffect(() => {
    loadTickets()
    loadComplaints()
  }, [])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 4000)
  }

  const loadTickets = async () => {
    setLoading(true)
    try {
      const data = await getMySupportTickets()
      setTickets(data)
      if (initialTicketId) {
        const found = data.find((t) => t.id === Number(initialTicketId))
        if (found) {
          selectTicket(found)
        } else if (data.length > 0) {
          selectTicket(data[0])
        }
      } else if (data.length > 0 && !selectedTicket) {
        selectTicket(data[0])
      }
    } catch (err) {
      console.error('Failed to load support tickets', err)
    } finally {
      setLoading(false)
    }
  }

  const loadComplaints = async () => {
    try {
      const list = await getMyComplaints()
      setComplaints(list)
      if (list.length > 0 && !selectedComplaint) {
        setSelectedComplaint(list[0])
      }
    } catch (err) {
      console.error('Failed to load complaints', err)
    }
  }

  const selectTicket = async (ticket: SupportTicket) => {
    setSelectedTicket(ticket)
    setRatingSubmittedSuccess(false)
    loadMessages(ticket.id)
    if (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED') {
      try {
        const rating = await getSupportTicketRating(ticket.id)
        setTicketRating(rating)
        if (rating) {
          setSelectedScore(rating.score)
          setRatingFeedback(rating.feedback || '')
        }
      } catch {
        setTicketRating(null)
      }
    } else {
      setTicketRating(null)
    }
  }

  const loadMessages = async (ticketId: number) => {
    setMessagesLoading(true)
    try {
      const msgs = await getSupportMessages(ticketId)
      setMessages(msgs)
    } catch (err) {
      console.error('Failed to load messages', err)
    } finally {
      setMessagesLoading(false)
    }
  }

  // WebSocket listeners
  useEffect(() => {
    if (!selectedTicket) return

    const unsubMsg = addListener('EVT_SUPPORT_MESSAGE', (payload: any) => {
      if (payload && payload.ticketId === selectedTicket.id) {
        setMessages((prev) => {
          if (
            prev.some(
              (m) =>
                (payload.id && m.id === payload.id) ||
                (payload.clientMessageId && m.clientMessageId === payload.clientMessageId)
            )
          ) {
            return prev
          }
          return [...prev, payload]
        })
        scrollToBottom()
      }
    })

    const unsubClaim = addListener('EVT_TICKET_CLAIMED', (payload: any) => {
      if (payload && payload.id === selectedTicket.id) {
        setSelectedTicket(payload)
        setTickets((prev) => prev.map((t) => (t.id === payload.id ? payload : t)))
        showToast(`Support Agent ${payload.assignedAgentName || ''} has claimed your ticket and joined the chat!`)
      }
    })

    const unsubResolved = addListener('EVT_TICKET_RESOLVED', (payload: any) => {
      if (payload && payload.id === selectedTicket.id) {
        setSelectedTicket(payload)
        setTickets((prev) => prev.map((t) => (t.id === payload.id ? payload : t)))
        setIsTypingRemote(false)
        showToast('Your support case has been marked as resolved.')
      }
    })

    const unsubReopened = addListener('EVT_TICKET_REOPENED', (payload: any) => {
      const updatedTicket = payload?.ticket || payload
      if (updatedTicket && updatedTicket.id === selectedTicket.id) {
        setSelectedTicket(updatedTicket)
        setTickets((prev) => prev.map((t) => (t.id === updatedTicket.id ? updatedTicket : t)))
        showToast('Your case has been reopened and queued for an agent.')
      }
    })

    const unsubClosed = addListener('EVT_TICKET_CLOSED', (payload: any) => {
      if (payload && payload.id === selectedTicket.id) {
        setSelectedTicket(payload)
        setTickets((prev) => prev.map((t) => (t.id === payload.id ? payload : t)))
      }
    })

    const unsubEscalated = addListener('EVT_TICKET_ESCALATED', (payload: any) => {
      const updated = payload?.ticket || payload
      if (updated && updated.id === selectedTicket.id) {
        setSelectedTicket((prev) => (prev ? { ...prev, status: 'ESCALATED', escalatedToSupervisor: true } : prev))
        setTickets((prev) => prev.map((t) => (t.id === updated.id ? { ...t, status: 'ESCALATED', escalatedToSupervisor: true } : t)))
        setIsTypingRemote(false)
        showToast('Your case has been escalated to a Support Supervisor.')
      }
    })

    const unsubTakeover = addListener('EVT_TICKET_TAKEOVER', (payload: any) => {
      const t = payload?.ticket || payload
      if (t && t.id === selectedTicket.id) {
        setSelectedTicket(t)
        setTickets((prev) => prev.map((item) => (item.id === t.id ? t : item)))
        showToast(`Connected with Support Supervisor ${payload.supervisorName || ''}!`)
      }
    })

    const unsubTyping = addListener('EVT_SUPPORT_TYPING', (payload: any) => {
      if (payload && payload.ticketId === selectedTicket.id && payload.userId !== user?.id) {
        // Only show typing if ticket is active
        if (selectedTicket.status !== 'RESOLVED' && selectedTicket.status !== 'CLOSED') {
          setIsTypingRemote(Boolean(payload.isTyping))
        }
      }
    })

    const unsubComplaintUpdated = addListener('EVT_COMPLAINT_UPDATED', (payload: any) => {
      if (payload && payload.id) {
        setComplaints((prev) => prev.map((c) => (c.id === payload.id ? payload : c)))
        if (selectedComplaint && selectedComplaint.id === payload.id) {
          setSelectedComplaint(payload)
        }
        showToast(`Complaint ${payload.complaintReference} updated by supervisor.`)
      }
    })

    const unsubComplaintResolved = addListener('EVT_COMPLAINT_RESOLVED', (payload: any) => {
      if (payload && payload.id) {
        setComplaints((prev) => prev.map((c) => (c.id === payload.id ? payload : c)))
        if (selectedComplaint && selectedComplaint.id === payload.id) {
          setSelectedComplaint(payload)
        }
        showToast(`Complaint ${payload.complaintReference} has been formally resolved.`)
      }
    })

    return () => {
      unsubMsg()
      unsubClaim()
      unsubResolved()
      unsubReopened()
      unsubClosed()
      unsubEscalated()
      unsubTakeover()
      unsubTyping()
      unsubComplaintUpdated()
      unsubComplaintResolved()
    }
  }, [selectedTicket, selectedComplaint, addListener, user])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  // Handle Typing indicator broadcast
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewMessageText(e.target.value)
    if (connected && selectedTicket && selectedTicket.status !== 'RESOLVED' && selectedTicket.status !== 'CLOSED' && selectedTicket.status !== 'ESCALATED') {
      sendCommand('CMD_SUPPORT_TYPING', { ticketId: selectedTicket.id, isTyping: true })
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
      typingTimeoutRef.current = setTimeout(() => {
        sendCommand('CMD_SUPPORT_TYPING', { ticketId: selectedTicket.id, isTyping: false })
      }, 2500)
    }
  }

  // Send Message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTicket || !newMessageText.trim() || sending) return
    if (selectedTicket.status === 'RESOLVED' || selectedTicket.status === 'CLOSED' || selectedTicket.status === 'ESCALATED') {
      return
    }

    const textToSend = newMessageText.trim()
    const clientMessageId = `renter-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`
    setNewMessageText('')
    setSending(true)

    if (connected) {
      sendCommand('CMD_SUPPORT_TYPING', { ticketId: selectedTicket.id, isTyping: false })
    }

    try {
      const sent = await sendSupportMessage(selectedTicket.id, textToSend, clientMessageId)
      setMessages((prev) => {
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
      scrollToBottom()
    } catch (err: any) {
      console.error('Failed to send message', err)
      showToast(err.response?.data?.message || 'Failed to send message.')
    } finally {
      setSending(false)
    }
  }

  // Create Ticket
  const handleCreateNewTicket = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSubject.trim() || !newSummary.trim()) {
      setNewTicketError('Subject and summary description are required.')
      return
    }
    setNewLoading(true)
    setNewTicketError(null)
    try {
      const idempotencyKey = `create-ticket-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`
      const created = await createSupportTicket({
        subject: newSubject,
        category: newCategory,
        initialSummary: newSummary,
        idempotencyKey,
      })
      setTickets((prev) => {
        if (prev.some((t) => t.id === created.id)) {
          return prev.map((t) => (t.id === created.id ? created : t))
        }
        return [created, ...prev]
      })
      selectTicket(created)
      setIsNewModalOpen(false)
      setNewSubject('')
      setNewSummary('')
      showToast('Support ticket dispatched to available agents.')
    } catch (err: any) {
      setNewTicketError(err.response?.data?.message || 'Failed to submit support request.')
    } finally {
      setNewLoading(false)
    }
  }

  // Submit Rating
  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedTicket || ratingSubmitting) return
    setRatingSubmitting(true)
    try {
      const res = await rateSupportTicket(selectedTicket.id, selectedScore, ratingFeedback)
      setTicketRating(res)
      setRatingSubmittedSuccess(true)
      setSelectedTicket((prev) => (prev ? { ...prev, satisfactionScore: selectedScore } : null))
      setTickets((prev) => prev.map((t) => (t.id === selectedTicket.id ? { ...t, satisfactionScore: selectedScore } : t)))
      showToast('Thank you! Your satisfaction feedback has been recorded.')
    } catch (err) {
      console.error('Failed to submit rating', err)
    } finally {
      setRatingSubmitting(false)
    }
  }

  // Reopen Case
  const handleReopenTicket = async () => {
    if (!selectedTicket || actionLoading) return
    setActionLoading(true)
    try {
      const updated = await reopenSupportTicket(selectedTicket.id, reopenReason || 'Customer requested follow-up')
      setSelectedTicket(updated)
      setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
      setIsReopenModalOpen(false)
      setReopenReason('')
      showToast('Your case has been reopened and queued for employee assignment.')
      await loadMessages(updated.id)
    } catch (err: any) {
      console.error('Failed to reopen ticket', err)
      showToast(err.response?.data?.message || 'Failed to reopen case.')
    } finally {
      setActionLoading(false)
    }
  }

  // Close Case Permanently
  const handleClosePermanently = async () => {
    if (!selectedTicket || actionLoading) return
    setActionLoading(true)
    try {
      const updated = await closeSupportTicket(selectedTicket.id, 'Confirmed and closed by customer')
      setSelectedTicket(updated)
      setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
      showToast('Support ticket confirmed and closed permanently.')
    } catch (err) {
      console.error('Failed to close ticket', err)
    } finally {
      setActionLoading(false)
    }
  }

  // Soft Delete Ticket (Renter Portal)
  const handleConfirmHideTicket = async () => {
    if (!ticketToHide) return
    setActionLoading(true)
    try {
      await hideSupportTicketForRenter(ticketToHide.id)
      setTickets((prev) => prev.filter((t) => t.id !== ticketToHide.id))
      if (selectedTicket?.id === ticketToHide.id) {
        const remaining = tickets.filter((t) => t.id !== ticketToHide.id)
        if (remaining.length > 0) {
          selectTicket(remaining[0])
        } else {
          setSelectedTicket(null)
          setMessages([])
        }
      }
      setIsHideTicketModalOpen(false)
      setTicketToHide(null)
      showToast('Ticket removed from your support history.')
    } catch (err) {
      console.error('Failed to hide ticket', err)
      showToast('Failed to remove ticket.')
    } finally {
      setActionLoading(false)
    }
  }

  // Submit Formal Complaint
  const handleCreateComplaint = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!complaintDescription.trim() || complaintSubmitting) return
    setComplaintSubmitting(true)
    try {
      const res = await createSupportComplaint({
        category: complaintCategory,
        targetType: complaintTargetType,
        targetId: complaintTargetId || undefined,
        relatedTicketId: complaintRelatedTicketId,
        description: complaintDescription,
      })
      setComplaintSuccessRef(res.complaintReference)
      setComplaints((prev) => [res, ...prev])
      setSelectedComplaint(res)
      setComplaintDescription('')
      setComplaintTargetId('')
      setComplaintRelatedTicketId(undefined)
      setIsComplaintModalOpen(false)
      showToast(`Complaint ${res.complaintReference} registered successfully.`)
    } catch (err: any) {
      console.error('Failed to create complaint', err)
      showToast(err.response?.data?.message || 'Failed to submit complaint.')
    } finally {
      setComplaintSubmitting(false)
    }
  }

  // Soft Delete Complaint (Renter Portal)
  const handleHideComplaint = async (complaintId: number) => {
    try {
      await hideComplaintForRenter(complaintId)
      setComplaints((prev) => prev.filter((c) => c.id !== complaintId))
      if (selectedComplaint?.id === complaintId) {
        const rem = complaints.filter((c) => c.id !== complaintId)
        setSelectedComplaint(rem.length > 0 ? rem[0] : null)
      }
      showToast('Complaint removed from your view.')
    } catch (err) {
      console.error('Failed to hide complaint', err)
    }
  }

  const filteredTickets = tickets.filter((t) => {
    if (statusFilter === 'ALL') return true
    if (statusFilter === 'ACTIVE') {
      return ['WAITING_FOR_AGENT', 'IN_PROGRESS', 'ESCALATED'].includes(t.status)
    }
    if (statusFilter === 'RESOLVED_CLOSED') {
      return ['RESOLVED', 'CLOSED'].includes(t.status)
    }
    return true
  })

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'WAITING_FOR_AGENT':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[11px] font-bold">
            <Clock className="w-3 h-3 animate-pulse text-amber-500" />
            <span>Waiting in Queue</span>
          </span>
        )
      case 'IN_PROGRESS':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/30 text-[11px] font-bold">
            <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping" />
            <span>Agent Active</span>
          </span>
        )
      case 'ESCALATED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/30 text-[11px] font-bold">
            <ShieldAlert className="w-3 h-3 text-purple-500" />
            <span>Escalated to Supervisor</span>
          </span>
        )
      case 'RESOLVED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[11px] font-bold">
            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
            <span>Resolved</span>
          </span>
        )
      case 'CLOSED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 text-[11px] font-bold">
            <Check className="w-3 h-3 text-slate-500" />
            <span>Closed</span>
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-bold">
            <span>{status}</span>
          </span>
        )
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      <PortalHeader portalName="Renter Portal" portalType="renter" badgeLabel="Support Center" />

      {/* Toast Alert */}
      {toastMessage && (
        <div className="bg-teal-600 text-white px-4 py-2.5 text-xs font-semibold flex items-center justify-between sticky top-16 z-30 shadow-md">
          <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col w-full">
        {/* Top Controls Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex rounded-2xl bg-white dark:bg-slate-900 p-1.5 border border-slate-200 dark:border-slate-800 shadow-xs">
              <button
                type="button"
                onClick={() => setActiveMainTab('tickets')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeMainTab === 'tickets'
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Live Support Desk ({tickets.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveMainTab('complaints')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeMainTab === 'complaints'
                    ? 'bg-amber-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Formal Complaints Desk ({complaints.length})</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {activeMainTab === 'tickets' ? (
              <button
                type="button"
                onClick={() => {
                  setNewTicketError(null)
                  setIsNewModalOpen(true)
                }}
                className="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Support Request</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsComplaintModalOpen(true)}
                className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>File Formal Complaint</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                loadTickets()
                loadComplaints()
              }}
              disabled={loading}
              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              title="Refresh"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: TICKETS & LIVE 2-WAY SUPPORT CHAT                                 */}
        {/* ========================================================================= */}
        {activeMainTab === 'tickets' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-[640px]">
            {/* LEFT: Case Master Sidebar */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden shadow-xs">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 space-y-3 bg-slate-50/50 dark:bg-slate-950/40">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    My Support Cases
                  </h3>
                  <span className="text-xs text-slate-400 font-mono font-semibold">
                    {filteredTickets.length} cases
                  </span>
                </div>

                {/* Status Filter Tabs */}
                <div className="flex rounded-xl bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200 dark:border-slate-800 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setStatusFilter('ALL')}
                    className={`flex-1 py-1 rounded-lg transition-colors cursor-pointer text-center ${
                      statusFilter === 'ALL'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-bold'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    All
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('ACTIVE')}
                    className={`flex-1 py-1 rounded-lg transition-colors cursor-pointer text-center ${
                      statusFilter === 'ACTIVE'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-bold'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Active
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatusFilter('RESOLVED_CLOSED')}
                    className={`flex-1 py-1 rounded-lg transition-colors cursor-pointer text-center ${
                      statusFilter === 'RESOLVED_CLOSED'
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs font-bold'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Resolved
                  </button>
                </div>
              </div>

              {/* Tickets List */}
              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                {loading && tickets.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-12 text-slate-400">
                    <Spinner size="md" />
                    <span className="text-xs mt-3">Loading support cases...</span>
                  </div>
                ) : filteredTickets.length === 0 ? (
                  <div className="text-center p-12 text-slate-400 space-y-2">
                    <MessageSquare className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700" />
                    <p className="text-xs font-medium">No tickets match this filter.</p>
                  </div>
                ) : (
                  filteredTickets.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => selectTicket(t)}
                      className={`p-4 transition-all cursor-pointer relative group text-left ${
                        selectedTicket?.id === t.id
                          ? 'bg-teal-50 dark:bg-teal-950/20 border-l-4 border-l-teal-500'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-[11px] font-bold text-teal-700 dark:text-teal-400">
                          {t.ticketNumber}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {getStatusBadge(t.status)}
                          {/* Soft delete action */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setTicketToHide(t)
                              setIsHideTicketModalOpen(true)
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 transition-all rounded"
                            title="Hide from My History"
                          >
                            <EyeOff className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-1 mb-1">
                        {t.subject}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {t.initialSummary}
                      </p>

                      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/60 text-[10px] text-slate-400">
                        <span className="capitalize">{t.category.replace(/_/g, ' ')}</span>
                        <span>
                          {new Date(t.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* RIGHT: Active Conversation Workspace */}
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden shadow-xs">
              {selectedTicket ? (
                <>
                  {/* Ticket Header */}
                  <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-teal-600 dark:text-teal-400">
                          {selectedTicket.ticketNumber}
                        </span>
                        {getStatusBadge(selectedTicket.status)}
                      </div>
                      <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {selectedTicket.subject}
                      </h2>
                      <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                        <span>Category: {selectedTicket.category}</span>
                        {selectedTicket.assignedAgentName && (
                          <span>• Agent: <strong className="text-slate-700 dark:text-slate-300">{selectedTicket.assignedAgentName}</strong></span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTicketToHide(selectedTicket)
                          setIsHideTicketModalOpen(true)
                        }}
                        className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-700 hover:border-rose-300 dark:hover:border-rose-900 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Hide from History</span>
                      </button>

                      {['RESOLVED', 'CLOSED'].includes(selectedTicket.status) && (
                        <button
                          type="button"
                          onClick={() => setIsReopenModalOpen(true)}
                          className="px-3 py-1.5 text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/40 border border-teal-300 dark:border-teal-800 hover:bg-teal-100 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reopen Case</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* ESCALATION OVERLAY PANEL (Requirement 3) */}
                  {selectedTicket.status === 'ESCALATED' && (
                    <div className="p-6 bg-gradient-to-r from-purple-500/10 via-purple-600/15 to-indigo-500/10 border-b border-purple-500/30 text-slate-900 dark:text-purple-100 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-600 dark:text-purple-300">
                            <ShieldAlert className="w-5 h-5 animate-pulse" />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-purple-900 dark:text-purple-200">
                              Connecting you with a Support Supervisor
                            </h3>
                            <p className="text-xs text-purple-700 dark:text-purple-300/80">
                              Your request has been escalated for further assistance. Please wait while we connect you with the appropriate supervisor.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Animated Transfer Indicator */}
                      <div className="space-y-2 pt-2">
                        <div className="flex items-center justify-between text-xs font-semibold text-purple-700 dark:text-purple-300">
                          <span className="flex items-center gap-2">
                            <span>Status: Transferring active conversation to supervisor</span>
                            <span className="flex gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-600 dark:bg-purple-400 animate-bounce" />
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-600 dark:bg-purple-400 animate-bounce [animation-delay:0.2s]" />
                              <span className="w-1.5 h-1.5 rounded-full bg-purple-600 dark:bg-purple-400 animate-bounce [animation-delay:0.4s]" />
                            </span>
                          </span>
                          <span className="text-[11px] font-mono">Standby</span>
                        </div>
                        <div className="h-2 w-full bg-purple-200 dark:bg-purple-950/80 rounded-full overflow-hidden">
                          <div className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full animate-pulse w-3/4" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* DEDICATED RESOLUTION SCREEN (Requirement 1) */}
                  {selectedTicket.status === 'RESOLVED' && (
                    <div className="p-6 bg-emerald-50/80 dark:bg-emerald-950/30 border-b border-emerald-200 dark:border-emerald-800/40 space-y-4">
                      <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
                          <CheckCircle2 className="w-6 h-6" />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-sm sm:text-base font-bold text-emerald-950 dark:text-emerald-200">
                            Thank you for contacting RentWise Support.
                          </h3>
                          <p className="text-xs text-emerald-800 dark:text-emerald-300/90 leading-relaxed">
                            We hope we have successfully resolved your issue. Your conversation has now ended. Please share your feedback about the support you received.
                          </p>
                        </div>
                      </div>

                      {selectedTicket.resolutionSummary && (
                        <div className="p-3.5 rounded-xl bg-white/80 dark:bg-slate-900/80 border border-emerald-200 dark:border-emerald-800/60 text-xs">
                          <span className="font-bold text-emerald-700 dark:text-emerald-400 block mb-1">
                            Staff Resolution Summary:
                          </span>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                            {selectedTicket.resolutionSummary}
                          </p>
                        </div>
                      )}

                      {/* Smiley Satisfaction Rating Box */}
                      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800/50 shadow-xs">
                        <form onSubmit={handleSubmitRating} className="space-y-3">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                              How was your support experience?
                            </span>
                            <div className="flex items-center gap-2">
                              {SMILEY_RATINGS.map((r) => (
                                <button
                                  key={r.score}
                                  type="button"
                                  onClick={() => setSelectedScore(r.score)}
                                  className={`p-2 rounded-xl text-xl transition-all cursor-pointer ${
                                    selectedScore === r.score
                                      ? 'bg-emerald-500/20 scale-125 border border-emerald-500/50'
                                      : 'hover:scale-110 opacity-60 hover:opacity-100'
                                  }`}
                                  title={r.label}
                                >
                                  {r.emoji}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="flex flex-col sm:flex-row items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                            <input
                              type="text"
                              value={ratingFeedback}
                              onChange={(e) => setRatingFeedback(e.target.value)}
                              placeholder="Add optional comments about your service..."
                              className="text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-emerald-500 flex-1 w-full"
                            />
                            <button
                              type="submit"
                              disabled={ratingSubmitting}
                              className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer shrink-0"
                            >
                              {ratingSubmitting ? 'Submitting...' : 'Submit Support Rating'}
                            </button>
                          </div>
                        </form>

                        {(ratingSubmittedSuccess || selectedTicket.satisfactionScore) && (
                          <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-bold mt-2 flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5" />
                            <span>Rating of {selectedTicket.satisfactionScore || selectedScore}/5 recorded. Thank you for your feedback!</span>
                          </div>
                        )}
                      </div>

                      {/* Allowed Action Bar: Reopen or Close */}
                      <div className="flex items-center justify-between pt-2 text-xs">
                        <button
                          type="button"
                          onClick={() => setIsReopenModalOpen(true)}
                          className="text-teal-700 dark:text-teal-400 hover:underline font-bold cursor-pointer flex items-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Not resolved? Reopen Case</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleClosePermanently}
                          disabled={actionLoading}
                          className="px-3 py-1.5 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold rounded-xl transition-colors cursor-pointer text-xs"
                        >
                          Confirm & Close
                        </button>
                      </div>
                    </div>
                  )}

                  {/* CLOSED STATE BANNER */}
                  {selectedTicket.status === 'CLOSED' && (
                    <div className="p-4 bg-slate-100 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                      <span>This case is permanently closed. (Satisfaction score: {selectedTicket.satisfactionScore || 'Recorded'})</span>
                      <button
                        type="button"
                        onClick={() => setIsReopenModalOpen(true)}
                        className="text-teal-600 dark:text-teal-400 hover:underline font-bold cursor-pointer"
                      >
                        Need further assistance? Reopen case
                      </button>
                    </div>
                  )}

                  {/* Historical Messages Flow */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white dark:bg-slate-900/40">
                    {/* Initial Summary Bubble */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300">
                      <span className="font-bold text-teal-600 dark:text-teal-400 block mb-1">
                        Initial Problem Statement:
                      </span>
                      {selectedTicket.initialSummary}
                    </div>

                    {messagesLoading ? (
                      <div className="flex items-center justify-center py-12">
                        <Spinner size="md" />
                      </div>
                    ) : messages.length === 0 ? (
                      <div className="text-center py-12 text-xs text-slate-400">
                        No messages exchanged yet.
                      </div>
                    ) : (
                      messages.map((m) => {
                        const isMe = m.senderRole === 'RENTER' || m.senderId === user?.id
                        return (
                          <div
                            key={m.id || m.clientMessageId}
                            className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                          >
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mb-0.5">
                              <span className="font-semibold text-slate-700 dark:text-slate-300">{isMe ? 'You' : m.senderName}</span>
                              {!isMe && (
                                <span className="bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded text-[9px] text-teal-600 dark:text-teal-300 font-mono">
                                  {m.senderRole}
                                </span>
                              )}
                              <span>•</span>
                              <span>
                                {new Date(m.createdAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <div
                              className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                                isMe
                                  ? 'bg-teal-600 text-white rounded-br-none shadow-xs'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-none border border-slate-200 dark:border-slate-700/80 shadow-xs'
                              }`}
                            >
                              {m.messageText}
                            </div>
                          </div>
                        )
                      })
                    )}

                    {isTypingRemote && selectedTicket.status !== 'RESOLVED' && selectedTicket.status !== 'CLOSED' && (
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 italic">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-bounce" />
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-bounce [animation-delay:0.2s]" />
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-bounce [animation-delay:0.4s]" />
                        <span>Support specialist is typing...</span>
                      </div>
                    )}
                    <div ref={messagesEndRef} />
                  </div>

                  {/* ACTIVE CHAT COMPOSER: Strictly hidden when RESOLVED, CLOSED, or ESCALATED */}
                  {selectedTicket.status !== 'RESOLVED' && selectedTicket.status !== 'CLOSED' && selectedTicket.status !== 'ESCALATED' && (
                    <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center gap-2">
                      <input
                        type="text"
                        value={newMessageText}
                        onChange={handleInputChange}
                        placeholder={
                          selectedTicket.status === 'WAITING_FOR_AGENT'
                            ? 'Agent will pick up shortly. Add additional details here...'
                            : 'Type your message to support agent...'
                        }
                        className="flex-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-teal-500"
                      />
                      <button
                        type="submit"
                        disabled={sending || !newMessageText.trim()}
                        className="px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl transition-colors disabled:opacity-50 flex items-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Send</span>
                      </button>
                    </form>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center flex-1 text-center p-8 text-slate-400">
                  <Headphones className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-3" />
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Select a Support Ticket</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm">
                    Choose a ticket from the left panel to open 2-way live chat with our support team or dispatch a new case.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* VIEW 2: DEDICATED COMPLAINTS DESK (3-STAGE TRACKER)                       */}
        {/* ========================================================================= */}
        {activeMainTab === 'complaints' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-[640px]">
            {/* LEFT: Complaints List */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden shadow-xs">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/40">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Registered Complaints
                </h3>
                <span className="text-xs font-mono font-bold text-amber-600 dark:text-amber-400">
                  {complaints.length} filed
                </span>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                {complaints.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 space-y-2">
                    <AlertTriangle className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-700" />
                    <p className="text-xs font-medium">No formal complaints registered.</p>
                  </div>
                ) : (
                  complaints.map((c) => (
                    <div
                      key={c.id}
                      onClick={() => setSelectedComplaint(c)}
                      className={`p-4 transition-all cursor-pointer relative group text-left ${
                        selectedComplaint?.id === c.id
                          ? 'bg-amber-50 dark:bg-amber-950/20 border-l-4 border-l-amber-500'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                          {c.complaintReference}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            c.status === 'RESOLVED'
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                              : c.status === 'UNDER_REVIEW'
                              ? 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/30'
                              : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                          }`}>
                            {c.status.replace(/_/g, ' ')}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleHideComplaint(c.id)
                            }}
                            className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-500 transition-all rounded"
                            title="Hide Complaint"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-800 dark:text-slate-200 line-clamp-2 leading-relaxed">
                        {c.description}
                      </p>

                      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/60 text-[10px] text-slate-400">
                        <span className="capitalize">{c.category.replace(/_/g, ' ')}</span>
                        <span>{new Date(c.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* RIGHT: 3-Stage Progress Tracker & Inspection */}
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col p-6 overflow-y-auto space-y-6 shadow-xs">
              {selectedComplaint ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-amber-600 dark:text-amber-400">
                          {selectedComplaint.complaintReference}
                        </span>
                        <span className="text-xs text-slate-400">• Formal Case Record</span>
                      </div>
                      <h2 className="text-base font-bold text-slate-900 dark:text-white mt-1">
                        Category: {selectedComplaint.category.replace(/_/g, ' ')}
                      </h2>
                    </div>

                    <div className="text-right text-xs text-slate-500 dark:text-slate-400">
                      <div>Target: <strong className="text-slate-700 dark:text-slate-300">{selectedComplaint.targetType}</strong></div>
                      <div>Submitted: {new Date(selectedComplaint.createdAt).toLocaleString()}</div>
                    </div>
                  </div>

                  {/* 3-STAGE PROGRESS TRACKER (Requirement 4) */}
                  <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-6">
                    <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider text-center">
                      Three-Stage Complaint Milestone Progress
                    </h3>

                    {/* Progress Track */}
                    <div className="grid grid-cols-3 gap-2 relative">
                      {/* Milestone 1: Ticket Submitted */}
                      <div className="flex flex-col items-center text-center space-y-2">
                        <div className="w-10 h-10 rounded-2xl bg-teal-500 text-white flex items-center justify-center font-bold text-sm shadow-sm ring-4 ring-teal-500/20">
                          <Check className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100">1. TICKET SUBMITTED</span>
                        <span className="text-[10px] text-slate-500">
                          {new Date(selectedComplaint.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Milestone 2: Under Review */}
                      <div className="flex flex-col items-center text-center space-y-2">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm shadow-sm transition-all ${
                          selectedComplaint.status === 'UNDER_REVIEW' || selectedComplaint.status === 'ESCALATED_TO_ADMIN' || selectedComplaint.status === 'RESOLVED'
                            ? 'bg-purple-600 text-white ring-4 ring-purple-500/20'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                        }`}>
                          {selectedComplaint.status === 'RESOLVED' ? (
                            <Check className="w-5 h-5" />
                          ) : (
                            <Clock className={`w-5 h-5 ${selectedComplaint.status === 'UNDER_REVIEW' ? 'animate-spin' : ''}`} />
                          )}
                        </div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100">2. UNDER REVIEW</span>
                        <span className="text-[10px] text-slate-500">
                          {selectedComplaint.status === 'SUBMITTED' ? 'Awaiting pickup' : 'Supervisor Assigned'}
                        </span>
                      </div>

                      {/* Milestone 3: Resolved */}
                      <div className="flex flex-col items-center text-center space-y-2">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold text-sm shadow-sm transition-all ${
                          selectedComplaint.status === 'RESOLVED'
                            ? 'bg-emerald-600 text-white ring-4 ring-emerald-500/20'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                        }`}>
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <span className="text-xs font-bold text-slate-800 dark:text-slate-100">3. RESOLVED</span>
                        <span className="text-[10px] text-slate-500">
                          {selectedComplaint.resolvedAt ? new Date(selectedComplaint.resolvedAt).toLocaleDateString() : 'Pending'}
                        </span>
                      </div>
                    </div>

                    {/* Stage 2 Live Update Banner if present */}
                    {selectedComplaint.status === 'UNDER_REVIEW' && (
                      <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 text-xs text-purple-900 dark:text-purple-200">
                        <span className="font-bold block mb-1">Investigation in Progress:</span>
                        <p className="leading-relaxed">
                          {selectedComplaint.renterVisibleUpdate || 'A Support Supervisor is actively reviewing this complaint and investigating staff/partner logs.'}
                        </p>
                      </div>
                    )}

                    {/* Escalated to Admin Badge */}
                    {selectedComplaint.status === 'ESCALATED_TO_ADMIN' && (
                      <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs text-rose-900 dark:text-rose-200 flex items-center gap-2">
                        <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0" />
                        <div>
                          <strong className="block">Escalated to Platform Administrator:</strong>
                          <span>This complaint has been escalated to platform executive oversight for formal adjudication.</span>
                        </div>
                      </div>
                    )}

                    {/* Stage 3 Final Resolution Notes if resolved */}
                    {selectedComplaint.status === 'RESOLVED' && (
                      <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200">
                        <span className="font-bold block mb-1">Final Resolution Summary:</span>
                        <p className="leading-relaxed">
                          {selectedComplaint.resolutionNotes || 'Investigation completed and corrective operational actions applied.'}
                        </p>
                        {selectedComplaint.resolvedAt && (
                          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block mt-2">
                            Closed at: {new Date(selectedComplaint.resolvedAt).toLocaleString()}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Complaint Details Card */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                      Complaint Statement
                    </h4>
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {selectedComplaint.description}
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center flex-1 text-center p-8 text-slate-400">
                  <AlertTriangle className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-3" />
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Select a Complaint Record</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm">
                    Select a complaint from the left panel to inspect its three-stage milestone tracker and formal resolution summary.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: NEW SUPPORT REQUEST                                              */}
      {/* ========================================================================= */}
      {isNewModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative text-slate-900 dark:text-white">
            <button
              type="button"
              onClick={() => setIsNewModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold mb-1">Create Support Request</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Dispatches your ticket to our dedicated live support desk for immediate pickup.
            </p>

            {newTicketError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs">
                {newTicketError}
              </div>
            )}

            <form onSubmit={handleCreateNewTicket} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-teal-500"
                >
                  <option value="TENANT_SUPPORT">General Tenant Assistance</option>
                  <option value="LISTING_VERIFICATION">Property & Listing Query</option>
                  <option value="FINANCIAL_RESILIENCE">Deposit & True Cost Query</option>
                  <option value="AI_COPILOT_ESCALATION">AI Copilot Recommendation Query</option>
                  <option value="TECHNICAL_SUPPORT">Platform & Login Issue</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Subject</label>
                <input
                  type="text"
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="Brief summary of your question..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Problem Statement</label>
                <textarea
                  required
                  rows={4}
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Describe your issue or what help you require in detail..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsNewModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={newLoading}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold disabled:opacity-50 transition-colors shadow-sm cursor-pointer"
                >
                  {newLoading ? 'Dispatching...' : 'Dispatch Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: REOPEN TICKET                                                    */}
      {/* ========================================================================= */}
      {isReopenModalOpen && selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative text-slate-900 dark:text-white">
            <button
              type="button"
              onClick={() => setIsReopenModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold mb-1">Reopen Support Ticket</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Ticket #{selectedTicket.ticketNumber} will be returned to the support queue for an available agent to claim. All previous messages will be preserved.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Reason for Reopening
                </label>
                <textarea
                  rows={3}
                  value={reopenReason}
                  onChange={(e) => setReopenReason(e.target.value)}
                  placeholder="Explain why further assistance is required..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-teal-500"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsReopenModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleReopenTicket}
                  disabled={actionLoading}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold disabled:opacity-50 transition-colors shadow-sm cursor-pointer"
                >
                  {actionLoading ? 'Reopening...' : 'Confirm & Reopen'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: HIDE TICKET FROM HISTORY (SOFT DELETION)                         */}
      {/* ========================================================================= */}
      {isHideTicketModalOpen && ticketToHide && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative text-slate-900 dark:text-white">
            <button
              type="button"
              onClick={() => setIsHideTicketModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold mb-1">Remove Ticket from My History</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              This will remove ticket #{ticketToHide.ticketNumber} from your visible list. The underlying record is safely preserved for administrative compliance.
            </p>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsHideTicketModalOpen(false)}
                className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmHideTicket}
                disabled={actionLoading}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold disabled:opacity-50 transition-colors shadow-sm cursor-pointer"
              >
                {actionLoading ? 'Removing...' : 'Hide Ticket'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: FILE FORMAL COMPLAINT                                            */}
      {/* ========================================================================= */}
      {isComplaintModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl relative text-slate-900 dark:text-white">
            <button
              type="button"
              onClick={() => setIsComplaintModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-lg font-bold mb-1 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <span>File Formal Customer Complaint</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">
              Complaints are formally registered as separate ticket cases with unique reference IDs and investigated by Support Supervisors.
            </p>

            <form onSubmit={handleCreateComplaint} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Complaint Category</label>
                <select
                  value={complaintCategory}
                  onChange={(e) => setComplaintCategory(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="SUPPORT_EMPLOYEE_BEHAVIOUR">Support Employee Behaviour</option>
                  <option value="SUPERVISOR_BEHAVIOUR">Supervisor Behaviour</option>
                  <option value="PROPERTY_PARTNER_BEHAVIOUR">Property Partner Behaviour</option>
                  <option value="PROPERTY_INFORMATION">Incorrect Property Information / Fake Listing</option>
                  <option value="AI_COPILOT_RESPONSES">AI Copilot Misleading Responses</option>
                  <option value="PLATFORM_BUGS">Platform Bugs & System Error</option>
                  <option value="TECHNICAL_FAILURES">Technical Failures & Downtime</option>
                  <option value="OTHER_SERVICE_ISSUES">Other Service-Related Issues</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Target Entity</label>
                  <select
                    value={complaintTargetType}
                    onChange={(e) => setComplaintTargetType(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="EMPLOYEE">Employee / Agent</option>
                    <option value="PARTNER">Property Partner</option>
                    <option value="PLATFORM_AI">AI Service</option>
                    <option value="PROPERTY">Property Listing</option>
                    <option value="SERVICE">General Service</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Related Support Ticket (Optional)</label>
                  <select
                    value={complaintRelatedTicketId || ''}
                    onChange={(e) => setComplaintRelatedTicketId(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="">None / Not ticket related</option>
                    {tickets.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.ticketNumber} — {t.subject}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Target Identifier / Staff Name / Listing ID (Optional)
                </label>
                <input
                  type="text"
                  value={complaintTargetId}
                  onChange={(e) => setComplaintTargetId(e.target.value)}
                  placeholder="e.g. Agent Name, Partner Org, Listing #..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Complaint Description
                </label>
                <textarea
                  required
                  rows={4}
                  value={complaintDescription}
                  onChange={(e) => setComplaintDescription(e.target.value)}
                  placeholder="Describe the incident, conduct, or technical failure with facts and context..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsComplaintModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={complaintSubmitting}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-bold disabled:opacity-50 transition-colors shadow-sm cursor-pointer"
                >
                  {complaintSubmitting ? 'Registering...' : 'Submit Complaint'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default MySupportTicketsPage

