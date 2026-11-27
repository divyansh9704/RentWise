import React from 'react'
import { AlertTriangle, ArrowRight, Sparkles } from 'lucide-react'
import { PreferenceConflictAnalysis, ConflictRelaxationOption } from '../../utils/aiMatchEngine'

interface Props {
  analysis: PreferenceConflictAnalysis
  onApplyRelaxation: (option: ConflictRelaxationOption) => void
}

export const PreferenceConflictAlert: React.FC<Props> = ({
  analysis,
  onApplyRelaxation,
}) => {
  if (!analysis.hasConflict) {
    return null
  }

  const isZero = analysis.matchedCount === 0

  return (
    <div className="rounded-2xl p-4 sm:p-5 bg-amber-50/90 dark:bg-slate-900/95 border border-amber-300 dark:border-amber-500/40 text-slate-800 dark:text-slate-200 shadow-xs dark:shadow-md animate-in fade-in duration-200 transition-colors">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 dark:border-amber-500/40 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <span>{isZero ? 'No Exact Matches' : 'Limited Exact Matches'}</span>
              </h4>
              <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                Strict Filters
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              {analysis.matchedCount} {analysis.matchedCount === 1 ? 'property satisfies' : 'properties satisfy'} all strict requirements.
            </p>
          </div>
        </div>

        <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden md:block italic">
          Click &ldquo;Apply&rdquo; on any relaxation below to expand eligible inventory
        </span>
      </div>

      {/* Suggested 1-Click Relaxations */}
      {analysis.relaxations.length > 0 && (
        <div className="mt-3.5 pt-3 border-t border-amber-200 dark:border-slate-800 space-y-2">
          <div className="text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-teal-600 dark:text-teal-400" />
            <span>Recommended 1-Click Relaxations:</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {analysis.relaxations.map((opt, idx) => {
              const netGain = opt.potentialMatches - opt.currentMatches
              return (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-white dark:bg-slate-800/80 border border-amber-200 dark:border-slate-700/80 hover:border-teal-400 transition-colors flex items-center justify-between gap-2 text-xs shadow-xs"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 dark:text-white truncate text-[11px]">
                      {opt.label}
                    </div>
                    <div className="text-[10px] text-teal-600 dark:text-teal-400 font-bold">
                      +{netGain} {netGain === 1 ? 'property' : 'properties'}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onApplyRelaxation(opt)}
                    className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-bold text-[10px] transition-all shrink-0 cursor-pointer flex items-center gap-1 shadow-xs active:scale-95"
                  >
                    <span>Apply</span>
                    <ArrowRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
