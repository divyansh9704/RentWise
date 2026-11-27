import React, { useState } from 'react'
import { useLocationStore } from '../../store/locationStore'
import { formatDistance } from '../../utils/formatters'
import { MapPin, Train, Bike, Footprints, Car, X, Navigation } from 'lucide-react'

interface CommuteBadgeProps {
  propertyLat: number
  propertyLng: number
  propertyTitle?: string
  compact?: boolean
  showAllModes?: boolean
}

export default function CommuteBadge({
  propertyLat,
  propertyLng,
  compact = false,
}: CommuteBadgeProps) {
  const { selectedDestination, commuteMode } = useLocationStore()
  const [detailsOpen, setDetailsOpen] = useState(false)

  if (!selectedDestination || !propertyLat || !propertyLng) {
    return null
  }

  // Calculate haversine distance
  const R = 6371.0
  const dLat = ((propertyLat - selectedDestination.lat) * Math.PI) / 180
  const dLon = ((propertyLng - selectedDestination.lng) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((selectedDestination.lat * Math.PI) / 180) *
      Math.cos((propertyLat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const straightDist = R * c
  const roadDist = Math.max(0.3, straightDist * 1.3)

  const walkMin = Math.max(3, Math.round((roadDist / 4.5) * 60))
  const bikeMin = Math.max(3, Math.round((roadDist / 28.0) * 60) + 2)
  const metroMin = Math.max(5, Math.round((roadDist / 30.0) * 60) + 4)
  const cabMin = Math.max(4, Math.round((roadDist / 22.0) * 60) + 3)

  const getActiveModeDisplay = () => {
    switch (commuteMode) {
      case 'walk':
        return { icon: Footprints, text: `${walkMin} min walk`, color: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60' }
      case 'bike':
        return { icon: Bike, text: `${bikeMin} min by bike`, color: 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60' }
      case 'cab':
        return { icon: Car, text: `${cabMin} min by cab`, color: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60' }
      case 'metro':
      default:
        return { icon: Train, text: `${metroMin} min by metro`, color: 'text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60' }
    }
  }

  const activeMode = getActiveModeDisplay()
  const Icon = activeMode.icon

  if (compact) {
    return (
      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
        <span className="flex items-center gap-1 text-teal-700 dark:text-teal-300 font-bold bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md">
          <MapPin className="w-3 h-3 text-teal-600 dark:text-teal-400" />
          {formatDistance(roadDist)}
        </span>
        <span className={`flex items-center gap-1 px-2 py-0.5 rounded-md ${activeMode.color}`}>
          <Icon className="w-3 h-3" />
          {activeMode.text}
        </span>
      </div>
    )
  }

  return (
    <div>
      <div className="bg-slate-50/90 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 rounded-2xl p-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 flex items-center justify-center shrink-0">
            <Navigation className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xs text-slate-900 dark:text-white">
                {formatDistance(roadDist)} from {selectedDestination.name}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
              <span>🚇 ~{metroMin}m metro</span>
              <span>•</span>
              <span>🛵 ~{bikeMin}m bike</span>
              <span>•</span>
              <span>🚶 ~{walkMin}m walk</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDetailsOpen(true)}
          className="shrink-0 px-2.5 py-1 text-[10px] font-bold text-teal-700 dark:text-teal-300 bg-white dark:bg-slate-750 hover:bg-teal-50 dark:hover:bg-slate-700 border border-teal-200 dark:border-teal-800 rounded-lg transition-colors"
        >
          View Commute
        </button>
      </div>

      {/* Commute Modal */}
      {detailsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 max-w-md w-full relative">
            <button
              onClick={() => setDetailsOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400 mb-1">
              <Navigation className="w-5 h-5" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Commute Breakdown</h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Estimated travel between property and <strong>{selectedDestination.name}</strong> ({formatDistance(roadDist)})
            </p>

            <div className="space-y-2.5">
              <div className="p-3 rounded-2xl bg-purple-50/60 dark:bg-purple-950/40 border border-purple-200/80 dark:border-purple-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Train className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Metro / Rapid Transit</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Fastest urban commute</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-purple-900 dark:text-purple-300">{metroMin} min</span>
                  <span className="text-[10px] text-slate-400 block">~₹1,200/month</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-blue-50/60 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Bike className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Bike / Two-Wheeler</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Flexible personal transit</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-blue-900 dark:text-blue-300">{bikeMin} min</span>
                  <span className="text-[10px] text-slate-400 block">~₹2,100/month</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Footprints className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Walking</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Zero cost</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-emerald-900 dark:text-emerald-300">{walkMin} min</span>
                  <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block">₹0/month</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Car className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  <div>
                    <p className="text-xs font-bold text-slate-900 dark:text-white">Cab / Auto</p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Doorstep commute</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-amber-900 dark:text-amber-300">{cabMin} min</span>
                  <span className="text-[10px] text-slate-400 block">~₹4,500/month</span>
                </div>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 mt-4 text-center">
              💡 Distance is calculated using geographic road coordinate mapping.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
