import React, { useState } from 'react'
import {
  MapPin,
  TrendingUp,
  Shield,
  Building2,
  Users,
  Compass,
} from 'lucide-react'
import { LocalityInsight } from '../../utils/aiMatchEngine'
import { formatCurrency } from '../../utils/formatters'

interface Props {
  insights: LocalityInsight[]
  onSelectLocality?: (localityName: string) => void
}

export const LocalityInsightsSection: React.FC<Props> = ({
  insights,
}) => {
  const [selectedHoods, setSelectedHoods] = useState<string[]>([])

  if (!insights || insights.length === 0) return null

  const toggleCompare = (name: string) => {
    if (selectedHoods.includes(name)) {
      setSelectedHoods(selectedHoods.filter((h) => h !== name))
    } else {
      if (selectedHoods.length >= 3) {
        setSelectedHoods([...selectedHoods.slice(1), name])
      } else {
        setSelectedHoods([...selectedHoods, name])
      }
    }
  }

  const comparedInsights = insights.filter((i) =>
    selectedHoods.includes(i.neighbourhood)
  )

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <Compass className="w-4 h-4" />
            </span>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">
              Locality Intelligence & Area Suitability
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Neighborhoods ranked by suitability to your active budget, commute, and safety priorities
          </p>
        </div>

        {selectedHoods.length > 0 && (
          <button
            type="button"
            onClick={() => setSelectedHoods([])}
            className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline"
          >
            Clear Comparison ({selectedHoods.length}/3)
          </button>
        )}
      </div>

      {/* Locality Rankings Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {insights.slice(0, 4).map((loc, idx) => {
          const isSelected = selectedHoods.includes(loc.neighbourhood)

          return (
            <div
              key={loc.neighbourhood}
              className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col justify-between space-y-3 ${
                isSelected
                  ? 'bg-teal-50/50 dark:bg-teal-950/30 border-teal-500 shadow-md'
                  : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="space-y-2">
                {/* Rank & Suitability */}
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white">
                    #{idx + 1} Area Rank
                  </span>

                  <span className="inline-flex items-center gap-1 text-xs font-black text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/80 px-2 py-0.5 rounded-md border border-teal-500/20">
                    <TrendingUp className="w-3 h-3 text-teal-500" />
                    <span>{loc.suitabilityScore}% Match</span>
                  </span>
                </div>

                {/* Locality Name & Count */}
                <div>
                  <h4 className="text-base font-black text-slate-900 dark:text-white truncate">
                    {loc.neighbourhood}
                  </h4>
                  <div className="text-[11px] font-medium text-slate-400 flex items-center gap-1 mt-0.5">
                    <Building2 className="w-3 h-3 text-slate-400" />
                    <span>{loc.propertyCount} verified properties</span>
                  </div>
                </div>

                {/* Metrics Breakdown */}
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
                  <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">
                      Avg Rent
                    </div>
                    <div className="font-bold text-slate-900 dark:text-white">
                      {formatCurrency(loc.avgRent)}/mo
                    </div>
                  </div>

                  <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800">
                    <div className="text-[10px] text-slate-400 font-semibold uppercase">
                      Avg True Cost
                    </div>
                    <div className="font-bold text-teal-600 dark:text-teal-400">
                      {formatCurrency(loc.avgTrueCost)}/mo
                    </div>
                  </div>
                </div>

                {/* Safety & Distance */}
                <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 pt-1">
                  <span className="flex items-center gap-1">
                    <Shield className="w-3 h-3 text-blue-500" />
                    <span>Safety: {loc.avgSafety}/5.0</span>
                  </span>
                  {loc.avgDistanceKm && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-teal-500" />
                      <span>~{loc.avgDistanceKm} km</span>
                    </span>
                  )}
                </div>

                {/* Best For Tags */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {loc.bestFor.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-200/60 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action */}
              <div className="pt-2 border-t border-slate-200/40 dark:border-slate-700/40 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => toggleCompare(loc.neighbourhood)}
                  className={`text-xs font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? 'text-teal-600 dark:text-teal-400'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {isSelected ? '✓ Selected for Compare' : '+ Compare Area'}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Side-by-Side Area Comparison Matrix (If 2 or more selected) */}
      {comparedInsights.length >= 2 && (
        <div className="p-5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/60 border border-teal-500/30 space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-teal-500" />
              <span>Locality Head-to-Head Comparison</span>
            </h4>
            <span className="text-xs text-slate-400">
              Comparing {comparedInsights.length} areas
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-400 uppercase text-[10px]">
                  <th className="py-2 pr-4">Metric</th>
                  {comparedInsights.map((c) => (
                    <th key={c.neighbourhood} className="py-2 px-4 font-bold text-slate-900 dark:text-white">
                      {c.neighbourhood}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/50 dark:divide-slate-700/50">
                <tr>
                  <td className="py-2.5 pr-4 text-slate-500 font-medium">Personalized Suitability</td>
                  {comparedInsights.map((c) => (
                    <td key={c.neighbourhood} className="py-2.5 px-4 font-black text-teal-600 dark:text-teal-400">
                      {c.suitabilityScore}% Match
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-slate-500 font-medium">Average Rent</td>
                  {comparedInsights.map((c) => (
                    <td key={c.neighbourhood} className="py-2.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {formatCurrency(c.avgRent)}/mo
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-slate-500 font-medium">Average True Cost</td>
                  {comparedInsights.map((c) => (
                    <td key={c.neighbourhood} className="py-2.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {formatCurrency(c.avgTrueCost)}/mo
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-slate-500 font-medium">Verified Safety</td>
                  {comparedInsights.map((c) => (
                    <td key={c.neighbourhood} className="py-2.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {c.avgSafety}/5.0
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-2.5 pr-4 text-slate-500 font-medium">Property Options</td>
                  {comparedInsights.map((c) => (
                    <td key={c.neighbourhood} className="py-2.5 px-4 font-bold text-slate-800 dark:text-slate-200">
                      {c.propertyCount} listings
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
