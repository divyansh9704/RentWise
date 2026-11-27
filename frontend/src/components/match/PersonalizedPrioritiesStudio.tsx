import React from 'react'
import {
  Sliders,
  Sparkles,
  RotateCcw,
  ShieldCheck,
  MapPin,
  Wallet,
  Utensils,
  Wifi,
  BedDouble,
  Compass,
} from 'lucide-react'
import {
  UserPriorityWeights,
  DEFAULT_PRIORITY_WEIGHTS,
  normalizeWeights,
  getImportanceLabel,
} from '../../utils/aiMatchEngine'
import { useObservedPreferencesStore } from '../../store/observedPreferencesStore'

interface Props {
  isPersonalizedMode: boolean
  onTogglePersonalizedMode: (enabled: boolean) => void
  weights: UserPriorityWeights
  onChangeWeights: (weights: UserPriorityWeights) => void
  onResetWeights: () => void
}

export const PersonalizedPrioritiesStudio: React.FC<Props> = ({
  isPersonalizedMode,
  onTogglePersonalizedMode,
  weights,
  onChangeWeights,
  onResetWeights,
}) => {
  const norm = normalizeWeights(weights)
  const { getObservedInsights } = useObservedPreferencesStore()
  const observed = getObservedInsights()

  const handleSliderChange = (key: keyof UserPriorityWeights, val: number) => {
    onChangeWeights({
      ...weights,
      [key]: val,
    })
    if (!isPersonalizedMode) {
      onTogglePersonalizedMode(true)
    }
  }

  const applyPreset = (presetWeights: Partial<UserPriorityWeights>) => {
    onChangeWeights({
      ...DEFAULT_PRIORITY_WEIGHTS,
      ...presetWeights,
    })
    onTogglePersonalizedMode(true)
  }

  const applyObserved = () => {
    if (observed.suggestedWeights) {
      onChangeWeights({
        ...weights,
        ...observed.suggestedWeights,
      })
      onTogglePersonalizedMode(true)
    }
  }

  const sliders = [
    {
      key: 'distance' as const,
      label: 'Commute & Proximity',
      sublabel: 'Short transit time & minimal distance to destination',
      icon: MapPin,
      color: 'text-teal-600 dark:text-teal-400',
      accent: 'accent-teal-600',
      barColor: 'bg-teal-500',
    },
    {
      key: 'budget' as const,
      label: 'Budget & True Cost',
      sublabel: 'Total living expenses (Rent + Meals + Commute + Bills)',
      icon: Wallet,
      color: 'text-emerald-600 dark:text-emerald-400',
      accent: 'accent-emerald-600',
      barColor: 'bg-emerald-500',
    },
    {
      key: 'safety' as const,
      label: 'Locality Safety & Security',
      sublabel: 'Verified locality ratings, CCTV, street lighting & reviews',
      icon: ShieldCheck,
      color: 'text-blue-600 dark:text-blue-400',
      accent: 'accent-blue-600',
      barColor: 'bg-blue-500',
    },
    {
      key: 'amenities' as const,
      label: 'Key Amenities (AC / Wi-Fi / Laundry)',
      sublabel: 'Air conditioning, high-speed internet, power backup',
      icon: Wifi,
      color: 'text-indigo-600 dark:text-indigo-400',
      accent: 'accent-indigo-600',
      barColor: 'bg-indigo-500',
    },
    {
      key: 'food' as const,
      label: 'Meals & Food Service',
      sublabel: 'Included breakfast, lunch, dinner & clean mess facility',
      icon: Utensils,
      color: 'text-amber-600 dark:text-amber-400',
      accent: 'accent-amber-600',
      barColor: 'bg-amber-500',
    },
    {
      key: 'room' as const,
      label: 'Room Configuration',
      sublabel: 'Adherence to Single, Double, or Flat room preference',
      icon: BedDouble,
      color: 'text-purple-600 dark:text-purple-400',
      accent: 'accent-purple-600',
      barColor: 'bg-purple-500',
    },
    {
      key: 'lifestyle' as const,
      label: 'Transit Lifestyle',
      sublabel: 'Walkability or rapid metro alignment',
      icon: Compass,
      color: 'text-sky-600 dark:text-sky-400',
      accent: 'accent-sky-600',
      barColor: 'bg-sky-500',
    },
  ]

  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xl transition-all duration-300">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <Sliders className="w-4 h-4" />
            </span>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Personalize Rental Priorities
            </h3>
            {isPersonalizedMode ? (
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-600 dark:text-teal-300 border border-teal-500/30">
                Personalized Mode Active
              </span>
            ) : (
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                Standard Defaults
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Adjust how much each factor influences your property match score. Weights automatically normalize to sum to 100%.
          </p>
        </div>

        {/* Toggle & Reset */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onTogglePersonalizedMode(!isPersonalizedMode)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
              isPersonalizedMode
                ? 'bg-teal-600 text-white border-teal-600 shadow-md shadow-teal-600/20'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {isPersonalizedMode ? 'Custom Weights ON' : 'Enable Custom Weights'}
          </button>

          <button
            type="button"
            onClick={onResetWeights}
            title="Reset to default 7-factor weights"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Observed Preferences Smart Suggestion (If Available) */}
      {observed.suggestedWeights && (
        <div className="mb-6 p-3.5 rounded-2xl bg-gradient-to-r from-teal-500/10 via-indigo-500/10 to-teal-500/5 border border-teal-500/20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
            <div className="text-xs text-slate-700 dark:text-slate-300">
              <span className="font-bold text-slate-900 dark:text-white">Observed Decision Signals:</span>{' '}
              {observed.summary[0] || 'Based on properties you viewed and shortlisted.'}
            </div>
          </div>
          <button
            type="button"
            onClick={applyObserved}
            className="px-2.5 py-1 text-[11px] font-bold bg-teal-600 hover:bg-teal-700 text-white rounded-lg transition-colors shrink-0 shadow-xs cursor-pointer"
          >
            Apply Signals
          </button>
        </div>
      )}

      {/* Quick Archetype Presets */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0">
          Quick Presets:
        </span>
        <button
          type="button"
          onClick={() =>
            applyPreset({
              distance: 95,
              budget: 70,
              amenities: 60,
              food: 50,
              room: 50,
              safety: 65,
              lifestyle: 40,
            })
          }
          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-teal-950/40 text-slate-700 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 border border-slate-200 dark:border-slate-700 transition-colors shrink-0 cursor-pointer"
        >
          🚶 No-Commute / Walking
        </button>

        <button
          type="button"
          onClick={() =>
            applyPreset({
              budget: 95,
              distance: 60,
              food: 80,
              amenities: 50,
              room: 45,
              safety: 55,
              lifestyle: 30,
            })
          }
          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-slate-700 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 border border-slate-200 dark:border-slate-700 transition-colors shrink-0 cursor-pointer"
        >
          💰 Student Frugal
        </button>

        <button
          type="button"
          onClick={() =>
            applyPreset({
              amenities: 90,
              room: 85,
              safety: 80,
              budget: 50,
              distance: 65,
              food: 50,
              lifestyle: 45,
            })
          }
          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-200 dark:border-slate-700 transition-colors shrink-0 cursor-pointer"
        >
          ✨ Comfort & AC Single
        </button>

        <button
          type="button"
          onClick={() =>
            applyPreset({
              safety: 95,
              distance: 80,
              amenities: 70,
              budget: 65,
              food: 75,
              room: 60,
              lifestyle: 40,
            })
          }
          className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 border border-slate-200 dark:border-slate-700 transition-colors shrink-0 cursor-pointer"
        >
          🛡️ Maximum Safety & Meals
        </button>
      </div>

      {/* Priority Sliders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {sliders.map((item) => {
          const Icon = item.icon
          const val = weights[item.key]
          const weightPct = Math.round(norm[item.key] * 100)
          const importance = getImportanceLabel(val)

          return (
            <div
              key={item.key}
              className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/80 hover:border-teal-500/30 transition-all space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 ${item.color}`} />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {item.label}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {importance}
                  </span>
                  <span className="px-2 py-0.5 rounded-md text-xs font-black bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white shadow-xs">
                    {weightPct}%
                  </span>
                </div>
              </div>

              <input
                type="range"
                min="10"
                max="100"
                step="5"
                value={val}
                onChange={(e) => handleSliderChange(item.key, Number(e.target.value))}
                className={`w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer ${item.accent}`}
              />

              <div className="flex justify-between items-center text-[10px] text-slate-400">
                <span>Low Priority</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 truncate max-w-[200px]">
                  {item.sublabel}
                </span>
                <span>Critical</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
