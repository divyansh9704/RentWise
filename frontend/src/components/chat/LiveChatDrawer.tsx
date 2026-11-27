import React, { useEffect, useState, useRef } from 'react'
import { X, Send, MessageSquare } from 'lucide-react'
import { getMessages } from '../../api/communications'
import { useAuthStore } from '../../store/authStore'
import { useNativeSocket } from '../../hooks/useNativeSocket'
import type { ChatMessage, ConversationDto } from '../../types'

interface LiveChatDrawerProps {
  isOpen: boolean
  onClose: () => void
  conversation: ConversationDto | null
}

export const LiveChatDrawer: React.FC<LiveChatDrawerProps> = ({ isOpen, onClose, conversation }) => {
  const { user } = useAuthStore()
  const { connected, sendMessage, addListener } = useNativeSocket()

  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [inputText, setInputText] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen && conversation) {
      loadMessages(conversation.id)
    }
  }, [isOpen, conversation])

  useEffect(() => {
    const unsub = addListener('EVT_CHAT_MESSAGE', (payload: ChatMessage) => {
      if (conversation && payload.conversationId === conversation.id) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === payload.id)) return prev
          return [...prev, payload]
        })
      }
    })
    return () => unsub()
  }, [conversation, addListener])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const loadMessages = async (convId: string) => {
    setLoading(true)
    try {
      const data = await getMessages(convId)
      setMessages(data)
    } catch (err) {
      console.error('Failed to load chat messages:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim() || !conversation) return

    sendMessage(conversation.id, inputText.trim())
    setInputText('')
  }

  if (!isOpen || !conversation) return null

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 h-full flex flex-col shadow-2xl animate-fade-in transition-colors duration-200">
        {/* Drawer Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 dark:text-white text-sm max-w-[200px] truncate">
                  {conversation.listingTitle || 'Direct Communication'}
                </h3>
                <span
                  className={`w-2 h-2 rounded-full ${
                    connected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'
                  }`}
                  title={connected ? 'Connected via native WebSocket' : 'Connecting...'}
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {conversation.partnerOrgName || 'Verified Property Partner'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white dark:bg-slate-900">
          {loading ? (
            <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              <div className="w-6 h-6 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-2" />
              Loading message history...
            </div>
          ) : messages.length === 0 ? (
            <div className="py-16 text-center text-slate-500 dark:text-slate-400 space-y-2">
              <MessageSquare className="w-8 h-8 text-slate-400 dark:text-slate-600 mx-auto" />
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">No messages exchanged yet</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                Send a message below to connect in real time regarding this listing.
              </p>
            </div>
          ) : (
            messages.map((m, idx) => {
              const isMe = (user?.id !== undefined && user.id === m.senderId) || user?.email === m.senderEmail
              return (
                <div key={m.id || idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <div className="flex items-center gap-1.5 mb-1 px-1">
                    <span className="text-[10px] font-bold text-slate-600 dark:text-slate-400">
                      {isMe ? 'You' : m.senderName || m.senderRole}
                    </span>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500">
                      {m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </span>
                  </div>
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs shadow-xs ${
                      isMe
                        ? 'bg-gradient-to-r from-cyan-600 to-teal-600 text-white rounded-tr-none'
                        : 'bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-tl-none'
                    }`}
                  >
                    {m.messageText || m.message}
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/90 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 text-xs focus:outline-none focus:border-cyan-500 transition-colors"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white transition-colors disabled:opacity-40 cursor-pointer shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  )
}
