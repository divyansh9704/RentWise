import React from 'react'
import { TrendingDown, CheckCircle2, ArrowRight, Clock, Scale } from 'lucide-react'
import { SmartTradeOff, ScoredListingMatch } from '../../utils/aiMatchEngine'
import { formatCurrency } from '../../utils/formatters'
import { getListingImage } from '../../utils/imageUtils'
import { Link } from 'react-router-dom'

interface Props {
  tradeOff: SmartTradeOff
  onCompare?: (l1: ScoredListingMatch, l2: ScoredListingMatch) => void
}

export const SmartTradeOffPanel: React.FC<Props> = ({ tradeOff, onCompare }) => {
  if (!tradeOff.hasTradeOff) {
    return null
  }

  const {
    targetListing,
    comparisonListing,
    rentDifference,
    commuteDifference,
    foodDifference,
    netMonthlyAdvantage,
    netAnnualAdvantage,
    recommendationNarrative,
    headline,
  } = tradeOff

  return (
    <div className="rounded-3xl p-6 sm:p-8 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-teal-500/30 dark:border-teal-500/40 shadow-sm dark:shadow-2xl animate-in fade-in transition-colors">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800/80 pb-5 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-teal-500/15 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 border border-teal-500/30 dark:border-teal-500/40 flex items-center justify-center font-black shrink-0">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-teal-600 dark:text-teal-400 block">
              Financial Intelligence
            </span>
            <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
              Smart Trade-Off: {headline}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/80 border border-teal-300 dark:border-teal-500/40 px-3 py-1 rounded-xl">
            Save {formatCurrency(netMonthlyAdvantage)}/mo in Total Living Cost
          </span>
        </div>
      </div>

      {/* Narrative */}
      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed mb-6 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/60">
        {recommendationNarrative}
      </p>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        {/* Option A: Target (Higher True Cost) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cheaper Sticker Rent (Higher True Cost)
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              #{targetListing.rankingTier?.toUpperCase()} MATCH
            </span>
          </div>

          <div className="flex gap-3 items-center">
            <img
              src={getListingImage(targetListing.imageUrl, targetListing.roomType, targetListing.id)}
              alt={targetListing.title}
              className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{targetListing.title}</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{targetListing.neighbourhood} • {targetListing.calculatedDistance.toFixed(1)} km</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-700/50 text-xs">
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 block">Sticker Rent</span>
              <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(targetListing.price)}/mo</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-rose-600 dark:text-rose-400 block font-medium">Monthly True Cost</span>
              <span className="font-bold text-rose-600 dark:text-rose-300">{formatCurrency(targetListing.calculatedTrueCost)}/mo</span>
            </div>
          </div>
        </div>

        {/* Option B: Comparison (Smart Net Advantage) */}
        <div className="p-4 sm:p-5 rounded-2xl bg-teal-50/70 dark:bg-gradient-to-br dark:from-teal-950/60 dark:to-slate-800/90 border border-teal-300 dark:border-teal-500/60 space-y-3 relative ring-1 ring-teal-500/30">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-teal-700 dark:text-teal-400 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-teal-600 dark:text-teal-400" />
              <span>Recommended True Cost Advantage</span>
            </span>
            <span className="text-xs font-bold text-teal-700 dark:text-teal-300">
              {comparisonListing.matchScore}% Match
            </span>
          </div>

          <div className="flex gap-3 items-center">
            <img
              src={getListingImage(comparisonListing.imageUrl, comparisonListing.roomType, comparisonListing.id)}
              alt={comparisonListing.title}
              className="w-16 h-16 rounded-xl object-cover border border-teal-400/40 shrink-0"
            />
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{comparisonListing.title}</h4>
              <p className="text-xs text-teal-700 dark:text-teal-200/70 truncate">{comparisonListing.neighbourhood} • {comparisonListing.calculatedDistance.toFixed(1)} km</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-teal-200 dark:border-teal-500/30 text-xs">
            <div>
              <span className="text-[10px] text-slate-500 dark:text-slate-300 block">Sticker Rent (+{formatCurrency(rentDifference)})</span>
              <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(comparisonListing.price)}/mo</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-teal-700 dark:text-teal-300 font-bold block">Monthly True Cost</span>
              <span className="font-bold text-teal-700 dark:text-teal-200">{formatCurrency(comparisonListing.calculatedTrueCost)}/mo</span>
            </div>
          </div>
        </div>
      </div>

      {/* Financial Advantage Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-center mb-5">
        <div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Sticker Rent Delta</span>
          <span className="text-sm font-bold text-slate-800 dark:text-slate-300 block mt-0.5">+{formatCurrency(rentDifference)}/mo</span>
        </div>
        <div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Commute & Food Savings</span>
          <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400 block mt-0.5">-{formatCurrency(commuteDifference + foodDifference)}/mo</span>
        </div>
        <div>
          <span className="text-[10px] text-teal-600 dark:text-teal-400 uppercase tracking-wider font-bold block">Net Monthly Saved</span>
          <span className="text-sm font-black text-teal-700 dark:text-teal-300 block mt-0.5">{formatCurrency(netMonthlyAdvantage)}/mo</span>
        </div>
        <div>
          <span className="text-[10px] text-teal-600 dark:text-teal-400 uppercase tracking-wider font-bold block">Annual Net Benefit</span>
          <span className="text-sm font-black text-teal-700 dark:text-teal-300 block mt-0.5">{formatCurrency(netAnnualAdvantage)}/yr</span>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <Clock className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span>Calculated via transit metrics, food expenses & utility variance</span>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          {onCompare && (
            <button
              type="button"
              onClick={() => onCompare(targetListing, comparisonListing)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Compare Both</span>
            </button>
          )}

          <Link
            to={`/listings/${comparisonListing.id}`}
            className="px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
          >
            <span>View Recommended Home</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
export default SmartTradeOffPanel
