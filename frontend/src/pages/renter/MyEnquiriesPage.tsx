import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  MessageSquare,
  ArrowLeft,
  Calendar,
  Building,
  RefreshCw,
  ExternalLink,
  Clock,
  CheckCircle2,
} from 'lucide-react'
import { getMyEnquiries } from '../../api/communications'
import type { Enquiry } from '../../types'
import Spinner from '../../components/common/Spinner'

export const MyEnquiriesPage: React.FC = () => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadEnquiries()
  }, [])

  const loadEnquiries = async () => {
    setLoading(true)
    try {
      const data = await getMyEnquiries()
      setEnquiries(data)
    } catch (err) {
      console.error('Failed to load enquiries', err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[10px] font-bold">
            <Clock className="w-3 h-3" />
            <span>Awaiting Partner Response</span>
          </span>
        )
      case 'RESPONDED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
            <CheckCircle2 className="w-3 h-3" />
            <span>Responded by Partner</span>
          </span>
        )
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold">
            <span>{status}</span>
          </span>
        )
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
              <Link to="/" className="hover:text-teal-600 dark:hover:text-teal-400 flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Home</span>
              </Link>
              <span>/</span>
              <span className="text-slate-800 dark:text-slate-200">My Enquiries</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
              <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              <span>My Property Enquiries</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              All formal inquiries sent to landlords and property partner agencies.
            </p>
          </div>

          <button
            onClick={loadEnquiries}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 transition-colors self-start sm:self-auto"
            title="Refresh"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        {loading ? (
          <div className="py-24 text-center">
            <Spinner size="lg" />
            <p className="text-xs text-slate-500 mt-3">Loading your enquiries...</p>
          </div>
        ) : enquiries.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 mx-auto flex items-center justify-center mb-4">
              <MessageSquare className="w-7 h-7 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No Inquiries Sent Yet</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1 mb-6">
              When exploring properties, use the "Enquire Now" button on any listing page to contact the property partner directly.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-md shadow-teal-500/20 transition-all"
            >
              <span>Explore Listings</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {enquiries.map((enq) => (
              <div
                key={enq.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">ENQ-#{enq.id}</span>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      Listing #{enq.listingId}
                    </span>
                  </div>
                  <div>{getStatusBadge(enq.status)}</div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Your Message:</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300/90 whitespace-pre-wrap bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl border border-slate-100 dark:border-slate-750">
                    {enq.message}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-2">
                  <div className="flex items-center gap-4">
                    {enq.moveInDate && (
                      <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Move-in: {enq.moveInDate}</span>
                      </span>
                    )}
                    <span>Sent: {new Date(enq.createdAt).toLocaleDateString()}</span>
                  </div>

                  <Link
                    to={`/listings/${enq.listingId}`}
                    className="inline-flex items-center gap-1 font-bold text-teal-600 dark:text-teal-400 hover:underline"
                  >
                    <span>View Property Details</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyEnquiriesPage
