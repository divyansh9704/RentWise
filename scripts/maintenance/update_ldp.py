with open('frontend/src/pages/ListingDetailPage.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

# Normalize CRLF to LF for search
is_crlf = '\r\n' in text
if is_crlf:
    text = text.replace('\r\n', '\n')

# 1. Imports
t1 = """  Share2,
} from 'lucide-react'"""

r1 = """  Share2,
  MessageSquare,
  Send,
} from 'lucide-react'
import { createEnquiry, scheduleVisit, getOrCreateConversation } from '../api/communications'
import { LiveChatDrawer } from '../components/chat/LiveChatDrawer'
import type { ConversationDto } from '../types'"""

assert t1 in text, "Target 1 not found"
text = text.replace(t1, r1, 1)

# 2. State
t2 = "  const [visitSuccess, setVisitSuccess] = useState(false)"
r2 = """  const [visitSuccess, setVisitSuccess] = useState(false)
  const [visitLoading, setVisitLoading] = useState(false)

  // Enquiry Modal State
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false)
  const [enquiryMessage, setEnquiryMessage] = useState('')
  const [enquiryMoveIn, setEnquiryMoveIn] = useState('')
  const [enquirySuccess, setEnquirySuccess] = useState(false)
  const [enquiryLoading, setEnquiryLoading] = useState(false)

  // Live Chat Drawer State
  const [chatOpen, setChatOpen] = useState(false)
  const [activeConversation, setActiveConversation] = useState<ConversationDto | null>(null)"""

assert t2 in text, "Target 2 not found"
text = text.replace(t2, r2, 1)

# 3. Handlers
t3 = """  const handleVisitSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setVisitSuccess(true)
    setTimeout(() => {
      setVisitSuccess(false)
      setVisitModalOpen(false)
    }, 2000)
  }"""

r3 = """  const handleVisitSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setVisitLoading(true)
    try {
      await scheduleVisit({
        listingId: listing.id,
        preferredDate: visitDate,
        preferredTimeSlot: 'Evening (4 PM - 7 PM)',
        notes: `Name: ${visitName}, Phone: ${visitPhone}`,
      })
      setVisitSuccess(true)
      setTimeout(() => {
        setVisitSuccess(false)
        setVisitModalOpen(false)
      }, 2000)
    } catch (err) {
      console.error('Failed to schedule visit:', err)
      alert('Failed to schedule visit. Please ensure you are logged in.')
    } finally {
      setVisitLoading(false)
    }
  }

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setEnquiryLoading(true)
    try {
      await createEnquiry({
        listingId: listing.id,
        moveInDate: enquiryMoveIn,
        message: enquiryMessage,
      })
      setEnquirySuccess(true)
      setTimeout(() => {
        setEnquirySuccess(false)
        setEnquiryModalOpen(false)
        setEnquiryMessage('')
      }, 2000)
    } catch (err) {
      console.error('Failed to submit enquiry:', err)
      alert('Failed to submit enquiry.')
    } finally {
      setEnquiryLoading(false)
    }
  }

  const handleOpenChat = async () => {
    if (!auth) {
      openAuthGate(
        {
          type: 'REQUEST_VISIT',
          listingId: listing.id,
          listingTitle: listing.title,
          onSuccess: () => handleOpenChat(),
        },
        'Log in to chat in real time with the property partner.'
      )
      return
    }

    try {
      const conv = await getOrCreateConversation(listing.id)
      setActiveConversation(conv)
      setChatOpen(true)
    } catch (err) {
      console.error('Failed to open chat:', err)
      alert('Failed to open chat session.')
    }
  }"""

assert t3 in text, "Target 3 not found"
text = text.replace(t3, r3, 1)

# 4. CTAs
t4 = """              {/* CTAs */}
              <div className="space-y-3">
                <button
                  onClick={handleRequestVisitClick}
                  className="w-full py-3.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-2xl font-bold text-sm shadow-xl shadow-teal-600/20 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Request a Free Visit</span>
                </button>

                <Link
                  to={`/simulator?listingId=${listing.id}`}"""

r4 = """              {/* CTAs */}
              <div className="space-y-3">
                <button
                  onClick={handleRequestVisitClick}
                  className="w-full py-3.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-2xl font-bold text-sm shadow-xl shadow-teal-600/20 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Request a Free Visit</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      if (!auth) {
                        openAuthGate(
                          { type: 'REQUEST_VISIT', listingId: listing.id, listingTitle: listing.title, onSuccess: () => setEnquiryModalOpen(true) },
                          'Log in to send an inquiry directly to the landlord.'
                        )
                        return
                      }
                      setEnquiryModalOpen(true)
                    }}
                    className="py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 text-teal-500" />
                    <span>Inquire</span>
                  </button>

                  <button
                    onClick={handleOpenChat}
                    className="py-2.5 bg-cyan-600/10 hover:bg-cyan-600/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Live Chat</span>
                  </button>
                </div>

                <Link
                  to={`/simulator?listingId=${listing.id}`}"""

assert t4 in text, "Target 4 not found"
text = text.replace(t4, r4, 1)

# 5. Modals at bottom
t5 = """      {/* Photo Viewer Modal */}
      {activePhotoIdx !== null && ("""

r5 = """      {/* Send Enquiry Modal */}
      {enquiryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 max-w-md w-full relative">
            <button
              onClick={() => setEnquiryModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            {enquirySuccess ? (
              <div className="text-center py-8">
                <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Inquiry Delivered!</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  The landlord has received your inquiry and can reply directly in real time.
                </p>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="space-y-4">
                <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 mb-1">
                  <Send className="w-5 h-5" />
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">Inquire About Property</h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Send a verified inquiry for <strong>{listing.title}</strong>
                </p>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Target Move-in Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={enquiryMoveIn}
                    onChange={(e) => setEnquiryMoveIn(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Your Question / Message <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={enquiryMessage}
                    onChange={(e) => setEnquiryMessage(e.target.value)}
                    placeholder="e.g. Is covered car parking included? Can we move in with 2 roommates? What is the maintenance charge?"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={enquiryLoading || !enquiryMessage.trim()}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs shadow-md transition-all mt-4 disabled:opacity-50 cursor-pointer"
                >
                  {enquiryLoading ? 'Sending...' : 'Send Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Live Chat Drawer */}
      <LiveChatDrawer
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        conversation={activeConversation}
      />

      {/* Photo Viewer Modal */}
      {activePhotoIdx !== null && ("""

assert t5 in text, "Target 5 not found"
text = text.replace(t5, r5, 1)

if is_crlf:
    text = text.replace('\n', '\r\n')

with open('frontend/src/pages/ListingDetailPage.tsx', 'w', encoding='utf-8') as f:
    f.write(text)

print("ListingDetailPage.tsx updated successfully!")
