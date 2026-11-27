import React, { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSavedListings, useUnsaveListing } from '../hooks/useSavedListings'
import { useAuthStore } from '../store/authStore'
import { useLocationStore } from '../store/locationStore'
import { useComparisonStore } from '../store/comparisonStore'
import { formatCurrency, calculateEstimatedTrueCost } from '../utils/formatters'
import { getListingImage } from '../utils/imageUtils'
import {
  evaluateListingMatch,
  AIMatchCriteria,
  ScoredListingMatch,
} from '../utils/aiMatchEngine'
import {
  Heart,
  Trash2,
  ArrowRight,
  Sparkles,
  MapPin,
  ShieldCheck,
  Lock,
  Scale,
  CheckSquare,
  Square,
  CheckCircle2,
  Trophy,
} from 'lucide-react'

export default function SavedPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuthStore()
  const { selectedDestination } = useLocationStore()
  const { addToListings, clearComparison } = useComparisonStore()

  const { data: savedListings, isLoading } = useSavedListings()
  const unsaveMutation = useUnsaveListing()
  const auth = isAuthenticated()

  // Multi-select for comparison
  const [selectedIds, setSelectedIds] = useState<number[]>([])

  // Toggle single selection
  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  // Select all or clear
  const handleSelectAll = () => {
    if (!savedListings) return
    if (selectedIds.length === savedListings.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(savedListings.map((s) => s.listing.id))
    }
  }

  // Handle "Compare Selected"
  const handleCompareSelected = () => {
    if (!savedListings || selectedIds.length < 2) return
    clearComparison()
    const chosen = savedListings
      .filter((s) => selectedIds.includes(s.listing.id))
      .map((s) => s.listing)
    chosen.forEach((listing) => addToListings(listing))
    navigate('/compare')
  }

  // Smart Recommendation calculation among saved properties
  const scoredSaved = useMemo(() => {
    if (!savedListings || savedListings.length === 0) return []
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

    return savedListings
      .map((s) => evaluateListingMatch(s.listing, criteria))
      .sort((a, b) => b.matchScore - a.matchScore)
  }, [savedListings, selectedDestination])

  const topRecommendation: ScoredListingMatch | undefined = scoredSaved[0]

  if (!auth) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center text-slate-800 dark:text-slate-100">
        <div className="w-14 h-14 rounded-3xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto mb-4 shadow-sm">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Sign In to View Saved Homes</h2>
        <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1 mb-6 leading-relaxed">
          Create an account or log in to sync your saved shortlist across devices and track price adjustments.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/login"
            className="px-5 py-2.5 bg-slate-900 dark:bg-slate-800 text-white rounded-xl font-bold text-xs shadow hover:bg-slate-800 dark:hover:bg-slate-700 transition-all"
          >
            Log In
          </Link>
          <Link
            to="/register"
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs shadow transition-all"
          >
            Create Account
          </Link>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 animate-pulse space-y-4">
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          ))}
        </div>
      </div>
    )
  }

  if (!savedListings || savedListings.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center text-slate-800 dark:text-slate-100">
        <div className="w-14 h-14 rounded-3xl bg-rose-50 dark:bg-rose-950/60 text-rose-500 flex items-center justify-center mx-auto mb-4">
          <Heart className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Your Shortlist is Empty</h2>
        <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1 mb-6">
          You haven't bookmarked any homes yet. Explore verified listings and tap the heart icon to save your favorites.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs shadow transition-all"
        >
          <span>Browse Homes</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-slate-800 dark:text-slate-100 pb-28">
      {/* Header & Selection Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Saved Properties ({savedListings.length})
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
            Your personalized shortlist of verified homes and PGs with intelligent AI evaluation.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleSelectAll}
            className="px-3.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-all flex items-center gap-1.5"
          >
            {selectedIds.length === savedListings.length ? (
              <>
                <CheckSquare className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                <span>Deselect All</span>
              </>
            ) : (
              <>
                <Square className="w-3.5 h-3.5 text-slate-400" />
                <span>Select All ({savedListings.length})</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 🌟 Smart Recommendation Inside Saved: 🏆 Best for You */}
      {topRecommendation && scoredSaved.length > 1 && (
        <div className="mb-10 bg-gradient-to-br from-slate-900 via-slate-850 to-teal-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-teal-500/50 relative overflow-hidden animate-in fade-in">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-bold">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>RentWise Verdict: Best Pick in Your Shortlist</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                {topRecommendation.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Out of your {savedListings.length} saved properties, this home offers the highest financial efficiency and compatibility score ({topRecommendation.matchScore}% Match).
              </p>

              <div className="pt-2 flex flex-wrap gap-3 text-xs text-teal-200">
                {topRecommendation.matchReasons.slice(0, 3).map((r, i) => (
                  <span key={i} className="flex items-center gap-1 bg-teal-950/60 px-2.5 py-1 rounded-lg border border-teal-700/60">
                    <CheckCircle2 className="w-3 h-3 text-teal-400" />
                    {r}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-slate-800/90 rounded-2xl p-4 border border-slate-700/80 text-right shrink-0 w-full lg:w-auto">
              <p className="text-[11px] text-teal-300 font-semibold uppercase">Estimated True Cost</p>
              <p className="text-2xl font-black text-teal-300">
                {formatCurrency(topRecommendation.calculatedTrueCost)}
                <span className="text-xs font-normal text-slate-300">/month</span>
              </p>
              <Link
                to={`/listings/${topRecommendation.id}`}
                className="mt-3 inline-flex items-center justify-center gap-1.5 w-full px-4 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold text-xs rounded-xl shadow transition-all hover:scale-105"
              >
                <span>View Winner Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Grid of Saved Properties with Checkboxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {savedListings.map(({ listing }) => {
          const isSelected = selectedIds.includes(listing.id)
          const trueCost = calculateEstimatedTrueCost(
            listing.price,
            listing.electricityAvg || 1000,
            listing.foodAvg || (listing.foodIncluded ? 0 : 4000),
            listing.internetAvg || (listing.internetIncluded ? 0 : 600),
            1200,
            listing.foodIncluded || false,
            listing.internetIncluded || false
          )

          return (
            <div
              key={listing.id}
              className={`bg-white dark:bg-slate-900 rounded-3xl border transition-all duration-300 overflow-hidden flex flex-col justify-between group shadow-sm hover:shadow-xl ${
                isSelected
                  ? 'border-2 border-teal-500 dark:border-teal-500 ring-2 ring-teal-500/20'
                  : 'border-slate-200/90 dark:border-slate-800'
              }`}
            >
              <div>
                <div className="relative aspect-[16/10] bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <img
                    src={getListingImage(listing.imageUrl, listing.roomType, listing.id)}
                    alt={listing.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Multi-Select Checkbox */}
                  <button
                    type="button"
                    onClick={() => toggleSelect(listing.id)}
                    className={`absolute top-3 left-3 p-1.5 rounded-xl shadow backdrop-blur-md transition-all flex items-center justify-center ${
                      isSelected
                        ? 'bg-teal-600 text-white ring-2 ring-white'
                        : 'bg-slate-950/70 text-white hover:bg-slate-900'
                    }`}
                    title="Select to compare"
                  >
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-300" />
                    )}
                  </button>

                  {/* Remove Button */}
                  <button
                    onClick={() => unsaveMutation.mutate(listing.id)}
                    className="absolute top-3 right-3 p-2 bg-slate-950/70 hover:bg-rose-600 text-white rounded-full transition-colors shadow"
                    title="Remove from saved"
                    aria-label="Remove property from saved"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
                    <span className="flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300 truncate">
                      <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                      {listing.neighbourhood}
                    </span>
                    <span className="flex items-center gap-1 font-bold text-slate-700 dark:text-slate-300">
                      <ShieldCheck className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                      {listing.safetyScore ? `${listing.safetyScore.toFixed(1)} Safety` : '4.8 Safety'}
                    </span>
                  </div>

                  <Link to={`/listings/${listing.id}`}>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 line-clamp-1 transition-colors">
                      {listing.title}
                    </h3>
                  </Link>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-baseline justify-between">
                    <div>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase">Base Rent</p>
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {formatCurrency(listing.price)}/month
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-teal-700 dark:text-teal-400 font-bold uppercase flex items-center justify-end gap-1">
                        <Sparkles className="w-2.5 h-2.5" /> True Cost
                      </p>
                      <p className="text-base font-black text-teal-700 dark:text-teal-300">
                        {formatCurrency(trueCost)}/month
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 flex gap-2">
                <button
                  type="button"
                  onClick={() => toggleSelect(listing.id)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                    isSelected
                      ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-600 text-teal-900 dark:text-teal-200'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {isSelected ? '✓ Selected' : '+ Select'}
                </button>
                <Link
                  to={`/listings/${listing.id}`}
                  className="px-4 py-2 bg-slate-900 hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500 text-white rounded-xl font-bold text-xs transition-all shadow"
                >
                  Details
                </Link>
              </div>
            </div>
          )
        })}
      </div>

      {/* Floating Action Bar when 2 or more properties are selected */}
      {selectedIds.length >= 2 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-lg w-full px-4 animate-in slide-in-from-bottom-5">
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl text-slate-900 dark:text-white rounded-2xl shadow-2xl border border-teal-500/40 p-4 flex items-center justify-between gap-4 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-500 text-white dark:text-slate-950 flex items-center justify-center font-black text-sm shadow">
                {selectedIds.length}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">Properties Selected</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Ready for side-by-side analysis</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleCompareSelected}
                className="px-5 py-2 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center gap-1.5"
              >
                <Scale className="w-3.5 h-3.5" />
                <span>Compare Selected ({selectedIds.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
