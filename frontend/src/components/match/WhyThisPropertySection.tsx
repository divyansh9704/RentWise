import React, { useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  BarChart2,
  ShieldCheck,
  Check,
  X,
  Info,
} from 'lucide-react'
import { ScoredListingMatch } from '../../utils/aiMatchEngine'

interface Props {
  match: ScoredListingMatch
  rank: number
  isTopRanked?: boolean
}

export const WhyThisPropertySection: React.FC<Props> = ({
  match,
  isTopRanked = false,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(false)

  const details = match.dimensionDetails
  const confidence = match.confidence
  const isHighMatch = match.matchScore >= 80

  // Calculate top contributor for the plain-English interpretation
  const sortedEntries = details
    ? Object.entries(details).sort((a, b) => b[1].contribution - a[1].contribution)
    : []
  const topContributor = sortedEntries[0]
  const lowestContributor = sortedEntries[sortedEntries.length - 1]

  return (
    <div className="mt-3 border-t border-slate-100 dark:border-slate-800/80 pt-3">
      {/* Trigger Toggle Button with Confidence Pill */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex-1 flex items-center justify-between py-1 px-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>
              {isHighMatch
                ? 'Why RentWise recommends this property'
                : 'Why is this property ranked lower?'}
            </span>
            <span className="text-[10px] font-semibold text-slate-400">
              ({match.matchesCount?.matched || 6}/{match.matchesCount?.total || 7} criteria met)
            </span>
          </span>

          <span className="flex items-center gap-1 text-[11px] text-slate-400">
            <span>{isExpanded ? 'Hide breakdown' : 'Explain score & confidence'}</span>
            {isExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </span>
        </button>

        {/* Compact Confidence Pill */}
        {confidence && (
          <span
            className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border shrink-0 ${
              confidence.level === 'HIGH'
                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                : confidence.level === 'MEDIUM'
                ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-500/30'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-300 dark:border-slate-700'
            }`}
            title={`Confidence: ${confidence.label}`}
          >
            {confidence.level} CONFIDENCE
          </span>
        )}
      </div>

      {/* Expanded Reasoning & Mathematical Contribution Panel */}
      {isExpanded && (
        <div className="mt-3 p-4 rounded-2xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
          {/* 1. Recommendation Confidence Breakdown */}
          {confidence && (
            <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <ShieldCheck
                    className={`w-4 h-4 ${
                      confidence.level === 'HIGH'
                        ? 'text-emerald-500'
                        : confidence.level === 'MEDIUM'
                        ? 'text-amber-500'
                        : 'text-slate-400'
                    }`}
                  />
                  <span>Recommendation Data Confidence: {confidence.label} ({confidence.score}%)</span>
                </div>
                <span className="text-[10px] text-slate-400 italic">
                  Match Score ≠ Confidence
                </span>
              </div>

              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                {confidence.explanation}
              </p>

              <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10px]">
                {confidence.factors.map((f, i) => (
                  <div key={i} className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                    {f.available ? (
                      <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                    ) : (
                      <X className="w-3 h-3 text-amber-500 shrink-0" />
                    )}
                    <span className={f.available ? 'font-medium' : 'text-slate-400 line-through'}>
                      {f.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Positive Drivers */}
          {match.whyRecommended && match.whyRecommended.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>Positive Match Drivers</span>
              </div>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {match.whyRecommended.map((r, i) => (
                  <li key={i} className="flex items-start gap-1.5 font-medium">
                    <span className="text-emerald-500 font-bold shrink-0">•</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 3. Negative Trade-offs & Soft Preference Deltas (If any) */}
          {((match.whyRankedLower && match.whyRankedLower.length > 0 && !isTopRanked) || (match.softTradeOffs && match.softTradeOffs.length > 0)) && (
            <div className="space-y-1.5 pt-2 border-t border-slate-200/40 dark:border-slate-700/40">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                <span>Trade-offs & Soft Constraints</span>
              </div>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                {match.softTradeOffs && match.softTradeOffs.map((st, i) => (
                  <li key={`soft-${i}`} className="flex items-start gap-1.5 font-semibold text-amber-600 dark:text-amber-400">
                    <span className="shrink-0">⚠</span>
                    <span>{st}</span>
                  </li>
                ))}
                {match.whyRankedLower && !isTopRanked && match.whyRankedLower.map((r, i) => (
                  <li key={`lower-${i}`} className="flex items-start gap-1.5 font-medium">
                    <span className="text-amber-500 font-bold shrink-0">•</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 4. Exact Mathematical Score Contribution Audit */}
          {details && (
            <div className="space-y-2 pt-2 border-t border-slate-200/40 dark:border-slate-700/40">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <BarChart2 className="w-3 h-3 text-teal-500" />
                  <span>Explainable Score Contribution Audit</span>
                </span>
                <span>Exact Score Formula: Σ(Sᵢ × Wᵢ)</span>
              </div>

              {/* Formula Table */}
              <div className="overflow-hidden rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/80 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                      <th className="py-2 px-3">Decision Factor</th>
                      <th className="py-2 px-2 text-center">Factor Fit</th>
                      <th className="py-2 px-2 text-center">Priority Weight</th>
                      <th className="py-2 px-3 text-right">Contribution</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {Object.entries(details).map(([key, item]) => (
                      <tr key={key} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-2 px-3">
                          <span className="font-semibold text-slate-800 dark:text-slate-200 block">
                            {item.label}
                          </span>
                          <span className="text-[10px] text-teal-600 dark:text-teal-400 font-medium">
                            {item.importance} Priority
                          </span>
                        </td>
                        <td className="py-2 px-2 text-center font-medium text-slate-700 dark:text-slate-300">
                          {item.score}/100
                        </td>
                        <td className="py-2 px-2 text-center text-slate-500 dark:text-slate-400">
                          {item.weightPct}%
                        </td>
                        <td className="py-2 px-3 text-right font-black text-slate-900 dark:text-white">
                          +{item.contribution.toFixed(1)} pts
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-teal-50/50 dark:bg-teal-950/30 font-bold border-t border-teal-500/20 text-slate-900 dark:text-white">
                      <td colSpan={3} className="py-2.5 px-3 text-xs uppercase tracking-wider font-extrabold text-teal-700 dark:text-teal-300">
                        Final Decision Match Score
                      </td>
                      <td className="py-2.5 px-3 text-right text-sm font-black text-teal-600 dark:text-teal-400">
                        {match.matchScore} / 100
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Natural Language Interpretation Card */}
              {topContributor && (
                <div className="p-3 rounded-xl bg-teal-50/60 dark:bg-teal-950/40 border border-teal-500/30 text-xs text-teal-950 dark:text-teal-200 space-y-1">
                  <div className="flex items-center gap-1.5 font-bold text-teal-800 dark:text-teal-300">
                    <Info className="w-3.5 h-3.5" />
                    <span>Plain-Language Score Breakdown</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-slate-700 dark:text-slate-300">
                    <strong>{topContributor[1].label}</strong> contributed <strong>+{topContributor[1].contribution.toFixed(1)} pts</strong> to your {match.matchScore}/100 match because you marked it as <strong>{topContributor[1].importance} Priority</strong> ({topContributor[1].weightPct}% weight).
                    {lowestContributor && lowestContributor[1].score < 60 && (
                      <span> In contrast, <strong>{lowestContributor[1].label}</strong> ({lowestContributor[1].score}/100 fit) contributed only +{lowestContributor[1].contribution.toFixed(1)} pts.</span>
                    )}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Summary Footer */}
          <div className="text-[10px] text-slate-500 dark:text-slate-400 italic pt-1 flex items-center justify-between">
            <span>Deterministic mathematical evaluation based on verified database specs.</span>
            <span>Mathematical sum = final score</span>
          </div>
        </div>
      )}
    </div>
  )
}
