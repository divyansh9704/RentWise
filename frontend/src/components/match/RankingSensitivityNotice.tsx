import React from 'react'
import { ArrowUpRight, ArrowDownRight, Sliders, X } from 'lucide-react'
import { RankingMovement } from '../../utils/aiMatchEngine'

interface Props {
  movements: RankingMovement[]
  onDismiss?: () => void
}

export const RankingSensitivityNotice: React.FC<Props> = ({ movements, onDismiss }) => {
  // Only display movements that actually shifted rank
  const activeMovements = movements.filter((m) => m.direction !== 'same')

  if (activeMovements.length === 0) {
    return null
  }

  const topMovements = activeMovements.slice(0, 3)

  return (
    <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-teal-500/30 dark:border-teal-500/40 text-slate-800 dark:text-white shadow-sm dark:shadow-xl animate-in fade-in slide-in-from-top-3 duration-300 transition-colors">
      <div className="flex items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-teal-500/15 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center">
            <Sliders className="w-3.5 h-3.5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <span>Dynamic Ranking Shift Explanations</span>
              <span className="text-[10px] font-black px-2 py-0.2 rounded-full bg-teal-500/20 text-teal-700 dark:text-teal-300">
                {activeMovements.length} {activeMovements.length === 1 ? 'change' : 'changes'}
              </span>
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Here is how tweaking your priority weights impacted property positioning:
            </p>
          </div>
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {topMovements.map((m) => {
          const isUp = m.direction === 'up'
          return (
            <div
              key={m.listingId}
              className={`p-3 rounded-2xl border flex flex-col justify-between ${
                isUp
                  ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-bold text-xs truncate text-slate-900 dark:text-white">
                    {m.title}
                  </span>
                  <div className="flex items-center gap-0.5 text-xs font-extrabold shrink-0">
                    {isUp ? (
                      <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    )}
                    <span>
                      #{m.oldRank} → #{m.newRank}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] opacity-90 leading-relaxed font-medium">{m.reason}</p>
              </div>

              <div className="mt-2.5 pt-2 border-t border-current/10 flex items-center justify-between text-[10px] font-semibold opacity-75">
                <span>Rank delta: {m.rankChange > 0 ? `+${m.rankChange}` : m.rankChange}</span>
                <span className="capitalize">{m.direction === 'up' ? 'Climbed' : 'Fell'} {Math.abs(m.rankChange)} spots</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
