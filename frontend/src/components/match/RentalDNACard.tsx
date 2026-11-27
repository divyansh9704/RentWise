import React from 'react'
import { Dna, Sparkles, Activity, Shield, Wallet, MapPin, Coffee } from 'lucide-react'
import { RentalDNAProfile } from '../../utils/aiMatchEngine'

interface Props {
  dna: RentalDNAProfile
  isPersonalizedMode: boolean
}

export const RentalDNACard: React.FC<Props> = ({ dna, isPersonalizedMode }) => {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-white via-slate-50 to-teal-500/5 dark:from-slate-900 dark:via-slate-900/90 dark:to-teal-950/30 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xl">
      {/* Specular Ambient Glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 dark:bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 space-y-6">
        {/* Header Tag */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/60 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400">
              <Dna className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
                  RENTWISE INTELLIGENCE
                </span>
                {isPersonalizedMode && (
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-teal-500 text-white shadow-xs">
                    Custom Tuned
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                Your Personalized Rental DNA: {dna.archetypeTitle}
              </h2>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 shrink-0">
            <Activity className="w-3.5 h-3.5 text-teal-500" />
            <span>Deterministic DNA Profile</span>
          </div>
        </div>

        {/* Narrative Summary */}
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium bg-white/60 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-200/40 dark:border-slate-700/50">
          "{dna.narrativeSummary}"
        </p>

        {/* Sensitivity Pills Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {/* 1. Commute Sensitivity */}
          <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
              <MapPin className="w-3.5 h-3.5 text-teal-500" />
              <span>Commute</span>
            </div>
            <div className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
              {dna.commuteSensitivity}
            </div>
          </div>

          {/* 2. Budget Sensitivity */}
          <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
              <Wallet className="w-3.5 h-3.5 text-emerald-500" />
              <span>Budget Sensitivity</span>
            </div>
            <div className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
              {dna.budgetSensitivity}
            </div>
          </div>

          {/* 3. Safety Priority */}
          <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
              <Shield className="w-3.5 h-3.5 text-blue-500" />
              <span>Safety Priority</span>
            </div>
            <div className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
              {dna.safetyPriority}
            </div>
          </div>

          {/* 4. Amenities Priority */}
          <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Amenities Priority</span>
            </div>
            <div className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
              {dna.amenitiesPriority}
            </div>
          </div>

          {/* 5. Food Priority */}
          <div className="p-3.5 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-semibold">
              <Coffee className="w-3.5 h-3.5 text-amber-500" />
              <span>Food Priority</span>
            </div>
            <div className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-wider">
              {dna.foodPriority}
            </div>
          </div>
        </div>

        {/* What Matters Most to You Visual Hierarchy */}
        <div className="space-y-3 pt-2">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            WHAT MATTERS MOST TO YOU (PRIORITY DISTRIBUTION)
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            {dna.topPriorities.map((p, idx) => (
              <div
                key={p.name}
                className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700/40 flex flex-col justify-between space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                    #{idx + 1} {p.name}
                  </span>
                  <span className="text-[11px] font-semibold text-teal-600 dark:text-teal-400">
                    {p.level}
                  </span>
                </div>

                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full bg-teal-500 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(15, p.score))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
