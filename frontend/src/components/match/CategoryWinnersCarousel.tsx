import React from 'react'
import { Link } from 'react-router-dom'
import { Trophy, Wallet, MapPin, Shield, Gem, Utensils, ArrowUpRight } from 'lucide-react'
import { CategoryWinners } from '../../utils/aiMatchEngine'
import { formatCurrency } from '../../utils/formatters'
import { getListingImage } from '../../utils/imageUtils'

interface Props {
  winners: CategoryWinners
  onSelectListing?: (id: number) => void
}

export const CategoryWinnersCarousel: React.FC<Props> = ({ winners }) => {
  const cards = [
    {
      title: 'BEST OVERALL',
      subtitle: `${winners.bestOverall?.listing.matchScore || 90}% Match Score`,
      explanation: winners.bestOverall?.explanation || 'Top composite score across your active preferences.',
      listing: winners.bestOverall?.listing,
      icon: Trophy,
      badgeColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    },
    {
      title: 'BEST BUDGET',
      subtitle: `${formatCurrency(winners.bestBudget?.listing.calculatedTrueCost || 0)}/mo True Cost`,
      explanation: winners.bestBudget?.explanation || 'Lowest estimated True Cost among your eligible options.',
      listing: winners.bestBudget?.listing,
      icon: Wallet,
      badgeColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    },
    {
      title: 'BEST COMMUTE',
      subtitle: `${winners.bestCommute?.listing.calculatedDistance.toFixed(1) || 0} km to Destination`,
      explanation: winners.bestCommute?.explanation || 'Closest suitable property to your selected destination.',
      listing: winners.bestCommute?.listing,
      icon: MapPin,
      badgeColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
    },
    {
      title: 'BEST SAFETY',
      subtitle: `${(winners.bestSafety?.listing.safetyScore || 4.8).toFixed(1)}/5.0 Verified Safety`,
      explanation: winners.bestSafety?.explanation || 'Highest available safety score among eligible properties.',
      listing: winners.bestSafety?.listing,
      icon: Shield,
      badgeColor: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    },
    {
      title: 'BEST VALUE',
      subtitle: 'Highest Quality/Cost Ratio',
      explanation: winners.bestValue?.explanation || 'Strong balance between quality, cost and preferences.',
      listing: winners.bestValue?.listing,
      icon: Gem,
      badgeColor: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    },
    {
      title: 'BEST ALL-INCLUSIVE',
      subtitle: 'Meals & Internet Bundled',
      explanation: winners.bestAllInclusive?.explanation || 'Zero variable food or internet bills with bundled meals & broadband.',
      listing: winners.bestAllInclusive?.listing,
      icon: Utensils,
      badgeColor: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    },
  ].filter((c) => c.listing != null)

  if (cards.length === 0) return null

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>Personalized Category Winners</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Calculated across verified properties based on specific optimization targets
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {cards.map((card) => {
          const Icon = card.icon
          const l = card.listing!
          const img = getListingImage(l.imageUrl, l.roomType, l.id)

          return (
            <Link
              key={card.title}
              to={`/listings/${l.id}`}
              className="group relative flex flex-col justify-between rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-teal-500/50 dark:hover:border-teal-500/40 p-3 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden"
            >
              <div className="space-y-2">
                {/* Winner Header Badge */}
                <div className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-black uppercase tracking-wider ${card.badgeColor}`}>
                  <Icon className="w-3 h-3 shrink-0" />
                  <span className="truncate">{card.title}</span>
                </div>

                {/* Property Image & Locality */}
                <div className="relative aspect-[16/10] rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800">
                  <img
                    src={img}
                    alt={l.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute bottom-1.5 left-1.5 text-[10px] font-bold text-white truncate max-w-[90%]">
                    {l.neighbourhood || 'City Area'}
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-1 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                    {l.title}
                  </h4>
                  <p className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    {card.subtitle}
                  </p>
                  <p className="text-[10px] text-slate-400 line-clamp-2 leading-tight">
                    {card.explanation}
                  </p>
                </div>
              </div>

              {/* Price Row */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between mt-2">
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  {formatCurrency(l.price)}
                  <span className="text-[10px] font-normal text-slate-400">/mo</span>
                </span>
                <span className="text-[10px] font-bold text-teal-600 dark:text-teal-400 flex items-center gap-0.5">
                  View <ArrowUpRight className="w-3 h-3" />
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
