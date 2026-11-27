import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Calendar,
  Clock,
  ArrowLeft,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from 'lucide-react'
import { getMyVisits } from '../../api/communications'
import type { VisitRequest } from '../../types'
import Spinner from '../../components/common/Spinner'

export const MyVisitsPage: React.FC = () => {
  const [visits, setVisits] = useState<VisitRequest[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadVisits()
  }, [])

  const loadVisits = async () => {
    setLoading(true)
    try {
      const data = await getMyVisits()
      setVisits(data)
    } catch (err) {
      console.error('Failed to load visits', err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'REQUESTED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-[10px] font-bold">
            <Clock className="w-3 h-3" />
            <span>Requested • Awaiting Confirmation</span>
          </span>
        )
      case 'CONFIRMED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
            <CheckCircle2 className="w-3 h-3" />
            <span>Confirmed with Partner</span>
          </span>
        )
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/30 text-[10px] font-bold">
            <CheckCircle2 className="w-3 h-3" />
            <span>Visit Completed</span>
          </span>
        )
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/30 text-[10px] font-bold">
            <XCircle className="w-3 h-3" />
            <span>Cancelled</span>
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
              <span className="text-slate-800 dark:text-slate-200">Scheduled Visits</span>
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2.5">
              <Calendar className="w-6 h-6 text-amber-500" />
              <span>My Scheduled Property Visits</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Confirmed and pending physical on-site apartment visits scheduled with landlords.
            </p>
          </div>

          <button
            onClick={loadVisits}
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
            <p className="text-xs text-slate-500 mt-3">Loading your scheduled visits...</p>
          </div>
        ) : visits.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 mx-auto flex items-center justify-center mb-4">
              <Calendar className="w-7 h-7 text-amber-500" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">No Visits Scheduled Yet</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1 mb-6">
              When viewing a property, click "Schedule Visit" to select your preferred date and time slot for an on-site viewing.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow-md shadow-teal-500/20 transition-all"
            >
              <span>Explore Listings</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visits.map((vis) => (
              <div
                key={vis.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-3">
                    <span className="font-mono text-xs font-bold text-slate-400">VISIT-#{vis.id}</span>
                    {getStatusBadge(vis.status)}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                      <Calendar className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                      <span>Date: {vis.preferredDate}</span>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>Slot: {vis.preferredTimeSlot}</span>
                    </div>

                    {vis.notes && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-750 mt-2">
                        Note: {vis.notes}
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400">
                    Booked {new Date(vis.createdAt).toLocaleDateString()}
                  </span>
                  <Link
                    to={`/listings/${vis.listingId}`}
                    className="inline-flex items-center gap-1 font-bold text-teal-600 dark:text-teal-400 hover:underline"
                  >
                    <span>View Property</span>
                    <ExternalLink className="w-3.5 h-3.5" />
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

export default MyVisitsPage
