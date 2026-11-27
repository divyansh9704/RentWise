import React, { useState, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import client from '../../api/client'
import { TrueCostBreakdown, TRANSPORT_MODES } from '../../types'
import { formatCurrency } from '../../utils/formatters'
import { Calculator } from 'lucide-react'

interface WhatIfSimulatorProps {
  listingId: number
  initialTrueCost?: TrueCostBreakdown
  initialScore?: number
  onUpdate?: (newTrueCost: TrueCostBreakdown, newScore: number) => void
}

export default function WhatIfSimulator({
  listingId,
  initialTrueCost = {
    rent: 10000,
    electricity: 1000,
    food: 4000,
    internet: 600,
    transport: 1200,
    total: 16800,
    transportMode: 'metro',
    distanceKm: 3.5,
    foodIncluded: false,
    internetIncluded: false,
  },
  onUpdate,
}: WhatIfSimulatorProps) {
  const [rent, setRent] = useState(initialTrueCost.rent)
  const [distanceKm, setDistanceKm] = useState(initialTrueCost.distanceKm || 3.5)
  const [transportMode, setTransportMode] = useState(initialTrueCost.transportMode || 'metro')

  // Transport calculation
  const getTransportCost = (mode: string, dist: number) => {
    switch (mode) {
      case 'walk':
        return 0
      case 'metro':
        return Math.min(1800, Math.round(dist * 3 * 2 * 24))
      case 'bus':
        return Math.min(1000, Math.round(dist * 2 * 2 * 24))
      case 'bike':
        return Math.round(dist * 4.5 * 2 * 26)
      case 'cab':
        return Math.round(dist * 12 * 2 * 22)
      default:
        return 1200
    }
  }

  const simulatedTransport = getTransportCost(transportMode, distanceKm)
  const simulatedTotal =
    rent +
    initialTrueCost.electricity +
    initialTrueCost.food +
    initialTrueCost.internet +
    simulatedTransport
  const monthlySavings = initialTrueCost.total - simulatedTotal

  const recomputeMutation = useMutation({
    mutationFn: async (data: any) => {
      try {
        const res = await client.post('/score/recompute', data)
        return res.data
      } catch {
        return {
          trueCost: {
            ...initialTrueCost,
            rent,
            distanceKm,
            transport: simulatedTransport,
            total: simulatedTotal,
          },
          score: 88,
        }
      }
    },
    onSuccess: (data) => {
      if (onUpdate && data?.trueCost) {
        onUpdate(data.trueCost, data.score || 85)
      }
    },
  })

  // Debounce the recomputation
  useEffect(() => {
    const timer = setTimeout(() => {
      recomputeMutation.mutate({
        listingId,
        rent,
        distanceKm,
        transportMode,
      })
    }, 400)

    return () => clearTimeout(timer)
    // recomputeMutation identity changes every render; deps intentionally track only the inputs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rent, distanceKm, transportMode, listingId])

  return (
    <div className="bg-gradient-to-br from-white to-teal-50/40 dark:from-slate-900 dark:to-teal-950/30 p-6 rounded-3xl border border-teal-200/80 dark:border-slate-800 shadow-md">
      <div className="flex items-center justify-between mb-4 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Calculator className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base">
            What-If Living Cost Widget
          </h3>
        </div>
        <span className="text-[11px] font-bold text-teal-700 dark:text-teal-300 bg-teal-100/60 dark:bg-teal-950/60 px-2.5 py-0.5 rounded-full">
          Live Recalculation
        </span>
      </div>

      <div className="space-y-4 text-xs">
        {/* Rent Adjustment */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Negotiated Monthly Rent
            </span>
            <span className="font-bold text-teal-800 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md">
              {formatCurrency(rent)}/mo
            </span>
          </div>
          <input
            type="range"
            min={Math.round(initialTrueCost.rent * 0.7)}
            max={Math.round(initialTrueCost.rent * 1.3)}
            step="250"
            value={rent}
            onChange={(e) => setRent(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600"
          />
        </div>

        {/* Distance Slider */}
        <div>
          <div className="flex justify-between items-center mb-1">
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Simulated Commute Distance
            </span>
            <span className="font-bold text-slate-800 dark:text-slate-200">
              {distanceKm.toFixed(1)} km
            </span>
          </div>
          <input
            type="range"
            min="0.5"
            max="15"
            step="0.5"
            value={distanceKm}
            onChange={(e) => setDistanceKm(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600"
          />
        </div>

        {/* Transport Mode */}
        <div>
          <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
            Commute Mode
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {TRANSPORT_MODES.slice(0, 4).map((mode) => (
              <button
                key={mode.value}
                type="button"
                onClick={() => setTransportMode(mode.value)}
                className={`py-1.5 px-2 rounded-xl text-center border transition-all cursor-pointer ${
                  transportMode === mode.value
                    ? 'bg-teal-600 text-white border-teal-600 shadow-sm font-semibold'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'
                }`}
              >
                <span className="block text-xs">{mode.icon}</span>
                <span className="text-[10px] block mt-0.5">{mode.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Real-time result summary */}
      <div className="mt-5 p-3.5 bg-white dark:bg-slate-850 rounded-2xl border border-teal-100 dark:border-slate-750 flex items-center justify-between shadow-xs">
        <div>
          <span className="text-[10px] text-slate-400 dark:text-slate-400 font-bold uppercase">
            Simulated True Cost
          </span>
          <p className="text-base font-black text-teal-700 dark:text-teal-300">
            {formatCurrency(simulatedTotal)}/mo
          </p>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 dark:text-slate-400 font-bold uppercase">
            Monthly Variance
          </span>
          <p
            className={`text-xs font-bold ${
              monthlySavings >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {monthlySavings >= 0
              ? `Save +${formatCurrency(monthlySavings)}`
              : `+${formatCurrency(Math.abs(monthlySavings))} more`}
          </p>
        </div>
      </div>
    </div>
  )
}
