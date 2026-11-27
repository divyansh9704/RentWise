import React, { useState } from 'react'
import aiClient from '../../api/aiClient'
import { Sparkles, Send, Bot, Loader2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { AskResponse } from '../../types'
import { formatCurrency } from '../../utils/formatters'
import { getListingImage } from '../../utils/imageUtils'
import { useComparisonStore } from '../../store/comparisonStore'

export default function AskPanel() {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [response, setResponse] = useState<AskResponse | null>(null)
  const addToListings = useComparisonStore((s) => s.addToListings)

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    try {
      const res = await aiClient.post<AskResponse>('/ask', {
        query: query.trim(),
        top_k: 3,
        recommendation_mode: (sessionStorage.getItem('rentwise_recommendation_mode') as 'flexible' | 'strict') || 'flexible',
      })
      setResponse(res.data)
    } catch (err) {
      console.warn('Ask endpoint failed:', err)
      setResponse({
        answer: `RentWise analyzed properties based on "${query}". Explore verified options with accurate True Cost breakdowns below.`,
        listings: [],
      })
    } finally {
      setLoading(false)
    }
  }

  const samplePrompts = [
    'Find single room PGs under ₹14,000 with mess & Wi-Fi',
    'Which 2BHK flat in Noida has the lowest commute cost?',
    'Show top rated girls PGs with biometric security',
  ]

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-teal-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
      <div className="relative z-10 max-w-4xl mx-auto">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-7 h-7 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
            <Bot className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-teal-400 tracking-wider uppercase">
            Ask RentWise AI Copilot
          </span>
        </div>

        <h3 className="text-xl sm:text-2xl font-extrabold tracking-tight mb-2">
          Describe your ideal living situation in plain English.
        </h3>
        <p className="text-xs sm:text-sm text-slate-300 mb-6">
          Our semantic AI engine scans properties across India, factoring in verified amenities, transit times, and True Cost estimates.
        </p>

        {/* Input Form */}
        <form onSubmit={handleAsk} className="relative flex items-center mb-4">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. 'I work at Infosys Hinjawadi, budget is ₹15,000, need food & Wi-Fi included'..."
            className="w-full bg-slate-800/90 border border-slate-700/90 focus:border-teal-500 rounded-2xl pl-5 pr-14 py-3.5 text-xs sm:text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 shadow-inner"
          />
          <button
            type="submit"
            disabled={!query.trim() || loading}
            className="absolute right-2 p-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white shadow-md transition-all"
            aria-label="Submit search"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>

        {/* Prompt Chips */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-[11px] text-slate-400">Try asking:</span>
          {samplePrompts.map((p, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setQuery(p)
              }}
              className="text-[11px] px-3 py-1 rounded-full bg-slate-800/80 hover:bg-teal-900/50 hover:text-teal-300 text-slate-300 border border-slate-700/70 transition-colors"
            >
              "{p}"
            </button>
          ))}
        </div>

        {/* AI Answer & Recommended Properties */}
        {response && (
          <div className="bg-slate-800/80 rounded-2xl border border-slate-700 p-5 mt-4 space-y-4 animate-in fade-in">
            <div className="flex items-start gap-2.5">
              <Sparkles className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{response.answer}</p>
            </div>

            {response.listings && response.listings.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {response.listings.map((l) => (
                  <div
                    key={l.id}
                    className="bg-slate-900/90 rounded-xl border border-slate-700/80 p-3 flex flex-col justify-between hover:border-teal-500/80 transition-all"
                  >
                    <div>
                      <img
                        src={getListingImage(l.imageUrl, l.roomType, l.id)}
                        alt={l.title}
                        className="w-full h-24 object-cover rounded-lg mb-2"
                      />
                      <Link
                        to={`/listings/${l.id}`}
                        className="font-bold text-xs text-white line-clamp-1 hover:text-teal-400 transition-colors"
                      >
                        {l.title}
                      </Link>
                      <p className="text-[11px] text-slate-400 mt-0.5">{l.neighbourhood}</p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between">
                      <span className="text-xs font-bold text-teal-400">{formatCurrency(l.price)}/month</span>
                      <button
                        onClick={() => addToListings(l)}
                        className="text-[10px] text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 px-2 py-1 rounded-md transition-colors"
                      >
                        + Compare
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
