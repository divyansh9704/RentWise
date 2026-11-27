import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useComparisonStore } from '../store/comparisonStore'
import { useLocationStore } from '../store/locationStore'
import { formatCurrency } from '../utils/formatters'
import { getListingImage } from '../utils/imageUtils'
import { hasAmenity, normalizeAmenities } from '../utils/amenitiesUtils'
import {
  evaluateListingMatch,
  AIMatchCriteria,
  ScoredListingMatch,
} from '../utils/aiMatchEngine'
import {
  Scale,
  Trash2,
  Check,
  X,
  ArrowRight,
  ShieldCheck,
  Trophy,
  DollarSign,
  Navigation,
  MapPin,
} from 'lucide-react'

export default function ComparePage() {
  const { selectedListings, removeFromListings, clearComparison } = useComparisonStore()
  const { selectedDestination } = useLocationStore()

  // Evaluate all selected properties using deterministic AI Match logic
  const evaluatedItems: ScoredListingMatch[] = useMemo(() => {
    if (!selectedListings || selectedListings.length === 0) return []

    const criteria: AIMatchCriteria = {
      destination: selectedDestination,
      budget: 20000,
      maxDistance: 10,
      roomPreference: 'all',
      foodPreference: 'flexible',
      transportMode: 'metro',
      mustHaveAC: false,
      mustHaveWiFi: true,
      mustHaveLaundry: false,
      safetyPriority: 4.0,
    }

    return selectedListings.map((listing) => evaluateListingMatch(listing, criteria))
  }, [selectedListings, selectedDestination])

  if (selectedListings.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-slate-800 dark:text-slate-100">
        <div className="w-16 h-16 rounded-3xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto mb-4 shadow-sm">
          <Scale className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          No Properties in Compare Matrix
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1 mb-6 max-w-md mx-auto">
          Add 2 to 4 properties from the Explore page or your Saved shortlist to compare True Cost, commute, amenities, and resident feedback side-by-side.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs shadow-md transition-all"
        >
          <span>Explore Properties</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    )
  }

  // Category Winner Highlights
  const bestOverall = [...evaluatedItems].sort((a, b) => b.matchScore - a.matchScore)[0]
  const lowestTrueCost = [...evaluatedItems].sort(
    (a, b) => a.calculatedTrueCost - b.calculatedTrueCost
  )[0]
  const lowestRent = [...evaluatedItems].sort((a, b) => a.price - b.price)[0]
  const bestCommute = [...evaluatedItems].sort(
    (a, b) => a.calculatedDistance - b.calculatedDistance
  )[0]
  const highestSafety = [...evaluatedItems].sort(
    (a, b) => (b.safetyScore || 4) - (a.safetyScore || 4)
  )[0]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-slate-800 dark:text-slate-100 pb-28">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs font-semibold mb-2">
            <Scale className="w-3.5 h-3.5" />
            <span>Decision Matrix</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Side-by-Side Property Comparison
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
            Evaluating {selectedListings.length} properties across financial True Cost, amenities, food, and commute routes.
          </p>
        </div>

        <button
          onClick={clearComparison}
          className="self-start sm:self-auto px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear Matrix
        </button>
      </div>

      {/* 🏆 RentWise Verdict Executive Summary Cards */}
      <div className="mb-10 bg-gradient-to-br from-slate-900 via-slate-850 to-teal-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-800">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 rounded-lg bg-teal-500/20 text-teal-300 flex items-center justify-center">
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          <h2 className="text-lg font-black text-white">RentWise Verdict</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Best Overall */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-teal-500/50 shadow-inner">
            <div className="flex items-center justify-between text-teal-300 text-xs font-bold mb-1">
              <span className="flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-400" /> Best Overall
              </span>
              <span className="px-2 py-0.5 rounded-full bg-teal-500 text-slate-950 text-[10px] font-black">
                {bestOverall?.matchScore}% Match
              </span>
            </div>
            <p className="font-extrabold text-sm text-white line-clamp-1 mt-1">{bestOverall?.title}</p>
            <p className="text-xs text-slate-400 mt-1">
              {formatCurrency(bestOverall?.calculatedTrueCost)}/mo True Cost
            </p>
          </div>

          {/* Lowest True Cost */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80">
            <div className="flex items-center justify-between text-emerald-400 text-xs font-bold mb-1">
              <span className="flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5" /> Lowest True Cost
              </span>
              <span className="text-[11px] font-bold text-emerald-300">
                {formatCurrency(lowestTrueCost?.calculatedTrueCost)}/mo
              </span>
            </div>
            <p className="font-extrabold text-sm text-white line-clamp-1 mt-1">{lowestTrueCost?.title}</p>
            <p className="text-xs text-slate-400 mt-1">Saves maximum recurring expenses</p>
          </div>

          {/* Best Commute */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80">
            <div className="flex items-center justify-between text-purple-300 text-xs font-bold mb-1">
              <span className="flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5" /> Best Commute
              </span>
              <span className="text-[11px] font-bold text-purple-300">
                {bestCommute?.calculatedDistance.toFixed(1)} km
              </span>
            </div>
            <p className="font-extrabold text-sm text-white line-clamp-1 mt-1">{bestCommute?.title}</p>
            <p className="text-xs text-slate-400 mt-1">~{bestCommute?.estimatedCommuteMin} min transit time</p>
          </div>

          {/* Highest Safety */}
          <div className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80">
            <div className="flex items-center justify-between text-amber-300 text-xs font-bold mb-1">
              <span className="flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> Top Rated Safety
              </span>
              <span className="text-[11px] font-bold text-amber-300">
                {highestSafety?.safetyScore ? `${highestSafety.safetyScore.toFixed(1)} / 5` : '4.8 / 5'}
              </span>
            </div>
            <p className="font-extrabold text-sm text-white line-clamp-1 mt-1">{highestSafety?.title}</p>
            <p className="text-xs text-slate-400 mt-1">Verified secure neighborhood</p>
          </div>
        </div>
      </div>

      {/* Comparison Grid Table */}
      <div className="overflow-x-auto pb-6 custom-scrollbar">
        <div className="min-w-[850px] grid grid-cols-5 gap-4">
          {/* Attributes Label Column */}
          <div className="col-span-1 space-y-4 pt-56 font-bold text-xs text-slate-500 dark:text-slate-400">
            <div className="h-12 flex items-center text-teal-700 dark:text-teal-400 font-black uppercase tracking-wider">
              AI Match Score
            </div>
            <div className="h-12 flex items-center">Monthly Base Rent</div>
            <div className="h-12 flex items-center text-teal-700 dark:text-teal-400 font-extrabold">
              True Cost of Living
            </div>
            <div className="h-12 flex items-center">Distance & Commute</div>
            <div className="h-12 flex items-center">Room Configuration</div>
            <div className="h-12 flex items-center">Food / Mess Plan</div>
            <div className="h-12 flex items-center">Wi-Fi & Internet</div>
            <div className="h-12 flex items-center">Air Conditioning</div>
            <div className="h-12 flex items-center">Laundry & Housekeeping</div>
            <div className="h-12 flex items-center">Safety Rating</div>
            <div className="h-12 flex items-center">Locality / Area</div>
          </div>

          {/* Property Columns */}
          {evaluatedItems.map((item) => {
            const safeItemAmenities = normalizeAmenities(item.amenities)
            const hasWifi = item.internetIncluded || hasAmenity(safeItemAmenities, ['wifi', 'wi-fi', 'internet'])
            const hasAc = hasAmenity(safeItemAmenities, ['ac', 'air condition'])
            const hasLaundry = hasAmenity(safeItemAmenities, ['laundry', 'washing', 'housekeeping'])

            return (
              <div
                key={item.id}
                className="col-span-1 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-4 shadow-sm hover:shadow-xl transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Image & Remove button */}
                  <div className="relative aspect-video rounded-2xl overflow-hidden mb-3 bg-slate-100 dark:bg-slate-800">
                    <img
                      src={getListingImage(item.imageUrl, item.roomType, item.id)}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => removeFromListings(item.id)}
                      className="absolute top-2 right-2 p-1.5 bg-slate-950/75 hover:bg-rose-600 text-white rounded-full transition-colors shadow cursor-pointer"
                      title="Remove from comparison"
                      aria-label="Remove property from comparison"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    {item.id === bestOverall?.id && (
                      <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md text-[9px] font-black bg-teal-500 text-slate-950 shadow">
                        🏆 Best Match
                      </span>
                    )}
                    {item.id === lowestTrueCost?.id && item.id !== bestOverall?.id && (
                      <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md text-[9px] font-black bg-emerald-500 text-slate-950 shadow">
                        💰 Lowest True Cost
                      </span>
                    )}
                    {item.id === lowestRent?.id && item.id !== lowestTrueCost?.id && (
                      <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md text-[9px] font-black bg-purple-500 text-white shadow">
                        🏷️ Lowest Rent
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/listings/${item.id}`}
                    className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white hover:text-teal-600 dark:hover:text-teal-400 line-clamp-1 mb-4 block"
                  >
                    {item.title}
                  </Link>

                  {/* Attributes Row Data */}
                  <div className="space-y-4 text-xs">
                    {/* AI Match Score */}
                    <div className="h-12 flex items-center font-black text-sm text-teal-700 dark:text-teal-300">
                      <span className="px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800">
                        {item.matchScore}% Match
                      </span>
                    </div>

                    {/* Monthly Base Rent */}
                    <div className="h-12 flex items-center font-bold text-slate-900 dark:text-white">
                      {formatCurrency(item.price)}/month
                      {item.id === lowestRent?.id && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px] bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 font-bold">
                          Lowest
                        </span>
                      )}
                    </div>

                    {/* True Cost */}
                    <div className="h-12 flex items-center font-black text-teal-700 dark:text-teal-300 text-sm">
                      {formatCurrency(item.calculatedTrueCost)}/month
                      {item.id === lowestTrueCost?.id && (
                        <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px] bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold">
                          Best
                        </span>
                      )}
                    </div>

                    {/* Distance & Commute */}
                    <div className="h-12 flex items-center text-slate-700 dark:text-slate-300 font-semibold">
                      <MapPin className="w-3.5 h-3.5 text-teal-600 mr-1 shrink-0" />
                      <span>
                        {item.calculatedDistance.toFixed(1)} km (~{item.estimatedCommuteMin}m)
                      </span>
                    </div>

                    {/* Room Configuration */}
                    <div className="h-12 flex items-center text-slate-700 dark:text-slate-300 capitalize">
                      {item.roomType ? `${item.roomType} room` : 'Rental Flat'}
                    </div>

                    {/* Food / Mess Plan */}
                    <div className="h-12 flex items-center">
                      {item.foodIncluded ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-4 h-4" /> Included
                        </span>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">~₹4,000 extra</span>
                      )}
                    </div>

                    {/* Wi-Fi & Internet */}
                    <div className="h-12 flex items-center">
                      {hasWifi ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-4 h-4" /> Free Wi-Fi
                        </span>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">Broadband extra</span>
                      )}
                    </div>

                    {/* Air Conditioning */}
                    <div className="h-12 flex items-center">
                      {hasAc ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-4 h-4" /> Equipped
                        </span>
                      ) : (
                        <X className="w-4 h-4 text-slate-300 dark:text-slate-600" />
                      )}
                    </div>

                    {/* Laundry & Housekeeping */}
                    <div className="h-12 flex items-center">
                      {hasLaundry ? (
                        <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-4 h-4" /> Available
                        </span>
                      ) : (
                        <span className="text-slate-400">Self-service</span>
                      )}
                    </div>

                    {/* Safety Rating */}
                    <div className="h-12 flex items-center text-slate-800 dark:text-slate-200 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 mr-1" />
                      {item.safetyScore ? `${item.safetyScore.toFixed(1)} / 5.0` : '4.8 / 5.0'}
                    </div>

                    {/* Locality */}
                    <div className="h-12 flex items-center text-slate-600 dark:text-slate-400 truncate">
                      {item.neighbourhood || 'City Area'}
                    </div>
                  </div>
                </div>

                {/* View details action */}
                <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <Link
                    to={`/listings/${item.id}`}
                    className="block w-full text-center py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs shadow transition-all"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
