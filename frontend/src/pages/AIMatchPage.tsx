import React, { useState, useEffect, useRef, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  MapPin,
  Check,
  Zap,
  ShieldCheck,
  Utensils,
  Wifi,
  Wind,
  Navigation,
  ArrowRight,
  Trophy,
  Dna,
  ChevronDown,
  ChevronUp,
  Lock,
  X,
} from 'lucide-react'
import { useLocationStore } from '../store/locationStore'
import { useComparisonStore } from '../store/comparisonStore'
import LocationAutocomplete from '../components/location/LocationAutocomplete'
import SaveListingButton from '../components/common/SaveListingButton'
import AnimatedScore from '../components/common/AnimatedScore'
import { getListingImage } from '../utils/imageUtils'
import { formatCurrency } from '../utils/formatters'
import {
  rankListingsByMatch,
  ScoredListingMatch,
  AIMatchCriteria,
  UserPriorityWeights,
  DEFAULT_PRIORITY_WEIGHTS,
  generateRentalDNA,
  computeCategoryWinners,
  computeLocalityInsights,
  calculateCommuteMetrics,
  detectPreferenceConflicts,
  computeSmartTradeOff,
  computeRankingChanges,
  RankingMovement,
  ConflictRelaxationOption,
  RecommendationMode,
} from '../utils/aiMatchEngine'
import { searchListings } from '../api/listings'
import type { Listing } from '../types'
import { PersonalizedPrioritiesStudio } from '../components/match/PersonalizedPrioritiesStudio'
import { RentalDNACard } from '../components/match/RentalDNACard'
import { CategoryWinnersCarousel } from '../components/match/CategoryWinnersCarousel'
import { WhyThisPropertySection } from '../components/match/WhyThisPropertySection'
import { LocalityInsightsSection } from '../components/match/LocalityInsightsSection'
import { PreferenceConflictAlert } from '../components/match/PreferenceConflictAlert'
import { SmartTradeOffPanel } from '../components/match/SmartTradeOffPanel'
import { RankingSensitivityNotice } from '../components/match/RankingSensitivityNotice'
import { InfoTooltip } from '../components/common/InfoTooltip'
import { useObservedPreferencesStore } from '../store/observedPreferencesStore'

const CALCULATION_PIPELINE = [
  { label: 'ANALYZING PREFERENCES', desc: 'Evaluating budget envelope & room sharing fit' },
  { label: 'EVALUATING LOCATIONS', desc: 'Calculating road-adjusted Haversine commute distances' },
  { label: 'CALCULATING TRUE COST', desc: 'Factoring base rent + mess meals + daily transit bills' },
  { label: 'VERIFYING AMENITIES', desc: 'Checking Wi-Fi, Air Conditioning & Laundry constraints' },
  { label: 'DETERMINISTIC RANKING', desc: 'Finalizing compatibility scores & tradeoff explanations' },
]

/**
 * Parses relaxed budget labels such as "₹21k", "1.5 lakh" or "₹25,000"
 * into an absolute rupee amount.
 */
function parseRelaxedBudget(raw: string): number | null {
  const text = raw.replace(/[₹,\s]/g, '').toLowerCase()
  const match = text.match(/([\d.]+)(k|lakh|lac)?/)
  if (!match) return null
  const value = parseFloat(match[1])
  if (!Number.isFinite(value)) return null
  const unit = match[2]
  const multiplier = unit === 'k' ? 1000 : unit === 'lakh' || unit === 'lac' ? 100000 : 1
  return Math.round(value * multiplier)
}

export default function AIMatchPage() {
  const { selectedDestination, setSelectedDestination } = useLocationStore()
  const [searchParams] = useSearchParams()

  // Criteria Form State
  const [budget, setBudget] = useState<number>(() => {
    const raw = searchParams.get('budget')
    const parsed = raw ? Math.round(Number(raw)) : NaN
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 18000
  })
  const [maxDistance, setMaxDistance] = useState<number>(8)
  const [roomPreference, setRoomPreference] = useState<string>('single')
  const [foodPreference, setFoodPreference] = useState<string>('included')
  const [transportMode, setTransportMode] = useState<string>('metro')
  const [mustHaveAC, setMustHaveAC] = useState<boolean>(true)
  const [mustHaveWiFi, setMustHaveWiFi] = useState<boolean>(true)
  const [mustHaveLaundry, setMustHaveLaundry] = useState<boolean>(false)

  // Recommendation Mode State (Flexible vs Strict, persisted in sessionStorage)
  const [recommendationMode, setRecommendationMode] = useState<RecommendationMode>(() => {
    const saved = sessionStorage.getItem('rentwise_recommendation_mode')
    return saved === 'strict' || saved === 'flexible' ? saved : 'flexible'
  })

  useEffect(() => {
    sessionStorage.setItem('rentwise_recommendation_mode', recommendationMode)
  }, [recommendationMode])

  // Personalization Priority Weights Layer
  const [isPersonalizedMode, setIsPersonalizedMode] = useState<boolean>(false)
  const [weights, setWeights] = useState<UserPriorityWeights>(DEFAULT_PRIORITY_WEIGHTS)
  const [isStudioOpen, setIsStudioOpen] = useState<boolean>(false)
  const [rankingUpdatedToast, setRankingUpdatedToast] = useState<string | null>(null)

  // Ranking Movements & Sensitivity State
  const [rankingMovements, setRankingMovements] = useState<RankingMovement[]>([])
  const prevResultsRef = useRef<ScoredListingMatch[]>([])

  // Execution & Progress State
  const [isCalculating, setIsCalculating] = useState<boolean>(false)
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0)
  const [listingPool, setListingPool] = useState<Listing[]>([])
  const [results, setResults] = useState<ScoredListingMatch[]>([])
  const [hasCalculated, setHasCalculated] = useState<boolean>(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [expansionNotice, setExpansionNotice] = useState<string | null>(null)

  const resultsRef = useRef<HTMLDivElement>(null)

  const addToListings = useComparisonStore((s) => s.addToListings)
  const logInteraction = useObservedPreferencesStore((s) => s.logInteraction)

  // Reactive Criteria Object
  const criteria: AIMatchCriteria = useMemo(
    () => ({
      destination: selectedDestination,
      budget,
      maxDistance,
      roomPreference,
      foodPreference,
      transportMode,
      mustHaveAC,
      mustHaveWiFi,
      mustHaveLaundry,
      safetyPriority: 4.0,
      isPersonalizedMode,
      userWeights: weights,
      recommendationMode,
    }),
    [
      selectedDestination,
      budget,
      maxDistance,
      roomPreference,
      foodPreference,
      transportMode,
      mustHaveAC,
      mustHaveWiFi,
      mustHaveLaundry,
      isPersonalizedMode,
      weights,
      recommendationMode,
    ]
  )

  // Preference Conflict Detector (Requirement 1: Real counts from active listing pool)
  const conflictAnalysis = useMemo(
    () => detectPreferenceConflicts(listingPool, criteria),
    [listingPool, criteria]
  )

  // Smart Trade-Off Advisor (Requirement 5: Compute net True Cost advantages)
  const smartTradeOff = useMemo(() => computeSmartTradeOff(results), [results])

  // Execute AI Match Engine Calculation
  const runMatchCalculation = async () => {
    if (isCalculating) return

    setIsCalculating(true)
    setErrorMessage(null)
    setCurrentStepIndex(0)

    // Animated step progression
    const stepInterval = 180
    let step = 0
    const interval = setInterval(() => {
      step++
      if (step < CALCULATION_PIPELINE.length) {
        setCurrentStepIndex(step)
      } else {
        clearInterval(interval)
      }
    }, stepInterval)

    try {
      // 1. Fetch properties using controlled radius expansion strategy (Requirement 3)
      let pool: Listing[] = []
      let effectiveRadius = maxDistance
      let wasExpanded = false
      let initialCount = 0

      if (selectedDestination && selectedDestination.lat != null && selectedDestination.lng != null) {
        // Step 1: Query requested radius
        const res = await searchListings({
          size: 250,
          page: 0,
          lat: selectedDestination.lat,
          lng: selectedDestination.lng,
          radius: maxDistance,
        })
        pool = res.content || []
        initialCount = pool.length

        // Step 2: Controlled expansion ladder if insufficient (< 3 properties)
        const expansionLadder = [
          Math.round(maxDistance * 1.5 * 10) / 10,
          Math.round(maxDistance * 2.0),
          Math.min(25, Math.round(maxDistance * 3.0)),
        ]

        if (pool.length < 3) {
          for (const nextRadius of expansionLadder) {
            if (nextRadius <= effectiveRadius) continue
            const expandRes = await searchListings({
              size: 250,
              page: 0,
              lat: selectedDestination.lat,
              lng: selectedDestination.lng,
              radius: nextRadius,
            })
            const candidateList = expandRes.content || []
            if (candidateList.length > pool.length) {
              pool = candidateList
              effectiveRadius = nextRadius
              wasExpanded = true
            }
            if (pool.length >= 3) break
          }
        }

        if (wasExpanded && initialCount < 3 && pool.length > 0) {
          setExpansionNotice(
            `Notice: Only ${initialCount} properties were found within your exact ${maxDistance} km radius. Controlled search radius was safely expanded to ${effectiveRadius} km to find viable options.`
          )
        } else {
          setExpansionNotice(null)
        }
      } else {
        const res = await searchListings({ size: 250, page: 0 })
        pool = res.content || []
        setExpansionNotice(null)
      }

      setListingPool(pool)

      // 2. Run Deterministic Scoring
      const scored = rankListingsByMatch(pool, criteria)

      await new Promise((r) => setTimeout(r, CALCULATION_PIPELINE.length * stepInterval))

      prevResultsRef.current = scored
      setResults(scored)
      setHasCalculated(true)
      setIsCalculating(false)

      if (scored[0]) {
        logInteraction(scored[0], 'view')
      }

      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 100)
    } catch (err: any) {
      clearInterval(interval)
      setIsCalculating(false)
      setErrorMessage(
        err.message || 'Something went wrong while ranking properties. Please retry.'
      )
    }
  }

  // Handle 1-Click Preference Relaxation (Requirement 1: Real relaxation button action)
  const handleApplyRelaxation = (opt: ConflictRelaxationOption) => {
    let newBudget = budget
    let newDist = maxDistance
    let newAC = mustHaveAC
    let newFood = foodPreference
    let newRoom = roomPreference

    if (opt.type === 'radius') {
      const val = parseInt(opt.toValue, 10)
      if (!isNaN(val)) {
        setMaxDistance(val)
        newDist = val
      }
    } else if (opt.type === 'budget') {
      const val = parseRelaxedBudget(opt.toValue)
      if (val != null) {
        setBudget(val)
        newBudget = val
      }
    } else if (opt.type === 'ac') {
      setMustHaveAC(false)
      newAC = false
    } else if (opt.type === 'food') {
      setFoodPreference('flexible')
      newFood = 'flexible'
    } else if (opt.type === 'room') {
      setRoomPreference('all')
      newRoom = 'all'
    }

    if (listingPool.length > 0) {
      const updatedCriteria: AIMatchCriteria = {
        destination: selectedDestination,
        budget: newBudget,
        maxDistance: newDist,
        roomPreference: newRoom,
        foodPreference: newFood,
        transportMode,
        mustHaveAC: newAC,
        mustHaveWiFi,
        mustHaveLaundry,
        safetyPriority: 4.0,
        isPersonalizedMode,
        userWeights: weights,
        recommendationMode,
      }
      const updated = rankListingsByMatch(listingPool, updatedCriteria)
      if (results.length > 0) {
        const shifts = computeRankingChanges(results, updated, weights)
        setRankingMovements(shifts)
      }
      prevResultsRef.current = updated
      setResults(updated)
      setRankingUpdatedToast(`Applied: ${opt.actionLabel}`)
      setTimeout(() => setRankingUpdatedToast(null), 3000)
    }
  }

  // Reactive Dynamic Re-Ranking on Client-Side (Requirement 4: Explaining Rank Shifts & Mode Toggles)
  useEffect(() => {
    if (listingPool.length > 0 && hasCalculated) {
      const reRanked = rankListingsByMatch(listingPool, criteria)
      if (prevResultsRef.current.length > 0) {
        const shifts = computeRankingChanges(prevResultsRef.current, reRanked, weights)
        setRankingMovements(shifts)
      }
      prevResultsRef.current = reRanked
      setResults(reRanked)
      setRankingUpdatedToast(
        recommendationMode === 'strict'
          ? '🔒 Strict constraints applied — Non-matching listings excluded'
          : '⚡ Flexible recommendations active — Balancing preferences'
      )
      const timer = setTimeout(() => setRankingUpdatedToast(null), 2500)
      return () => clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weights, isPersonalizedMode, recommendationMode])

  // Run initial calculation on page mount
  useEffect(() => {
    runMatchCalculation()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleCompareListing = (match: Listing) => {
    addToListings(match)
    logInteraction(match, 'compare')
  }

  // Derived Intelligence
  const rentalDNA = useMemo(() => generateRentalDNA(weights), [weights])
  const categoryWinners = useMemo(() => computeCategoryWinners(results), [results])
  const localityInsights = useMemo(
    () => computeLocalityInsights(listingPool, weights, selectedDestination),
    [listingPool, weights, selectedDestination]
  )

  const topMatch = results[0]
  const runnerUps = results.slice(1)

  // Commute options for top match
  const topCommuteMetrics = useMemo(() => {
    if (!topMatch) return null
    const dist = topMatch.calculatedDistance
    return {
      walk: calculateCommuteMetrics(dist, 'walk'),
      bus: calculateCommuteMetrics(dist, 'bus'),
      metro: calculateCommuteMetrics(dist, 'metro'),
      bike: calculateCommuteMetrics(dist, 'bike'),
    }
  }, [topMatch])

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 py-10 sm:py-16 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* =========================================================================
            1. DASHBOARD HEADER
           ========================================================================= */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-500/10 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-500/20 text-xs font-bold shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-teal-500 dark:text-teal-400" />
            <span>RENTWISE DECISION PLATFORM</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Personalized AI Rental Intelligence
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">
            Unlike basic search filters, RentWise scores verified properties across True Cost of Living, road commute times, meal plans, and your custom priority weights.
          </p>
        </div>

        {/* =========================================================================
            2. PREFERENCES INPUT STUDIO & CONTROLS
           ========================================================================= */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <h2 className="font-bold text-base text-slate-900 dark:text-white">
                Configure Decision Criteria
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Compact Segmented Control for Recommendation Mode */}
              <div className="flex items-center bg-slate-100 dark:bg-slate-800/90 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setRecommendationMode('flexible')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                    recommendationMode === 'flexible'
                      ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-xs border border-teal-500/20'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                  title="Flexible: Balances preferences to find the best overall options, including strong near-matches."
                >
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>Flexible</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRecommendationMode('strict')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                    recommendationMode === 'strict'
                      ? 'bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-xs border border-teal-500/20'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                  title="Strict: Strictly enforces all selected preferences and excludes non-matching properties."
                >
                  <Lock className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Strict</span>
                </button>

                {/* Info Tooltip Popover */}
                <div className="ml-1">
                  <InfoTooltip
                    title={recommendationMode === 'flexible' ? 'Flexible Recommendations (Default)' : 'Strict Filters'}
                    content={
                      recommendationMode === 'flexible'
                        ? 'Preferences influence ranking and prioritization rather than acting as hard exclusions. Strong near-matches are surfaced with transparent trade-off badges.'
                        : 'Strictly enforces budget, commute radius, room sharing, food service, and all must-have amenities without exceptions.'
                    }
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsStudioOpen(!isStudioOpen)}
                className="px-3 py-1 text-xs font-bold rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 border border-teal-500/30 hover:bg-teal-100 dark:hover:bg-teal-900 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>{isStudioOpen ? 'Hide Priorities' : 'Tweak Priorities'}</span>
                {isStudioOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Primary Form Controls Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* 1. Destination */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                Destination Locality
              </label>
              <LocationAutocomplete
                placeholder="College, Office, or Area..."
                compact={true}
                showNearbyPills={false}
                onSelect={(place) => setSelectedDestination(place)}
              />
            </div>

            {/* 2. Budget Envelope */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Target Budget
                </label>
                <span className="text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md">
                  {formatCurrency(budget)}/mo
                </span>
              </div>
              <input
                type="range"
                min="6000"
                max="35000"
                step="500"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600 mt-2"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>₹6,000</span>
                <span>₹20,000</span>
                <span>₹35,000</span>
              </div>
            </div>

            {/* 3. Max Distance */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Max Commute Radius
                </label>
                <span className="text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md">
                  {maxDistance} km
                </span>
              </div>
              <input
                type="range"
                min="2"
                max="20"
                step="1"
                value={maxDistance}
                onChange={(e) => setMaxDistance(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600 mt-2"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>2 km</span>
                <span>10 km</span>
                <span>20 km</span>
              </div>
            </div>

            {/* 4. Room Preference */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                Room Sharing
              </label>
              <select
                value={roomPreference}
                onChange={(e) => setRoomPreference(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 cursor-pointer"
              >
                <option value="single">Single Private Room</option>
                <option value="double">Double Sharing (2 Beds)</option>
                <option value="triple">Triple Sharing (3 Beds)</option>
                <option value="flat">Entire Flat / Apartment</option>
                <option value="all">Any Room Configuration</option>
              </select>
            </div>
          </div>

          {/* Secondary Controls: Food, Transport & Amenities */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
            {/* Food Plan */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Utensils className="w-3.5 h-3.5 text-amber-500" />
                <span>Food & Mess Plan</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setFoodPreference('included')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    foodPreference === 'included'
                      ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200 ring-1 ring-teal-500/30'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  🍲 Meals Included
                </button>
                <button
                  type="button"
                  onClick={() => setFoodPreference('flexible')}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    foodPreference === 'flexible'
                      ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200 ring-1 ring-teal-500/30'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  🍳 Flexible / Cook
                </button>
              </div>
            </div>

            {/* Commute Method */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-teal-500" />
                <span>Primary Transit Mode</span>
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'walk', label: 'Walk', icon: '🚶' },
                  { id: 'metro', label: 'Metro', icon: '🚇' },
                  { id: 'bike', label: 'Bike', icon: '🛵' },
                  { id: 'bus', label: 'Bus', icon: '🚌' },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTransportMode(t.id)}
                    className={`py-2 rounded-xl border text-center transition-all cursor-pointer ${
                      transportMode === t.id
                        ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200 font-bold ring-1 ring-teal-500/30'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="text-xs block">{t.icon}</span>
                    <span className="text-[10px] block mt-0.5">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Must-have Amenities */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-indigo-500" />
                <span>Must-Have Inclusions</span>
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMustHaveAC(!mustHaveAC)}
                  className={`flex-1 py-2 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    mustHaveAC
                      ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200 ring-1 ring-teal-500/30'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  <Wind className="w-3.5 h-3.5" />
                  <span>AC</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMustHaveWiFi(!mustHaveWiFi)}
                  className={`flex-1 py-2 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    mustHaveWiFi
                      ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200 ring-1 ring-teal-500/30'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  <Wifi className="w-3.5 h-3.5" />
                  <span>Wi-Fi</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMustHaveLaundry(!mustHaveLaundry)}
                  className={`flex-1 py-2 px-2.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    mustHaveLaundry
                      ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200 ring-1 ring-teal-500/30'
                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  <span>Laundry</span>
                </button>
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsStudioOpen(!isStudioOpen)}
              className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1.5 cursor-pointer"
            >
              <Dna className="w-4 h-4" />
              <span>{isStudioOpen ? 'Close Priorities Studio' : 'Open Personalized Priorities Studio'}</span>
            </button>

            <button
              onClick={runMatchCalculation}
              disabled={isCalculating}
              className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-500 hover:from-teal-700 hover:to-emerald-600 text-white font-black text-sm rounded-2xl shadow-lg shadow-teal-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50"
            >
              <Zap className="w-4 h-4" />
              <span>{isCalculating ? 'Computing True Match...' : 'Run RentWise Match Engine'}</span>
            </button>
          </div>
        </div>

        {/* Expandable Priorities Studio (Progressive Disclosure) */}
        {isStudioOpen && (
          <div className="animate-in fade-in slide-in-from-top-4 duration-300">
            <PersonalizedPrioritiesStudio
              isPersonalizedMode={isPersonalizedMode}
              onTogglePersonalizedMode={setIsPersonalizedMode}
              weights={weights}
              onChangeWeights={setWeights}
              onResetWeights={() => {
                setWeights(DEFAULT_PRIORITY_WEIGHTS)
                setIsPersonalizedMode(false)
              }}
            />
          </div>
        )}

        {/* Re-ranking Updated Dynamic Toast */}
        {rankingUpdatedToast && (
          <div className="fixed bottom-6 right-6 z-50 p-3.5 px-5 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-teal-500/50 shadow-2xl text-xs font-bold flex items-center gap-2 animate-in fade-in slide-in-from-bottom-4">
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span>{rankingUpdatedToast}</span>
          </div>
        )}

        {/* =========================================================================
            3. AI ANALYSIS PIPELINE PROGRESS ANIMATION (WHILE CALCULATING)
           ========================================================================= */}
        {isCalculating && (
          <div className="bg-white dark:bg-slate-900 text-slate-800 dark:text-white rounded-3xl p-8 border border-teal-500/40 shadow-xl dark:shadow-2xl space-y-6 animate-in fade-in transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-500/20 text-teal-500 dark:text-teal-400 flex items-center justify-center animate-spin">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">RentWise Engine In Progress</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">Evaluating verified properties across India</p>
              </div>
            </div>

            <div className="space-y-3">
              {CALCULATION_PIPELINE.map((p, idx) => {
                const isDone = idx < currentStepIndex
                const isCurrent = idx === currentStepIndex
                return (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between ${
                      isCurrent
                        ? 'bg-teal-950/70 border-teal-500 text-white shadow-md'
                        : isDone
                        ? 'bg-slate-800/60 border-slate-700 text-slate-300'
                        : 'bg-slate-950/40 border-slate-850 text-slate-500 opacity-40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">
                        {isDone ? (
                          <Check className="w-4 h-4 text-teal-400" />
                        ) : isCurrent ? (
                          <div className="w-2.5 h-2.5 rounded-full bg-teal-400 animate-ping" />
                        ) : (
                          <span>{idx + 1}</span>
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-bold">{p.label}</p>
                        <p className="text-[11px] text-slate-400">{p.desc}</p>
                      </div>
                    </div>
                    {isDone && <span className="text-[10px] font-bold text-teal-400">✓ Evaluated</span>}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Error message */}
        {errorMessage && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Controlled Radius Expansion Notice (Requirement 3) */}
        {expansionNotice && (
          <div className="p-4 rounded-2xl bg-teal-950/80 border border-teal-500/40 text-teal-200 text-xs flex items-center justify-between gap-3 shadow-md animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <Navigation className="w-4 h-4 text-teal-400 shrink-0" />
              <span>{expansionNotice}</span>
            </div>
            <button
              onClick={() => setExpansionNotice(null)}
              className="p-1 hover:bg-teal-900/60 rounded-lg text-teal-400 cursor-pointer"
              title="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* =========================================================================
            3.5 PREFERENCE CONFLICT DETECTOR & RANKING SENSITIVITY ALERTS
           ========================================================================= */}
        {!isCalculating && conflictAnalysis && (
          <PreferenceConflictAlert
            analysis={conflictAnalysis}
            onApplyRelaxation={handleApplyRelaxation}
          />
        )}

        {!isCalculating && rankingMovements.length > 0 && (
          <RankingSensitivityNotice
            movements={rankingMovements}
            onDismiss={() => setRankingMovements([])}
          />
        )}

        {/* Subtle note in Flexible mode when no property satisfies 100% of strict constraints */}
        {!isCalculating && hasCalculated && recommendationMode === 'flexible' && results.length > 0 && !results.some((r) => r.isExactMatch) && (
          <div className="rounded-2xl p-4 bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-xs flex items-center justify-between gap-3 shadow-xs animate-in fade-in">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-teal-400 shrink-0" />
              <span>No exact matches — showing the closest compatible recommendations.</span>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md bg-teal-950/80 text-teal-300 border border-teal-500/30">
              Flexible Mode
            </span>
          </div>
        )}

        {/* Zero Matches Fallback with Relaxation Actions */}
        {!isCalculating && hasCalculated && !topMatch && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-12 text-center text-slate-900 dark:text-white space-y-4 max-w-2xl mx-auto shadow-xs dark:shadow-xl transition-colors">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 dark:border-amber-500/40 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">No Properties Matched Your Exact Criteria</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Your active combination of budget (₹{budget.toLocaleString('en-IN')}), radius ({maxDistance} km), and amenities left no properties in our database.
            </p>
          </div>
        )}

        {/* =========================================================================
            4. RESULTS REVEAL: RENTAL DNA + CATEGORY WINNERS + TOP MATCH SHOWCASE
           ========================================================================= */}
        {!isCalculating && hasCalculated && topMatch && (
          <div ref={resultsRef} className="space-y-10 animate-in fade-in">
            {/* Flexible Mode Subtle Insight Notice (When near-matches are shown) */}
            {recommendationMode === 'flexible' && results.some((r) => r.softTradeOffs && r.softTradeOffs.length > 0) && (
              <div className="p-3.5 px-4 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-800 dark:text-teal-200 text-xs flex items-center gap-2.5 shadow-xs">
                <Sparkles className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                <span className="leading-relaxed">
                  <strong>Flexible recommendations enabled</strong> — Some recommendations slightly stretch one preference when they provide a stronger overall fit.
                </span>
              </div>
            )}

            {/* 1. Personalized Rental DNA Profile Card */}
            <RentalDNACard dna={rentalDNA} isPersonalizedMode={isPersonalizedMode} />

            {/* 2. Personalized Category Winners */}
            <CategoryWinnersCarousel winners={categoryWinners} />

            {/* 3. Featured Best Match Showcase Card */}
            <div className="bg-gradient-to-br from-slate-900 via-slate-925 to-teal-950 text-white rounded-3xl p-6 sm:p-10 shadow-2xl border-2 border-teal-500/70 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />

              {/* Star Ribbon & Circular Animated Ring Score */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6 mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 flex items-center justify-center font-black shadow-md">
                    <Trophy className="w-5 h-5 text-slate-950" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-400">
                      Top Recommended Property
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black text-white">
                      #1 Best Match For Your Criteria
                    </h2>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right hidden sm:block">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      RENTWISE DECISION SCORE
                    </span>
                    <span className="text-sm font-black text-teal-300">
                      {topMatch.matchScore} / 100
                    </span>
                  </div>
                  <AnimatedScore score={topMatch.matchScore} size="ring" />
                </div>
              </div>

              {/* Body: Split Image + Breakdown */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-5 space-y-4">
                  <div className="relative aspect-[16/10] rounded-2xl overflow-hidden shadow-lg border border-slate-700">
                    <img
                      src={getListingImage(topMatch.imageUrl, topMatch.roomType, topMatch.id)}
                      alt={topMatch.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-950/80 backdrop-blur-md text-white">
                      {topMatch.roomType ? `${topMatch.roomType} room` : 'PG / Flat'}
                    </div>
                  </div>

                  {/* Commute Options Breakdown Box */}
                  {topCommuteMetrics && (
                    <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700/70 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-teal-300 flex items-center justify-between">
                        <span>Commute Options & Estimates</span>
                        <span>{topMatch.calculatedDistance.toFixed(1)} km</span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 text-center">
                        <div className="p-1.5 rounded-lg bg-slate-900/80 border border-slate-700/60">
                          <span className="text-[10px] text-slate-400 block">🚶 Walk</span>
                          <span className="text-xs font-bold text-white block">{topCommuteMetrics.walk.commuteMin}m</span>
                          <span className="text-[9px] text-emerald-400 block">₹0/mo</span>
                        </div>
                        <div className="p-1.5 rounded-lg bg-slate-900/80 border border-slate-700/60">
                          <span className="text-[10px] text-slate-400 block">🚇 Metro</span>
                          <span className="text-xs font-bold text-white block">{topCommuteMetrics.metro.commuteMin}m</span>
                          <span className="text-[9px] text-teal-300 block">₹{topCommuteMetrics.metro.monthlyCost}/mo</span>
                        </div>
                        <div className="p-1.5 rounded-lg bg-slate-900/80 border border-slate-700/60">
                          <span className="text-[10px] text-slate-400 block">🛵 Bike</span>
                          <span className="text-xs font-bold text-white block">{topCommuteMetrics.bike.commuteMin}m</span>
                          <span className="text-[9px] text-slate-300 block">₹{topCommuteMetrics.bike.monthlyCost}/mo</span>
                        </div>
                        <div className="p-1.5 rounded-lg bg-slate-900/80 border border-slate-700/60">
                          <span className="text-[10px] text-slate-400 block">🚌 Bus</span>
                          <span className="text-xs font-bold text-white block">{topCommuteMetrics.bus.commuteMin}m</span>
                          <span className="text-[9px] text-slate-300 block">₹{topCommuteMetrics.bus.monthlyCost}/mo</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                      <MapPin className="w-3.5 h-3.5 text-teal-400" />
                      <span>{topMatch.neighbourhood}</span>
                      <span>•</span>
                      <span>{topMatch.calculatedDistance.toFixed(1)} km from destination</span>
                    </div>

                    <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                      {topMatch.title}
                    </h3>

                    {/* Transparent Soft Trade-Offs (Flexible mode near-matches) */}
                    {topMatch.softTradeOffs && topMatch.softTradeOffs.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-2">
                        {topMatch.softTradeOffs.map((st, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 shadow-xs"
                          >
                            <span>⚠</span>
                            <span>{st}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Financial Comparison Box */}
                  <div className="grid grid-cols-2 gap-3 bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Base Rent</span>
                      <p className="text-base font-bold text-slate-200">
                        {formatCurrency(topMatch.price)}/mo
                      </p>
                      <span className="text-[10px] text-slate-400">Annual: {formatCurrency(topMatch.price * 12)}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-teal-300 uppercase font-bold">Estimated True Cost</span>
                      <p className="text-xl font-black text-teal-300">
                        {formatCurrency(topMatch.calculatedTrueCost)}/mo
                      </p>
                      <span className="text-[10px] text-teal-200">Annual: {formatCurrency(topMatch.calculatedTrueCost * 12)}</span>
                    </div>
                  </div>

                  {/* Explainable Reasons */}
                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-bold text-teal-400 uppercase tracking-wider">
                      Why RentWise Recommended This Home:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {topMatch.matchReasons.map((reason, i) => (
                        <div key={i} className="flex items-center gap-2 text-slate-200 bg-slate-800/60 px-3 py-1.5 rounded-xl border border-slate-700/60">
                          <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                          <span>{reason}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Drawbacks if any */}
                  {topMatch.drawbacks && topMatch.drawbacks.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                        Things to Consider:
                      </p>
                      <div className="space-y-1 text-xs">
                        {topMatch.drawbacks.map((drawback, i) => (
                          <div key={i} className="flex items-center gap-2 text-amber-200 bg-amber-950/40 px-3 py-1.5 rounded-xl border border-amber-800/40">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            <span>{drawback}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Expandable Why This Property Section */}
                  <div className="pt-2">
                    <WhyThisPropertySection match={topMatch} rank={1} isTopRanked={true} />
                  </div>

                  {/* Action row */}
                  <div className="flex items-center gap-3 pt-3">
                    <Link
                      to={`/listings/${topMatch.id}`}
                      className="flex-1 py-3 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>View Full Property Details</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      to={`/simulator?listingId=${topMatch.id}`}
                      className="py-3 px-3.5 bg-slate-800 hover:bg-slate-700 text-teal-300 font-bold text-xs rounded-xl border border-slate-700 hover:border-teal-500/40 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      title="Analyze Financial Resilience & Stress Scenarios"
                    >
                      <ShieldCheck className="w-4 h-4 text-teal-400" />
                      <span className="hidden sm:inline">Financial Resilience</span>
                    </Link>
                    <SaveListingButton
                      listingId={topMatch.id}
                      listing={topMatch}
                      listingTitle={topMatch.title}
                      variant="dark"
                      size="md"
                    />
                    <button
                      onClick={() => handleCompareListing(topMatch)}
                      className="p-3 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 text-white transition-all cursor-pointer text-xs font-bold"
                      title="Add to compare"
                    >
                      + Compare
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 3.5 Smart Trade-Off Advisor (Requirement 5: Financial Intelligence & Net Advantage) */}
            {smartTradeOff && smartTradeOff.hasTradeOff && (
              <SmartTradeOffPanel
                tradeOff={smartTradeOff}
                onCompare={(l1: any, l2: any) => {
                  handleCompareListing(l1)
                  handleCompareListing(l2)
                }}
              />
            )}

            {/* 4. Runner Ups Grid with Expandable Explanations */}
            {runnerUps.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                      Ranked Alternative Matches ({runnerUps.length})
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Dynamically ranked across your 7 decision dimensions
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-slate-400">
                    Deterministic score sorting
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {runnerUps.map((match, idx) => (
                    <div
                      key={match.id}
                      className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm hover:shadow-xl hover:border-teal-400/80 transition-all flex flex-col justify-between group"
                    >
                      <div>
                        <div className="relative aspect-[16/10] rounded-2xl overflow-hidden mb-3 bg-slate-100 dark:bg-slate-800">
                          <img
                            src={getListingImage(match.imageUrl, match.roomType, match.id)}
                            alt={match.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-950/80 text-white">
                            #{idx + 2} Option
                          </div>
                          <div className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-teal-500 text-slate-950 shadow-sm">
                            {match.matchScore}% Match
                          </div>
                        </div>

                        <Link
                          to={`/listings/${match.id}`}
                          onClick={() => logInteraction(match, 'view')}
                          className="font-bold text-base text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 line-clamp-1 transition-colors"
                        >
                          {match.title}
                        </Link>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {match.neighbourhood} • {match.calculatedDistance.toFixed(1)} km away
                        </p>

                        {/* Soft Trade-offs tag (Flexible mode near-matches) */}
                        {match.softTradeOffs && match.softTradeOffs.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {match.softTradeOffs.map((st, i) => (
                              <span
                                key={i}
                                className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-500/30 shadow-xs"
                              >
                                ⚠ {st}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-850 rounded-xl border border-slate-200/60 dark:border-slate-750 flex items-baseline justify-between">
                          <div>
                            <span className="text-[10px] text-slate-400 uppercase font-semibold">Rent</span>
                            <p className="text-xs font-bold text-slate-900 dark:text-white">{formatCurrency(match.price)}/mo</p>
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] text-teal-700 dark:text-teal-400 uppercase font-bold">True Cost</span>
                            <p className="text-sm font-black text-teal-700 dark:text-teal-300">{formatCurrency(match.calculatedTrueCost)}/mo</p>
                          </div>
                        </div>

                        {/* Explainable Why/Why Not section */}
                        <WhyThisPropertySection match={match} rank={idx + 2} />
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                        <Link
                          to={`/listings/${match.id}`}
                          onClick={() => logInteraction(match, 'view')}
                          className="flex-1 text-center py-2 bg-slate-900 hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500 text-white rounded-xl text-xs font-bold transition-all"
                        >
                          View Details
                        </Link>
                        <SaveListingButton
                          listingId={match.id}
                          listing={match}
                          listingTitle={match.title}
                          variant="detail"
                          size="sm"
                        />
                        <Link
                          to={`/simulator?listingId=${match.id}`}
                          className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-slate-700 text-teal-600 dark:text-teal-400 rounded-xl transition-colors cursor-pointer"
                          title="Analyze Financial Resilience"
                        >
                          <ShieldCheck className="w-4 h-4" />
                        </Link>
                        <button
                          onClick={() => handleCompareListing(match)}
                          className="px-3 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-teal-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
                        >
                          + Compare
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Locality Intelligence Section */}
            <LocalityInsightsSection insights={localityInsights} />
          </div>
        )}
      </div>
    </div>
  )
}
