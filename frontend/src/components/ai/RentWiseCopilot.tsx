import React, { useState, useRef, useEffect } from 'react'
import aiClient from '../../api/aiClient'
import { Link, useNavigate } from 'react-router-dom'
import {
  Sparkles,
  Send,
  Bot,
  User,
  X,
  Minimize2,
  Maximize2,
  Scale,
  Calendar,
  MapPin,
  ShieldCheck,
  Check,
  ArrowUpRight,
  RotateCcw,
  CheckCircle2,
  Navigation,
  Headphones,
} from 'lucide-react'
import type { AskResponse, Listing } from '../../types'
import { formatCurrency, formatRent } from '../../utils/formatters'
import { getListingImage } from '../../utils/imageUtils'
import { useComparisonStore } from '../../store/comparisonStore'
import { useSavedListings } from '../../hooks/useSavedListings'
import { useLocationStore } from '../../store/locationStore'
import { useAuthStore } from '../../store/authStore'
import { useAuthGateStore } from '../../store/authGateStore'
import SaveListingButton from '../common/SaveListingButton'
import { createSupportTicket, SupportTicket } from '../../api/support'
import { scheduleVisit } from '../../api/communications'
import { toast } from '../../store/toastStore'

interface ChatMessage {
  id: string
  sender: 'user' | 'copilot'
  text: string
  timestamp: Date
  listings?: Listing[]
  suggestedFollowups?: string[]
}

interface RentWiseCopilotProps {
  isModal?: boolean
  onClose?: () => void
  initialPrompt?: string
}

const DEFAULT_PROMPTS = [
  'Find rooms near Jaypee College Noida under ₹10,000',
  'Find single rooms near Amity University with food',
  'Show properties near Hinjewadi Pune with lowest True Cost',
  'Compare single rooms vs double sharing in Sector 62',
  'Which homes include food and high-speed Wi-Fi?',
]

export default function RentWiseCopilot({
  isModal = false,
  onClose,
  initialPrompt,
}: RentWiseCopilotProps) {
  const navigate = useNavigate()
  const [input, setInput] = useState(initialPrompt || '')
  const [loading, setLoading] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  // Visit Request Modal State
  const [selectedListingForVisit, setSelectedListingForVisit] = useState<Listing | null>(null)
  const [visitName, setVisitName] = useState('')
  const [visitPhone, setVisitPhone] = useState('')
  const [visitDate, setVisitDate] = useState('')
  const [visitSuccess, setVisitSuccess] = useState(false)
  const [visitSubmitting, setVisitSubmitting] = useState(false)

  // Support Handoff Modal State
  const [isSupportModalOpen, setIsSupportModalOpen] = useState(false)
  const [supportSubject, setSupportSubject] = useState('')
  const [supportCategory, setSupportCategory] = useState('DISPUTE')
  const [supportSummary, setSupportSummary] = useState('')
  const [supportLoading, setSupportLoading] = useState(false)
  const [supportSuccessTicket, setSupportSuccessTicket] = useState<SupportTicket | null>(null)
  const [supportError, setSupportError] = useState<string | null>(null)

  // Comparison & Saved Store Integrations
  const { addToListings, removeFromListings, isInComparison } = useComparisonStore()
  const { data: savedListings } = useSavedListings()
  const { isAuthenticated, user } = useAuthStore()
  const { openAuthGate } = useAuthGateStore()
  const { selectedDestination } = useLocationStore()

  const auth = isAuthenticated()

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'copilot',
      text: "👋 Hi! I'm your **RentWise AI Rental Concierge**.\n\nTell me where you work or study, your budget, or your lifestyle needs in plain English. I don't just show sticker rent—I calculate your **True Cost of Living** (meals, daily commute, utilities) using real RentWise property data across India.\n\nHow can I help you find your next home today?",
      timestamp: new Date(),
      suggestedFollowups: [
        'Find rooms near Jaypee College Noida under ₹10k',
        'Single room near Amity University with food',
        'Which properties have the lowest True Cost?',
      ],
    },
  ])

  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, loading])

  // Handle Comparison toggle
  const handleCompareToggle = (listing: Listing) => {
    if (isInComparison(listing.id)) {
      removeFromListings(listing.id)
    } else {
      addToListings(listing)
    }
  }

  // Handle Visit Request submit
  const handleVisitSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedListingForVisit || !visitName || !visitPhone || !visitDate || visitSubmitting) return
    setVisitSubmitting(true)
    try {
      await scheduleVisit({
        listingId: selectedListingForVisit.id,
        preferredDate: visitDate,
        preferredTimeSlot: 'MORNING',
        notes: `Contact: ${visitName} (${visitPhone}) — requested via RentWise Copilot`,
      })
      setVisitSuccess(true)
      setTimeout(() => {
        setVisitSuccess(false)
        setSelectedListingForVisit(null)
        setVisitName('')
        setVisitPhone('')
        setVisitDate('')
      }, 2200)
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Could not schedule the visit. Please try again.')
    } finally {
      setVisitSubmitting(false)
    }
  }

  // Clear Chat history
  const handleClearChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        sender: 'copilot',
        text: "Started a fresh conversation. What location or budget should we look into?",
        timestamp: new Date(),
        suggestedFollowups: DEFAULT_PROMPTS.slice(0, 3),
      },
    ])
  }

  // Open Support Handoff Modal
  const handleOpenSupportHandoff = () => {
    if (!auth) {
      openAuthGate({ type: 'CUSTOM_ACTION' }, 'Please sign in to request live human support assistance.')
      return
    }
    const lastUserMessage = [...messages].reverse().find((m) => m.sender === 'user')?.text || ''
    setSupportSubject(lastUserMessage ? `Assistance with: ${lastUserMessage.slice(0, 45)}...` : 'AI Copilot Assistance Request')
    setSupportSummary(lastUserMessage ? `Tenant query: "${lastUserMessage}"\nEscalated from Copilot conversation.` : 'Requesting human support review.')
    setSupportError(null)
    setSupportSuccessTicket(null)
    setIsSupportModalOpen(true)
  }

  // Submit Support Ticket
  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supportSubject.trim() || !supportSummary.trim()) return
    setSupportLoading(true)
    setSupportError(null)
    try {
      const transcript = JSON.stringify(
        messages.map((m) => ({
          sender: m.sender,
          text: m.text,
          timestamp: m.timestamp,
        }))
      )
      const idempotencyKey = `copilot-handoff-${user?.email || 'user'}-${messages.length}-${Math.floor(Date.now() / 120000)}`
      const ticket = await createSupportTicket({
        subject: supportSubject,
        category: supportCategory,
        initialSummary: supportSummary,
        aiTranscript: transcript,
        priority: 'MEDIUM',
        idempotencyKey,
      })
      setSupportSuccessTicket(ticket)
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: 'copilot',
          text: `🛡️ **Support Ticket Created: ${ticket.ticketNumber}**\n\nYour request has been dispatched to our human support desk with status: **${ticket.status}**.\nA verified RentWise support agent or supervisor will assist you shortly. You can monitor the ticket and chat directly in real time at **My Support Tickets**.`,
          timestamp: new Date(),
        },
      ])
    } catch (err: any) {
      setSupportError(err.response?.data?.message || 'Failed to submit support ticket. Please try again.')
    } finally {
      setSupportLoading(false)
    }
  }

  const handleSend = async (queryText?: string) => {
    const textToSend = queryText || input
    if (!textToSend.trim() || loading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    if (!queryText) setInput('')
    setLoading(true)

    // Build structured conversation history payload for contextual refinement
    const historyPayload = messages
      .filter((m) => m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      }))

    try {
      const res = await aiClient.post<AskResponse>('/ask', {
        query: textToSend,
        top_k: 3,
        conversation_history: historyPayload,
        saved_listing_ids: savedListings?.map((sl) => sl.listing.id) || [],
        comparison_listing_ids: useComparisonStore.getState().selectedListings.map((l) => l.id),
        active_destination: selectedDestination
          ? {
              name: selectedDestination.name,
              lat: selectedDestination.lat,
              lng: selectedDestination.lng,
              city: selectedDestination.city,
            }
          : undefined,
        recommendation_mode: (sessionStorage.getItem('rentwise_recommendation_mode') as 'flexible' | 'strict') || 'flexible',
      })

      const copilotResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'copilot',
        text: res.data.answer || 'Here are verified options matching your requirements:',
        timestamp: new Date(),
        listings: res.data.listings || [],
        suggestedFollowups: res.data.suggested_followups || [
          'Which option has the lowest True Cost?',
          'Compare these options',
          'Show cheaper alternatives',
        ],
      }

      setMessages((prev) => [...prev, copilotResponse])
    } catch {
      const fallbackResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'copilot',
        text: "I'm having trouble retrieving RentWise listings right now. Please check your connection and try again in a moment.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, fallbackResponse])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div
      className={`flex flex-col bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden transition-all duration-300 animate-in fade-in zoom-in-95 ${
        isModal
          ? isExpanded
            ? 'w-full max-w-5xl h-[90vh]'
            : 'w-full max-w-2xl h-[680px]'
          : 'w-full h-full min-h-[550px]'
      }`}
    >
      {/* 1. Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-teal-950 px-6 py-4 text-white flex items-center justify-between border-b border-slate-800/80 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 p-0.5 shadow-lg shadow-teal-500/20 shrink-0">
            <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-teal-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base tracking-wide text-white">RentWise Copilot</h3>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                AI Concierge
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Grounded in Real RentWise Property Data • True Cost Calculator
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenSupportHandoff}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30 transition-all cursor-pointer"
            title="Escalate to Human Support Agent"
          >
            <Headphones className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Human Agent</span>
          </button>
          <button
            onClick={handleClearChat}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            title="Start new conversation"
            aria-label="Clear chat"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          {isModal && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              title={isExpanded ? 'Minimize' : 'Expand'}
              aria-label={isExpanded ? 'Minimize modal' : 'Expand modal'}
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="Close copilot"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* 2. Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-slate-50/70 dark:bg-slate-950/80 custom-scrollbar">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.sender === 'copilot' && (
              <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-sm mt-1">
                <Bot className="w-4 h-4" />
              </div>
            )}

            <div className="max-w-[88%] space-y-3">
              {/* Message Bubble */}
              <div
                className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-teal-600 text-white rounded-br-none shadow-md font-medium'
                    : 'bg-white dark:bg-slate-850 text-slate-800 dark:text-slate-100 rounded-tl-none border border-slate-200/80 dark:border-slate-700/80 shadow-xs'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>
              </div>

              {/* Real Grounded Property Cards */}
              {msg.listings && msg.listings.length > 0 && (
                <div className="space-y-3 pt-1">
                  <p className="text-[11px] font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-teal-500" />
                    Verified Properties from RentWise Database
                  </p>
                  <div className="grid grid-cols-1 gap-3">
                    {msg.listings.map((l) => {
                      const isCompared = isInComparison(l.id)
                      const trueCostVal = l.true_cost || l.price * 1.3
                      const distVal = l.distance_km != null ? l.distance_km : l.distanceKm

                      return (
                        <div
                          key={l.id}
                          className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-700/90 p-4 shadow-sm hover:border-teal-400 dark:hover:border-teal-500 hover:shadow-md transition-all flex flex-col sm:flex-row gap-4 group"
                        >
                          {/* Image */}
                          <div className="relative w-full sm:w-36 h-28 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                            <img
                              src={getListingImage(l.imageUrl, l.roomType, l.id)}
                              alt={l.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-950/80 text-white capitalize">
                              {l.roomType ? `${l.roomType} room` : 'Coliving'}
                            </div>
                          </div>

                          {/* Details */}
                          <div className="flex-1 min-w-0 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1">
                                <span className="flex items-center gap-1 font-medium truncate">
                                  <MapPin className="w-3.5 h-3.5 text-teal-500 shrink-0" />
                                  {l.neighbourhood || 'Locality'}
                                </span>
                                {distVal != null && (
                                  <span className="flex items-center gap-1 text-[11px] font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md shrink-0">
                                    <Navigation className="w-3 h-3 text-teal-500" />
                                    {distVal.toFixed(1)} km away
                                  </span>
                                )}
                              </div>

                              <Link
                                to={`/listings/${l.id}`}
                                onClick={onClose}
                                className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors"
                              >
                                {l.title}
                              </Link>

                              {/* Features Pills */}
                              <div className="flex flex-wrap items-center gap-1.5 mt-2 text-[10px]">
                                {l.foodIncluded && (
                                  <span className="px-2 py-0.5 rounded-md font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                                    <Check className="w-2.5 h-2.5" /> 3 Meals Included
                                  </span>
                                )}
                                {l.internetIncluded && (
                                  <span className="px-2 py-0.5 rounded-md font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                    Wi-Fi
                                  </span>
                                )}
                                {l.safetyScore && (
                                  <span className="px-2 py-0.5 rounded-md font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center gap-1">
                                    <ShieldCheck className="w-3 h-3 text-teal-500" />
                                    {l.safetyScore.toFixed(1)} Safety
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Financial Dual Box */}
                            <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-baseline justify-between">
                              <div>
                                <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                                  Sticker Rent
                                </span>
                                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                  {formatRent(l.price, l.type)}
                                </span>
                              </div>

                              <div className="text-right">
                                <span className="text-[10px] text-teal-700 dark:text-teal-400 uppercase font-bold tracking-wider block">
                                  Estimated True Cost
                                </span>
                                <span className="text-sm font-black text-teal-700 dark:text-teal-300">
                                  {formatCurrency(trueCostVal)}/mo
                                </span>
                              </div>
                            </div>

                            {/* Actions Row */}
                            <div className="mt-3 flex flex-wrap items-center gap-2">
                              <Link
                                to={`/listings/${l.id}`}
                                onClick={onClose}
                                className="flex-1 text-center py-1.5 px-2.5 bg-slate-900 dark:bg-teal-600 hover:bg-teal-700 dark:hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1"
                              >
                                <span>View Details</span>
                                <ArrowUpRight className="w-3 h-3" />
                              </Link>

                              <button
                                onClick={() => handleCompareToggle(l)}
                                className={`py-1.5 px-2.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1 cursor-pointer ${
                                  isCompared
                                    ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                                }`}
                              >
                                <Scale className="w-3 h-3" />
                                <span>{isCompared ? 'Compared' : '+ Compare'}</span>
                              </button>

                              <SaveListingButton
                                listingId={l.id}
                                listing={l}
                                listingTitle={l.title}
                                variant="icon"
                                size="sm"
                              />

                              <button
                                onClick={() => {
                                  if (!auth) {
                                    openAuthGate(
                                      { type: 'CUSTOM_ACTION' },
                                      'Sign in or create an account to schedule a property visit.'
                                    )
                                    return
                                  }
                                  setSelectedListingForVisit(l)
                                }}
                                className="py-1.5 px-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold transition-all border border-slate-200 dark:border-slate-700 flex items-center gap-1 cursor-pointer"
                              >
                                <Calendar className="w-3 h-3 text-teal-600" />
                                <span>Book Visit</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Follow-up Suggestion Chips */}
              {msg.suggestedFollowups && msg.suggestedFollowups.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {msg.suggestedFollowups.map((chip, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(chip)}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-900 transition-all text-left flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 text-teal-600 shrink-0" />
                      <span>{chip}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {msg.sender === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-slate-900 dark:bg-slate-700 text-white flex items-center justify-center shrink-0 shadow-sm mt-1 font-bold text-xs">
                {user?.name?.charAt(0).toUpperCase() || <User className="w-4 h-4" />}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 items-center text-slate-500 text-sm animate-in fade-in">
            <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 animate-pulse">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white dark:bg-slate-850 p-3.5 rounded-2xl rounded-tl-none border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 rounded-full bg-teal-500 animate-bounce [animation-delay:0.4s]" />
              <span className="text-xs text-slate-600 dark:text-slate-300 font-medium ml-1">
                Searching real RentWise properties & computing True Costs...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* 3. Input & Command Box */}
      <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSend()
          }}
          className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/90 rounded-2xl border border-slate-300/80 dark:border-slate-700 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/20 p-1.5 pl-4 transition-all"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tell Copilot what you need (e.g., 'Find rooms near Jaypee under ₹10k')..."
            className="flex-1 bg-transparent text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="w-10 h-10 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-40 disabled:hover:bg-teal-600 text-white flex items-center justify-center shadow-md transition-all shrink-0 cursor-pointer"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="flex items-center justify-between mt-2 px-1 text-[11px] text-slate-400 dark:text-slate-500">
          <span>Grounded in Neon PostgreSQL Database</span>
          <Link
            to="/simulator"
            onClick={onClose}
            className="text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1 font-semibold"
          >
            <ShieldCheck className="w-3 h-3" />
            Financial Resilience
          </Link>
        </div>
      </div>

      {/* 4. Book Visit Modal within Copilot */}
      {selectedListingForVisit && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Schedule Property Visit
                </h3>
              </div>
              <button
                onClick={() => setSelectedListingForVisit(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                {selectedListingForVisit.title}
              </p>
              <p className="text-[11px] text-slate-400">{selectedListingForVisit.neighbourhood}</p>
            </div>

            {visitSuccess ? (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-center space-y-1 animate-in zoom-in-95">
                <CheckCircle2 className="w-8 h-8 mx-auto text-emerald-600" />
                <p className="font-bold text-sm">Visit Request Received!</p>
                <p className="text-xs">The property manager will call you to confirm your slot.</p>
              </div>
            ) : (
              <form onSubmit={handleVisitSubmit} className="space-y-3">
                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={visitName}
                    onChange={(e) => setVisitName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full mt-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={visitPhone}
                    onChange={(e) => setVisitPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full mt-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                    Preferred Visit Date
                  </label>
                  <input
                    type="date"
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full mt-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-teal-500/20 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedListingForVisit(null)}
                    className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={visitSubmitting}
                    className="flex-1 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-md transition-all disabled:opacity-60"
                  >
                    Confirm Visit Slot
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
      {/* 5. Human Support Agent Handoff Modal */}
      {isSupportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Headphones className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Live Support Agent Handoff
                </h3>
              </div>
              <button
                onClick={() => setIsSupportModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {supportSuccessTicket ? (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-center space-y-2 animate-in zoom-in-95">
                <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-600 dark:text-emerald-400" />
                <p className="font-bold text-sm">Support Ticket Dispatched!</p>
                <div className="inline-block px-3 py-1 bg-white/70 dark:bg-slate-900/70 rounded-full font-mono text-xs font-semibold">
                  {supportSuccessTicket.ticketNumber}
                </div>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Status: <strong>{supportSuccessTicket.status}</strong>. An agent in our Employee Portal has received an immediate live alert and will respond shortly.
                </p>
                <div className="flex items-center justify-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsSupportModalOpen(false)
                      if (onClose) onClose()
                      navigate(`/support?ticketId=${supportSuccessTicket.id}`)
                    }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
                  >
                    <Headphones className="w-3.5 h-3.5" />
                    Open Support Desk & Live Chat
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsSupportModalOpen(false)}
                    className="px-3 py-2 bg-white/70 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-white dark:hover:bg-slate-700 transition-all border border-emerald-200 dark:border-emerald-800/50"
                  >
                    Stay in Copilot
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSupportSubmit} className="space-y-3">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Escalate your query to our verified human support desk. An agent will review your conversation history and intervene.
                </p>

                {supportError && (
                  <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 text-xs">
                    {supportError}
                  </div>
                )}

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                    Category
                  </label>
                  <select
                    value={supportCategory}
                    onChange={(e) => setSupportCategory(e.target.value)}
                    className="w-full mt-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  >
                    <option value="DISPUTE">Dispute / Legal Clause Clarification</option>
                    <option value="CONTRACT">Lease Agreement Review</option>
                    <option value="PAYMENT">Security Deposit / Payment Inquiry</option>
                    <option value="VISIT">Property Visit Escalation</option>
                    <option value="GENERAL">General Operational Support</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                    Subject
                  </label>
                  <input
                    type="text"
                    required
                    value={supportSubject}
                    onChange={(e) => setSupportSubject(e.target.value)}
                    placeholder="Brief description of the issue"
                    className="w-full mt-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase">
                    Summary & Context
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={supportSummary}
                    onChange={(e) => setSupportSummary(e.target.value)}
                    placeholder="Provide details for the support agent..."
                    className="w-full mt-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-800 dark:text-slate-100"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSupportModalOpen(false)}
                    className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={supportLoading}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md transition-all"
                  >
                    {supportLoading ? 'Submitting...' : 'Dispatch Ticket'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
