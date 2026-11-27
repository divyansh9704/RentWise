import type { Listing } from '../types'
import type { PlaceItem } from '../api/maps'
import { formatCurrency, calculateEstimatedTrueCost } from './formatters'
import { normalizeAmenities, hasAmenity } from './amenitiesUtils'

// ==========================================
// 1. PERSONALIZED PRIORITY WEIGHTS & SCHEMAS
// ==========================================

export interface UserPriorityWeights {
  budget: number // 0 - 100
  distance: number // 0 - 100
  amenities: number // 0 - 100
  food: number // 0 - 100
  room: number // 0 - 100
  safety: number // 0 - 100
  lifestyle: number // 0 - 100
}

export const DEFAULT_PRIORITY_WEIGHTS: UserPriorityWeights = {
  budget: 25,
  distance: 20,
  amenities: 18,
  food: 12,
  room: 10,
  safety: 8,
  lifestyle: 7,
}

export interface NormalizedWeights {
  budget: number
  distance: number
  amenities: number
  food: number
  room: number
  safety: number
  lifestyle: number
}

export interface DimensionMetric {
  score: number // 0 - 100
  weightPct: number // e.g. 25%
  contribution: number // e.g. +22.5
  importance: 'Critical' | 'Very High' | 'High' | 'Medium' | 'Low'
  label: string
}

export interface RecommendationConfidence {
  level: 'HIGH' | 'MEDIUM' | 'LOW'
  score: number // 0 - 100
  label: string
  explanation: string
  factors: { label: string; available: boolean }[]
}

export interface ConflictRelaxationOption {
  type: 'radius' | 'budget' | 'ac' | 'food' | 'room'
  label: string
  actionLabel: string
  fromValue: string
  toValue: string
  currentMatches: number
  potentialMatches: number
}

export interface PreferenceConflictAnalysis {
  hasConflict: boolean
  matchedCount: number
  totalPoolCount: number
  conflictSeverity: 'none' | 'moderate' | 'critical'
  message: string
  relaxations: ConflictRelaxationOption[]
}

export interface SmartTradeOff {
  hasTradeOff: boolean
  targetListing: ScoredListingMatch
  comparisonListing: ScoredListingMatch
  rentDifference: number
  commuteDifference: number
  foodDifference: number
  netMonthlyAdvantage: number
  netAnnualAdvantage: number
  commuteTimeSavedMin: number
  headline: string
  recommendationNarrative: string
}

export interface RankingMovement {
  listingId: number
  title: string
  oldRank: number
  newRank: number
  rankChange: number // positive = improved, negative = dropped
  direction: 'up' | 'down' | 'same'
  reason: string
}

export interface RentalDNAProfile {
  archetypeTitle: string
  narrativeSummary: string
  budgetSensitivity: 'VERY HIGH' | 'HIGH' | 'MEDIUM' | 'LOW'
  commuteSensitivity: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'FLEXIBLE'
  safetyPriority: 'MAXIMUM' | 'HIGH' | 'STANDARD'
  amenitiesPriority: 'LUXURY' | 'BALANCED' | 'ESSENTIALS'
  foodPriority: 'CRITICAL' | 'PREFERS MEALS' | 'FLEXIBLE'
  topPriorities: { name: string; score: number; level: string; color: string }[]
}

export interface AIMatchCriteria {
  destination: PlaceItem | null
  budget: number
  maxDistance: number // in km (e.g. 2, 5, 8, 12, 20)
  roomPreference: string // 'all' | 'single' | 'double' | 'triple' | 'flat'
  foodPreference: string // 'included' | 'flexible'
  transportMode: string // 'metro' | 'bike' | 'walk' | 'bus' | 'cab'
  mustHaveAC: boolean
  mustHaveWiFi: boolean
  mustHaveLaundry: boolean
  safetyPriority?: number // e.g. 4.0
  // Additive Personalization Layer
  isPersonalizedMode?: boolean
  userWeights?: UserPriorityWeights
  // User-Controlled Recommendation Mode (Flexible vs Strict)
  recommendationMode?: 'flexible' | 'strict'
}

export type RecommendationMode = 'flexible' | 'strict'

export interface ScoredListingMatch extends Listing {
  matchScore: number
  rankingTier: 'gold' | 'silver' | 'bronze' | 'standard'
  scoreBreakdown: {
    budget: number
    distance: number
    amenities: number
    food: number
    room: number
    safety: number
    lifestyle: number
  }
  dimensionDetails: {
    budget: DimensionMetric
    distance: DimensionMetric
    amenities: DimensionMetric
    food: DimensionMetric
    room: DimensionMetric
    safety: DimensionMetric
    lifestyle: DimensionMetric
  }
  confidence: RecommendationConfidence
  matchReasons: string[]
  drawbacks: string[]
  whyRecommended: string[]
  whyRankedLower: string[]
  matchesCount: { matched: number; total: number }
  calculatedTrueCost: number
  calculatedDistance: number
  estimatedCommuteMin: number
  commuteCostMonthly: number
  isHardDistanceExceeded: boolean
  isExactMatch: boolean
  softTradeOffs: string[]
}

export interface WinnerWithExplanation {
  listing: ScoredListingMatch
  explanation: string
}

export interface CategoryWinners {
  bestOverall: WinnerWithExplanation | null
  bestBudget: WinnerWithExplanation | null
  bestCommute: WinnerWithExplanation | null
  bestSafety: WinnerWithExplanation | null
  bestValue: WinnerWithExplanation | null
  bestAllInclusive: WinnerWithExplanation | null
}

export interface LocalityInsight {
  neighbourhood: string
  propertyCount: number
  avgRent: number
  avgTrueCost: number
  avgSafety: number
  avgDistanceKm?: number
  suitabilityScore: number // 0 - 100 based on user's priority weights
  bestFor: string[]
}

// ==========================================
// 2. WEIGHT NORMALIZATION & DNA GENERATION
// ==========================================

export function normalizeWeights(weights: UserPriorityWeights = DEFAULT_PRIORITY_WEIGHTS): NormalizedWeights {
  const safeWeights = {
    budget: Math.max(5, weights.budget || 50),
    distance: Math.max(5, weights.distance || 50),
    amenities: Math.max(5, weights.amenities || 50),
    food: Math.max(5, weights.food || 50),
    room: Math.max(5, weights.room || 50),
    safety: Math.max(5, weights.safety || 50),
    lifestyle: Math.max(5, weights.lifestyle || 35),
  }

  const sum =
    safeWeights.budget +
    safeWeights.distance +
    safeWeights.amenities +
    safeWeights.food +
    safeWeights.room +
    safeWeights.safety +
    safeWeights.lifestyle

  return {
    budget: safeWeights.budget / sum,
    distance: safeWeights.distance / sum,
    amenities: safeWeights.amenities / sum,
    food: safeWeights.food / sum,
    room: safeWeights.room / sum,
    safety: safeWeights.safety / sum,
    lifestyle: safeWeights.lifestyle / sum,
  }
}

export function getImportanceLabel(val: number): 'Critical' | 'Very High' | 'High' | 'Medium' | 'Low' {
  if (val >= 85) return 'Critical'
  if (val >= 70) return 'Very High'
  if (val >= 55) return 'High'
  if (val >= 40) return 'Medium'
  return 'Low'
}

export function generateRentalDNA(weights: UserPriorityWeights = DEFAULT_PRIORITY_WEIGHTS): RentalDNAProfile {
  const b = weights.budget ?? 80
  const d = weights.distance ?? 75
  const s = weights.safety ?? 60
  const a = weights.amenities ?? 70
  const f = weights.food ?? 50

  const budgetSensitivity: 'VERY HIGH' | 'HIGH' | 'MEDIUM' | 'LOW' =
    b >= 85 ? 'VERY HIGH' : b >= 70 ? 'HIGH' : b >= 45 ? 'MEDIUM' : 'LOW'

  const commuteSensitivity: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'FLEXIBLE' =
    d >= 85 ? 'CRITICAL' : d >= 70 ? 'HIGH' : d >= 45 ? 'MODERATE' : 'FLEXIBLE'

  const safetyPriority: 'MAXIMUM' | 'HIGH' | 'STANDARD' =
    s >= 80 ? 'MAXIMUM' : s >= 60 ? 'HIGH' : 'STANDARD'

  const amenitiesPriority: 'LUXURY' | 'BALANCED' | 'ESSENTIALS' =
    a >= 80 ? 'LUXURY' : a >= 55 ? 'BALANCED' : 'ESSENTIALS'

  const foodPriority: 'CRITICAL' | 'PREFERS MEALS' | 'FLEXIBLE' =
    f >= 75 ? 'CRITICAL' : f >= 50 ? 'PREFERS MEALS' : 'FLEXIBLE'

  let archetypeTitle = 'Balanced Urban Renter'
  let narrativeSummary = 'You seek a well-rounded equilibrium between budget, commute distance, and daily comfort.'

  if (d >= 80 && b >= 75) {
    archetypeTitle = 'Transit & Budget Strategist'
    narrativeSummary = 'You prioritize short, fatigue-free commutes and predictable monthly expenses over luxury amenities.'
  } else if (d >= 80 && a >= 75) {
    archetypeTitle = 'Prime Location & Comfort Maximizer'
    narrativeSummary = 'You prioritize living directly adjacent to your campus/office in fully-managed, high-spec coliving.'
  } else if (b >= 80 && a < 60) {
    archetypeTitle = 'High-Value Frugal Optimizer'
    narrativeSummary = 'You prioritize maximizing monthly savings and keep overhead costs strictly under control.'
  } else if (s >= 75 && f >= 70) {
    archetypeTitle = 'Safe & Nourished Student Resident'
    narrativeSummary = 'You prioritize verified neighborhood safety and guaranteed included meals above all else.'
  } else if (a >= 80) {
    archetypeTitle = 'Lifestyle & Modern Coliving Enthusiast'
    narrativeSummary = 'You prioritize private single rooms, high-speed Wi-Fi, air conditioning, and premium furnishings.'
  }

  const rawList = [
    { name: 'Commute Proximity', score: d, color: 'text-teal-500 bg-teal-500/10' },
    { name: 'Budget Envelope', score: b, color: 'text-emerald-500 bg-emerald-500/10' },
    { name: 'Locality Safety', score: s, color: 'text-blue-500 bg-blue-500/10' },
    { name: 'Amenities (AC/Wi-Fi)', score: a, color: 'text-indigo-500 bg-indigo-500/10' },
    { name: 'Food & Meal Plan', score: f, color: 'text-amber-500 bg-amber-500/10' },
  ]

  const topPriorities = rawList
    .sort((x, y) => y.score - x.score)
    .map((item) => ({
      ...item,
      level: getImportanceLabel(item.score),
    }))

  return {
    archetypeTitle,
    narrativeSummary,
    budgetSensitivity,
    commuteSensitivity,
    safetyPriority,
    amenitiesPriority,
    foodPriority,
    topPriorities,
  }
}

// ==========================================
// 3. RECOMMENDATION CONFIDENCE EVALUATOR
// ==========================================

export function evaluateRecommendationConfidence(
  listing: Listing,
  destination: PlaceItem | null = null
): RecommendationConfidence {
  const factors: { label: string; available: boolean }[] = []

  // Factor 1: Verified Rent / Budget
  const hasRent = listing.price != null && !isNaN(listing.price) && listing.price > 0
  factors.push({
    label: hasRent
      ? `Verified rent pricing (₹${listing.price.toLocaleString('en-IN')}/mo)`
      : 'Missing verified rent specification',
    available: Boolean(hasRent),
  })

  // Factor 2: Commute / Geospatial Coordinates
  const hasGps =
    listing.latitude != null &&
    listing.longitude != null &&
    !isNaN(listing.latitude) &&
    !isNaN(listing.longitude)
  let gpsLabel = 'Approximate neighborhood coordinates'
  if (hasGps) {
    if (destination && destination.lat && destination.lng) {
      const { roadKm } = calculateDistanceKm(destination.lat, destination.lng, listing.latitude!, listing.longitude!)
      gpsLabel = `Precise geospatial coordinates verified (${roadKm.toFixed(1)} km commute)`
    } else {
      gpsLabel = `Precise geospatial coordinates verified (${listing.neighbourhood || 'Locality'})`
    }
  }
  factors.push({
    label: gpsLabel,
    available: Boolean(hasGps),
  })

  // Factor 3: Room Configuration
  const hasRoom = Boolean(listing.roomType && listing.roomType.trim().length > 0)
  factors.push({
    label: hasRoom ? `Verified room type (${listing.roomType})` : 'Unspecified room configuration',
    available: hasRoom,
  })

  // Factor 4: Food / Mess Plan
  const hasFoodTerms = listing.foodIncluded !== undefined && listing.foodIncluded !== null
  factors.push({
    label: hasFoodTerms
      ? listing.foodIncluded
        ? 'Bundled meal plan terms verified'
        : 'Self-managed meal allowance applied'
      : 'Unspecified meal terms (default allowance)',
    available: Boolean(hasFoodTerms),
  })

  // Factor 5: Itemized Utilities & Bills
  const hasBillTerms =
    (listing.electricityAvg != null && listing.electricityAvg > 0) ||
    (listing.deposit != null && listing.deposit > 0) ||
    listing.internetIncluded !== undefined
  factors.push({
    label: hasBillTerms ? 'Itemized utilities & internet terms' : 'Regional utility averages applied',
    available: Boolean(hasBillTerms),
  })

  // Factor 6: Neighborhood Safety Rating
  const hasSafety = typeof listing.safetyScore === 'number' && listing.safetyScore > 0
  factors.push({
    label: hasSafety && listing.safetyScore != null
      ? `Verified safety score (${listing.safetyScore.toFixed(1)}/5.0)`
      : 'Default safety baseline',
    available: Boolean(hasSafety),
  })

  // Factor 7: Amenities Specification
  const safeAmenities = normalizeAmenities(listing.amenities)
  const hasRichAmenities = safeAmenities.length >= 3
  factors.push({
    label: hasRichAmenities
      ? `${safeAmenities.length} verified amenities listed`
      : 'Basic or minimal amenity specification',
    available: Boolean(hasRichAmenities),
  })

  // Compute evidence-based confidence across the 7 decision factors:
  // >= 6/7: High Confidence
  // 4 - 5/7: Medium Confidence
  // <= 3/7: Low / Approximate Confidence
  const verifiedCount = factors.filter((f) => f.available).length
  const score = Math.round((verifiedCount / 7) * 100)

  let level: 'HIGH' | 'MEDIUM' | 'LOW' = 'HIGH'
  let label = 'High Confidence'
  let explanation = ''

  if (verifiedCount >= 6) {
    level = 'HIGH'
    label = 'High Confidence'
    explanation = `Strong evidence across ${verifiedCount}/7 decision factors.`
  } else if (verifiedCount >= 4) {
    level = 'MEDIUM'
    label = 'Medium Confidence'
    explanation = `Reliable data for ${verifiedCount}/7 factors; some secondary points use locality averages.`
  } else {
    level = 'LOW'
    label = 'Approximate Confidence'
    explanation = `Important information is missing for ${7 - verifiedCount} decision factors; regional defaults applied.`
  }

  return {
    level,
    score,
    label,
    explanation,
    factors,
  }
}

// ==========================================
// 4. STRICT CONSTRAINTS & PREFERENCE CONFLICT DETECTOR
// ==========================================

export function checkStrictConstraints(
  listing: Listing,
  criteria: AIMatchCriteria
): boolean {
  // 1. Hard Budget Constraint
  if (listing.price > criteria.budget) return false

  // 2. Hard Max Radius Constraint
  if (criteria.destination && listing.latitude != null && listing.longitude != null) {
    const { roadKm } = calculateDistanceKm(
      criteria.destination.lat,
      criteria.destination.lng,
      listing.latitude,
      listing.longitude
    )
    if (roadKm > criteria.maxDistance) return false
  }

  // 3. Hard Room Configuration Constraint
  if (criteria.roomPreference && criteria.roomPreference !== 'all') {
    const room = criteria.roomPreference
    const roomLower = (listing.roomType || '').toLowerCase()
    const titleLower = (listing.title || '').toLowerCase()
    if (!roomLower.includes(room) && !titleLower.includes(room)) {
      if (room === 'flat' && !titleLower.includes('bhk') && !titleLower.includes('flat') && !titleLower.includes('apartment')) {
        return false
      } else if (room !== 'flat') {
        return false
      }
    }
  }

  // 4. Hard Meals / Mess Constraint
  if (criteria.foodPreference === 'included') {
    const safeAmenities = normalizeAmenities(listing.amenities)
    const hasFood = listing.foodIncluded || hasAmenity(safeAmenities, ['food', 'mess', 'meal', 'breakfast', 'dinner'])
    if (!hasFood) return false
  }

  // 5. Hard Mandatory Amenities Constraints
  const safeAmenities = normalizeAmenities(listing.amenities)
  if (criteria.mustHaveAC) {
    if (!hasAmenity(safeAmenities, ['ac', 'air condition', 'air-condition'])) return false
  }
  if (criteria.mustHaveWiFi) {
    if (!listing.internetIncluded && !hasAmenity(safeAmenities, ['wifi', 'wi-fi', 'internet'])) return false
  }
  if (criteria.mustHaveLaundry) {
    if (!hasAmenity(safeAmenities, ['laundry', 'washing machine', 'washer'])) return false
  }

  return true
}

export function detectPreferenceConflicts(
  pool: Listing[],
  criteria: AIMatchCriteria
): PreferenceConflictAnalysis {
  if (!pool || pool.length === 0) {
    return {
      hasConflict: false,
      matchedCount: 0,
      totalPoolCount: 0,
      conflictSeverity: 'none',
      message: '',
      relaxations: [],
    }
  }

  // CRITICAL REQUIREMENT 1 & 3:
  // In Flexible mode, preferences act as priorities rather than absolute exclusions.
  // Never show the conflict banner in Flexible mode.
  if (criteria.recommendationMode !== 'strict') {
    return {
      hasConflict: false,
      matchedCount: pool.length,
      totalPoolCount: pool.length,
      conflictSeverity: 'none',
      message: 'Flexible recommendations enabled.',
      relaxations: [],
    }
  }

  const currentCount = pool.filter((l) => checkStrictConstraints(l, criteria)).length

  // In Strict Mode, conflict is triggered only when 0 or very few (<= 2) properties satisfy all hard constraints
  const hasConflict = currentCount <= 2
  if (!hasConflict) {
    return {
      hasConflict: false,
      matchedCount: currentCount,
      totalPoolCount: pool.length,
      conflictSeverity: 'none',
      message: `${currentCount} properties satisfy all strict requirements.`,
      relaxations: [],
    }
  }

  const relaxations: ConflictRelaxationOption[] = []

  // 1. Expand Radius
  const expandedRadius = criteria.maxDistance <= 3 ? 6 : criteria.maxDistance <= 6 ? 10 : criteria.maxDistance + 4
  const countWithExpandedRadius = pool.filter((l) =>
    checkStrictConstraints(l, { ...criteria, maxDistance: expandedRadius })
  ).length

  if (countWithExpandedRadius > currentCount) {
    relaxations.push({
      type: 'radius',
      label: `Increase radius: ${criteria.maxDistance} km → ${expandedRadius} km`,
      actionLabel: `Expand to ${expandedRadius} km`,
      fromValue: `${criteria.maxDistance} km`,
      toValue: `${expandedRadius} km`,
      currentMatches: currentCount,
      potentialMatches: countWithExpandedRadius,
    })
  }

  // 2. Increase Budget
  const budgetBump = criteria.budget <= 12000 ? 3000 : criteria.budget <= 20000 ? 4000 : 5000
  const relaxedBudget = criteria.budget + budgetBump
  const countWithRelaxedBudget = pool.filter((l) =>
    checkStrictConstraints(l, { ...criteria, budget: relaxedBudget })
  ).length

  if (countWithRelaxedBudget > currentCount) {
    relaxations.push({
      type: 'budget',
      label: `Increase budget: ₹${(criteria.budget / 1000).toFixed(0)}k → ₹${(relaxedBudget / 1000).toFixed(0)}k`,
      actionLabel: `Set Budget ₹${(relaxedBudget / 1000).toFixed(0)}k`,
      fromValue: `₹${(criteria.budget / 1000).toFixed(0)}k`,
      toValue: `₹${(relaxedBudget / 1000).toFixed(0)}k`,
      currentMatches: currentCount,
      potentialMatches: countWithRelaxedBudget,
    })
  }

  // 3. Relax AC
  if (criteria.mustHaveAC) {
    const countWithoutAC = pool.filter((l) =>
      checkStrictConstraints(l, { ...criteria, mustHaveAC: false })
    ).length

    if (countWithoutAC > currentCount) {
      relaxations.push({
        type: 'ac',
        label: 'Allow non-AC properties',
        actionLabel: 'Relax AC',
        fromValue: 'AC Required',
        toValue: 'Optional AC',
        currentMatches: currentCount,
        potentialMatches: countWithoutAC,
      })
    }
  }

  // 4. Relax Food
  if (criteria.foodPreference === 'included') {
    const countWithFlexibleFood = pool.filter((l) =>
      checkStrictConstraints(l, { ...criteria, foodPreference: 'flexible' })
    ).length

    if (countWithFlexibleFood > currentCount) {
      relaxations.push({
        type: 'food',
        label: 'Make food plan flexible (cook/order)',
        actionLabel: 'Flexible Food',
        fromValue: 'Meals Included',
        toValue: 'Flexible',
        currentMatches: currentCount,
        potentialMatches: countWithFlexibleFood,
      })
    }
  }

  // 5. Relax Room
  if (criteria.roomPreference && criteria.roomPreference !== 'all') {
    const countWithAnyRoom = pool.filter((l) =>
      checkStrictConstraints(l, { ...criteria, roomPreference: 'all' })
    ).length

    if (countWithAnyRoom > currentCount) {
      relaxations.push({
        type: 'room',
        label: 'Allow any room sharing (Single / Double / Flat)',
        actionLabel: 'Any Room Type',
        fromValue: criteria.roomPreference,
        toValue: 'all',
        currentMatches: currentCount,
        potentialMatches: countWithAnyRoom,
      })
    }
  }

  const severity: 'moderate' | 'critical' = currentCount === 0 ? 'critical' : 'moderate'
  const message =
    currentCount === 0
      ? '0 properties satisfy all selected strict requirements.'
      : `${currentCount} ${currentCount === 1 ? 'property satisfies' : 'properties satisfy'} all strict requirements.`

  return {
    hasConflict: true,
    matchedCount: currentCount,
    totalPoolCount: pool.length,
    conflictSeverity: severity,
    message,
    relaxations: relaxations.slice(0, 3),
  }
}

// ==========================================
// 5. SMART TRADE-OFF ADVISOR
// ==========================================

export function computeSmartTradeOff(matches: ScoredListingMatch[]): SmartTradeOff | null {
  if (!matches || matches.length < 2) return null

  const top = matches[0]

  for (let i = 1; i < Math.min(6, matches.length); i++) {
    const candidate = matches[i]

    // Scenario A: Candidate has slightly higher rent, but LOWER True Cost
    if (candidate.price > top.price && candidate.calculatedTrueCost < top.calculatedTrueCost) {
      const rentDiff = candidate.price - top.price
      const netMonthlyAdvantage = top.calculatedTrueCost - candidate.calculatedTrueCost
      const netAnnualAdvantage = netMonthlyAdvantage * 12
      const commuteDiff = candidate.commuteCostMonthly - top.commuteCostMonthly
      const foodDiff = (candidate.foodIncluded ? 0 : 3500) - (top.foodIncluded ? 0 : 3500)
      const commuteTimeSaved = Math.max(0, top.estimatedCommuteMin - candidate.estimatedCommuteMin)

      return {
        hasTradeOff: true,
        targetListing: top,
        comparisonListing: candidate,
        rentDifference: rentDiff,
        commuteDifference: commuteDiff,
        foodDifference: foodDiff,
        netMonthlyAdvantage,
        netAnnualAdvantage,
        commuteTimeSavedMin: commuteTimeSaved,
        headline: `Best Practical Alternative: ${candidate.title}`,
        recommendationNarrative: `Accepting +₹${rentDiff.toLocaleString()}/mo higher rent may reduce your overall monthly True Cost by ₹${netMonthlyAdvantage.toLocaleString()}/month (₹${netAnnualAdvantage.toLocaleString()}/year) due to shorter transit and bundled meals.`,
      }
    }

    // Scenario B: Candidate is closer (< 1.5 km vs > 3 km) with modest price delta
    if (top.calculatedDistance > 2.8 && candidate.calculatedDistance <= 1.5 && Math.abs(candidate.price - top.price) <= 2000) {
      const rentDiff = candidate.price - top.price
      const commuteSavings = Math.max(400, top.commuteCostMonthly - candidate.commuteCostMonthly)
      const timeSavedMin = Math.max(8, top.estimatedCommuteMin - candidate.estimatedCommuteMin)
      const netMonthlyAdvantage = Math.round(commuteSavings - rentDiff)

      return {
        hasTradeOff: true,
        targetListing: top,
        comparisonListing: candidate,
        rentDifference: rentDiff,
        commuteDifference: -commuteSavings,
        foodDifference: 0,
        netMonthlyAdvantage: Math.max(400, netMonthlyAdvantage),
        netAnnualAdvantage: Math.max(4800, netMonthlyAdvantage * 12),
        commuteTimeSavedMin: timeSavedMin,
        headline: `Proximity Alternative: ${candidate.title}`,
        recommendationNarrative: `Living ${candidate.calculatedDistance.toFixed(1)} km away (${timeSavedMin} mins saved daily) offsets the ₹${Math.abs(rentDiff).toLocaleString()} rent difference through reduced daily transit expenses.`,
      }
    }
  }

  return null
}

// ==========================================
// 6. RANKING MOVEMENT TRACKER
// ==========================================

export function computeRankingChanges(
  previousMatches: ScoredListingMatch[],
  currentMatches: ScoredListingMatch[],
  weightsOrDimension?: string | UserPriorityWeights
): RankingMovement[] {
  if (!previousMatches || !currentMatches || previousMatches.length === 0 || currentMatches.length === 0) {
    return []
  }

  let modifiedDimension: string | undefined =
    typeof weightsOrDimension === 'string' ? weightsOrDimension : undefined
  if (!modifiedDimension && typeof weightsOrDimension === 'object' && weightsOrDimension !== null) {
    const sorted = Object.entries(weightsOrDimension).sort((a, b) => b[1] - a[1])
    if (sorted[0]) {
      modifiedDimension = sorted[0][0]
    }
  }

  const prevMap = new Map<number, number>()
  previousMatches.forEach((m, idx) => prevMap.set(m.id, idx + 1))

  const movements: RankingMovement[] = []

  currentMatches.slice(0, 10).forEach((curr, currIdx) => {
    const newRank = currIdx + 1
    const oldRank = prevMap.get(curr.id)
    if (oldRank != null && oldRank !== newRank) {
      const rankChange = oldRank - newRank
      const direction: 'up' | 'down' = rankChange > 0 ? 'up' : 'down'

      let reason = ''
      if (direction === 'up') {
        if (modifiedDimension === 'distance') {
          reason = `Moved upward because its ${curr.calculatedDistance.toFixed(1)} km commute aligns more strongly with your increased Commute priority.`
        } else if (modifiedDimension === 'budget') {
          reason = `Moved upward due to its lower True Cost (₹${curr.calculatedTrueCost.toLocaleString()}/mo) aligning with higher Budget priority.`
        } else if (modifiedDimension === 'safety') {
          reason = `Moved upward due to its verified ${curr.safetyScore?.toFixed(1)}/5.0 safety score.`
        } else {
          reason = `Gained rank advantage based on your updated priority distribution.`
        }
      } else {
        reason = `Adjusted lower as other properties matched your updated priority emphasis more closely.`
      }

      movements.push({
        listingId: curr.id,
        title: curr.title,
        oldRank,
        newRank,
        rankChange,
        direction,
        reason,
      })
    }
  })

  return movements.sort((a, b) => Math.abs(b.rankChange) - Math.abs(a.rankChange)).slice(0, 3)
}

// ==========================================
// 7. GEOSPATIAL & COMMUTE METRICS
// ==========================================

export function calculateDistanceKm(
  lat1?: number | null,
  lon1?: number | null,
  lat2?: number | null,
  lon2?: number | null
): { straightKm: number; roadKm: number } {
  if (lat1 == null || lon1 == null || lat2 == null || lon2 == null) {
    return { straightKm: 4.0, roadKm: 5.2 }
  }

  const R = 6371.0
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(Math.max(0, a)), Math.sqrt(Math.max(0, 1 - a)))
  const straightKm = R * c
  const roadKm = Math.max(0.3, straightKm * 1.3)
  return { straightKm, roadKm }
}

export function calculateCommuteMetrics(
  distanceKm: number,
  mode: string
): { commuteMin: number; monthlyCost: number } {
  const dist = Math.max(0.2, distanceKm || 3.0)

  switch (mode) {
    case 'walk': {
      const commuteMin = Math.max(3, Math.round((dist / 4.5) * 60))
      return { commuteMin, monthlyCost: 0 }
    }
    case 'bike': {
      const commuteMin = Math.max(4, Math.round((dist / 26.0) * 60) + 3)
      const monthlyCost = Math.max(500, Math.round(dist * 4.2 * 2 * 26))
      return { commuteMin, monthlyCost }
    }
    case 'bus': {
      const commuteMin = Math.max(8, Math.round((dist / 18.0) * 60) + 6)
      const monthlyCost = Math.min(1000, Math.max(400, Math.round(dist * 1.8 * 2 * 24)))
      return { commuteMin, monthlyCost }
    }
    case 'cab': {
      const commuteMin = Math.max(6, Math.round((dist / 22.0) * 60) + 4)
      const monthlyCost = Math.max(1500, Math.round(dist * 11 * 2 * 22))
      return { commuteMin, monthlyCost }
    }
    case 'metro':
    default: {
      const commuteMin = Math.max(5, Math.round((dist / 30.0) * 60) + 5)
      const monthlyCost = Math.min(1800, Math.max(600, Math.round(dist * 2.8 * 2 * 24)))
      return { commuteMin, monthlyCost }
    }
  }
}

// ==========================================
// 8. EVALUATION & SCORING ALGORITHM
// ==========================================

export function evaluateListingMatch(
  listing: Listing,
  criteria: AIMatchCriteria
): ScoredListingMatch {
  const matchReasons: string[] = []
  const drawbacks: string[] = []
  const whyRecommended: string[] = []
  const whyRankedLower: string[] = []

  const weightsInput = criteria.userWeights || DEFAULT_PRIORITY_WEIGHTS
  const isPersonalized = criteria.isPersonalizedMode ?? false
  const normWeights = isPersonalized
    ? normalizeWeights(weightsInput)
    : {
        budget: 0.25,
        distance: 0.20,
        amenities: 0.18,
        food: 0.12,
        room: 0.10,
        safety: 0.08,
        lifestyle: 0.07,
      }

  const safeAmenities = normalizeAmenities(listing?.amenities)

  // 1. Distance & Commute Analysis
  let calculatedDistance = 3.5
  let isHardDistanceExceeded = false

  if (criteria.destination && listing?.latitude != null && listing?.longitude != null) {
    const { roadKm } = calculateDistanceKm(
      criteria.destination.lat,
      criteria.destination.lng,
      listing.latitude,
      listing.longitude
    )
    calculatedDistance = roadKm
    if (calculatedDistance > (criteria.maxDistance || 10)) {
      isHardDistanceExceeded = true
    }
  }

  const { commuteMin, monthlyCost: commuteCostMonthly } = calculateCommuteMetrics(
    calculatedDistance,
    criteria.transportMode || 'metro'
  )

  // 2. True Cost Calculation
  const foodCostMonthly = listing?.foodIncluded
    ? 0
    : (listing?.foodAvg || (criteria.foodPreference === 'included' ? 4000 : 3500))
  const electricityCost = listing?.electricityAvg || 900
  const internetCost = listing?.internetIncluded ? 0 : (listing?.internetAvg || 600)

  const calculatedTrueCost = calculateEstimatedTrueCost(
    listing?.price || 15000,
    electricityCost,
    foodCostMonthly,
    internetCost,
    commuteCostMonthly,
    listing?.foodIncluded || false,
    listing?.internetIncluded || false
  )

  // 3. Scoring Dimensions (0 - 100)
  let criteriaMatchedCount = 0
  const totalCriteriaTracked = 7

  // A. Budget / True Cost
  let budgetScore = 100
  const userBudget = criteria.budget || 20000

  if (calculatedTrueCost <= userBudget) {
    budgetScore = 100
    criteriaMatchedCount++
    matchReasons.push(`Within your ${formatCurrency(userBudget)}/mo budget envelope (${formatCurrency(calculatedTrueCost)}/mo True Cost)`)
    whyRecommended.push(`✓ ${formatCurrency(calculatedTrueCost)} True Cost is comfortably under your budget`)
  } else if (calculatedTrueCost <= userBudget * 1.08) {
    budgetScore = 80
    matchReasons.push(`Close to target budget (${formatCurrency(calculatedTrueCost)}/mo True Cost)`)
    drawbacks.push(`True Cost exceeds target budget by ${formatCurrency(calculatedTrueCost - userBudget)}/month`)
    whyRankedLower.push(`✕ True Cost is slightly over preferred budget by ${formatCurrency(calculatedTrueCost - userBudget)}/mo`)
  } else if (calculatedTrueCost <= userBudget * 1.20) {
    budgetScore = 50
    drawbacks.push(`True Cost exceeds monthly budget by ${formatCurrency(calculatedTrueCost - userBudget)}/month`)
    whyRankedLower.push(`✕ ₹${Math.round(calculatedTrueCost - userBudget).toLocaleString()} above your preferred True Cost envelope`)
  } else {
    budgetScore = Math.max(10, Math.round(100 - ((calculatedTrueCost - userBudget) / userBudget) * 140))
    drawbacks.push(`Substantially over budget envelope (${formatCurrency(calculatedTrueCost)}/month True Cost)`)
    whyRankedLower.push(`✕ Significantly over budget envelope (+₹${Math.round(calculatedTrueCost - userBudget).toLocaleString()}/mo)`)
  }

  // B. Distance / Commute (Deterministic Monotonic Geodesic Decay)
  let distanceScore = 100
  if (criteria.destination) {
    const maxD = criteria.maxDistance || 8
    // Geodesic Decay Model:
    // 1. Prime Proximity (<= 1.0 km): 100/100 (Effortless walking)
    // 2. Intra-Radius Decay (1.0 km < d <= maxD): Monotonic linear decay from 100 down to 70
    //    Formula: 100 - ((d - 1.0) / (maxD - 1.0)) * 30
    // 3. Extra-Radius Decay (maxD < d <= maxEffectiveD, where maxEffectiveD = maxD * 1.75):
    //    Monotonic linear decay from 70 down to 0
    //    Formula: 70 - ((d - maxD) / (maxEffectiveD - maxD)) * 70
    // 4. Beyond Effective Radius: 0/100
    if (calculatedDistance <= 1.0) {
      distanceScore = 100
      criteriaMatchedCount++
      matchReasons.push(`Prime proximity: ${calculatedDistance.toFixed(1)} km from ${criteria.destination.name}`)
      whyRecommended.push(`✓ Only ${calculatedDistance.toFixed(1)} km from ${criteria.destination.name} (~${commuteMin} min ${criteria.transportMode})`)
    } else if (calculatedDistance <= maxD) {
      const ratio = (calculatedDistance - 1.0) / Math.max(0.5, maxD - 1.0)
      distanceScore = Math.max(70, Math.round(100 - ratio * 30))
      criteriaMatchedCount++
      matchReasons.push(`${calculatedDistance.toFixed(1)} km commute to ${criteria.destination.name}`)
      whyRecommended.push(`✓ Manageable ${calculatedDistance.toFixed(1)} km commute within your ${maxD} km radius`)
    } else {
      const maxEffectiveD = maxD * 1.75
      if (calculatedDistance <= maxEffectiveD) {
        const ratio = (calculatedDistance - maxD) / Math.max(0.5, maxEffectiveD - maxD)
        distanceScore = Math.max(0, Math.round(70 - ratio * 70))
        drawbacks.push(`Beyond target radius (${calculatedDistance.toFixed(1)} km vs ${maxD} km limit)`)
        whyRankedLower.push(`✕ Commute distance (${calculatedDistance.toFixed(1)} km) exceeds preferred ${maxD} km threshold`)
      } else {
        distanceScore = 0
        drawbacks.push(`Far outside commute radius (${calculatedDistance.toFixed(1)} km)`)
        whyRankedLower.push(`✕ Far outside commute radius (${calculatedDistance.toFixed(1)} km)`)
      }
    }
  } else {
    distanceScore = 85
    criteriaMatchedCount++
  }

  // C. Amenities
  let amenitiesScore = 100
  let missingRequiredCount = 0

  if (criteria.mustHaveWiFi) {
    const hasWiFi = listing?.internetIncluded || hasAmenity(safeAmenities, ['wifi', 'wi-fi', 'internet', 'broadband'])
    if (hasWiFi) {
      matchReasons.push('High-speed Wi-Fi internet included')
      whyRecommended.push('✓ High-speed broadband included')
    } else {
      missingRequiredCount++
      drawbacks.push('High-speed Wi-Fi not equipped')
      whyRankedLower.push('✕ Wi-Fi internet not included')
    }
  }

  if (criteria.mustHaveAC) {
    const hasAC = hasAmenity(safeAmenities, ['ac', 'air condition', 'air-condition'])
    if (hasAC) {
      matchReasons.push('Air conditioning (AC) equipped')
      whyRecommended.push('✓ Air conditioning (AC) equipped')
    } else {
      missingRequiredCount++
      drawbacks.push('Air Conditioning (AC) not available')
      whyRankedLower.push('✕ Air Conditioning (AC) missing')
    }
  }

  if (criteria.mustHaveLaundry) {
    const hasLaundry = hasAmenity(safeAmenities, ['laundry', 'washing', 'housekeeping', 'cleaning'])
    if (hasLaundry) {
      matchReasons.push('Laundry / housekeeping facilities available')
    } else {
      missingRequiredCount++
      drawbacks.push('Dedicated laundry service not included')
    }
  }

  if (missingRequiredCount === 0) {
    amenitiesScore = 100
    criteriaMatchedCount++
  } else if (missingRequiredCount === 1) {
    amenitiesScore = 45
  } else {
    amenitiesScore = 15
  }

  // D. Food Preference
  let foodScore = 100
  if (criteria.foodPreference === 'included') {
    const hasFood = listing?.foodIncluded || hasAmenity(safeAmenities, ['food', 'mess', 'meal', 'breakfast', 'dinner'])
    if (hasFood) {
      foodScore = 100
      criteriaMatchedCount++
      matchReasons.push('Daily meals/mess included in rent with zero extra food bills')
      whyRecommended.push('✓ 3 daily meals included in rent (saves ₹4,000/mo)')
    } else {
      foodScore = 30
      drawbacks.push('Food/mess not included in rent (~₹4,000/mo extra for meals)')
      whyRankedLower.push('△ Food not bundled in rent (~₹4,000/mo extra required)')
    }
  } else {
    foodScore = 100
    criteriaMatchedCount++
    if (listing?.foodIncluded) {
      matchReasons.push('Includes complimentary food service')
      whyRecommended.push('✓ Bonus: Food service included')
    }
  }

  // E. Room Preference
  let roomScore = 100
  if (criteria.roomPreference && criteria.roomPreference !== 'all') {
    const listingRoom = (listing?.roomType || '').toLowerCase()
    const titleLower = (listing?.title || '').toLowerCase()
    const pref = criteria.roomPreference.toLowerCase()

    if (listingRoom.includes(pref) || pref.includes(listingRoom)) {
      roomScore = 100
      criteriaMatchedCount++
      matchReasons.push(`Exact ${criteria.roomPreference} room configuration match`)
      whyRecommended.push(`✓ Matches your preferred ${criteria.roomPreference} room layout`)
    } else if (
      pref === 'flat' &&
      (listingRoom.includes('flat') ||
        titleLower.includes('bhk') ||
        titleLower.includes('flat') ||
        titleLower.includes('apartment'))
    ) {
      roomScore = 95
      criteriaMatchedCount++
      matchReasons.push('Spacious full apartment / flat matching your preference')
    } else if (pref === 'single' && (listingRoom.includes('1rk') || titleLower.includes('studio'))) {
      roomScore = 80
      criteriaMatchedCount++
    } else {
      roomScore = 40
      drawbacks.push(`${listing?.roomType ? `${listing.roomType} room` : 'Rental unit'} (vs ${criteria.roomPreference} preferred)`)
      whyRankedLower.push(`△ Room configuration is ${listing?.roomType || 'shared'} instead of ${criteria.roomPreference}`)
    }
  } else {
    criteriaMatchedCount++
  }

  // F. Safety
  const safetyVal = listing?.safetyScore || 4.2
  const safetyScore = Math.min(100, Math.round((safetyVal / 5.0) * 100))
  if (safetyVal >= 4.5) {
    criteriaMatchedCount++
    matchReasons.push(`Top-tier verified locality safety score (${safetyVal.toFixed(1)}/5.0)`)
    whyRecommended.push(`✓ Exceptional verified safety rating (${safetyVal.toFixed(1)}/5.0)`)
  } else if (safetyVal >= 4.0) {
    criteriaMatchedCount++
    matchReasons.push(`Verified safe locality (${safetyVal.toFixed(1)}/5.0)`)
  }

  // G. Lifestyle
  let lifestyleScore = 90
  if (criteria.transportMode === 'walk') {
    if (calculatedDistance <= 1.5) {
      lifestyleScore = 100
      matchReasons.push(`Effortless ~${commuteMin} min walking commute`)
    } else if (calculatedDistance <= 3.0) {
      lifestyleScore = 60
      drawbacks.push(`~${commuteMin} min walk is longer than ideal for daily transit`)
    } else {
      lifestyleScore = 20
      drawbacks.push(`Not walkable (${calculatedDistance.toFixed(1)} km) — alternative transit recommended`)
    }
  } else if (criteria.transportMode === 'metro') {
    if (calculatedDistance <= 10.0) {
      lifestyleScore = 95
      matchReasons.push(`Fast ~${commuteMin} min metro/rapid transit commute`)
    } else {
      lifestyleScore = 65
    }
  } else if (criteria.transportMode === 'bike') {
    if (calculatedDistance <= 12.0) {
      lifestyleScore = 95
      matchReasons.push(`Convenient ~${commuteMin} min two-wheeler commute`)
    } else {
      lifestyleScore = 60
    }
  }

  // 4. Weighted Composite Score
  let rawScore =
    budgetScore * normWeights.budget +
    distanceScore * normWeights.distance +
    amenitiesScore * normWeights.amenities +
    foodScore * normWeights.food +
    roomScore * normWeights.room +
    safetyScore * normWeights.safety +
    lifestyleScore * normWeights.lifestyle

  // Pure Multi-Criteria Decision Model (MCDA): FinalScore = Σ(weight_i × factorScore_i)
  const finalMatchScore = Math.min(100, Math.max(0, Math.round(rawScore)))

  let rankingTier: 'gold' | 'silver' | 'bronze' | 'standard' = 'standard'
  if (finalMatchScore >= 85) rankingTier = 'gold'
  else if (finalMatchScore >= 72) rankingTier = 'silver'
  else if (finalMatchScore >= 55) rankingTier = 'bronze'

  // Dimension details with exact mathematical contribution
  const dimensionDetails = {
    budget: {
      score: Math.round(budgetScore),
      weightPct: Math.round(normWeights.budget * 100),
      contribution: Number((budgetScore * normWeights.budget).toFixed(1)),
      importance: getImportanceLabel(weightsInput.budget),
      label: 'Budget & True Cost',
    },
    distance: {
      score: Math.round(distanceScore),
      weightPct: Math.round(normWeights.distance * 100),
      contribution: Number((distanceScore * normWeights.distance).toFixed(1)),
      importance: getImportanceLabel(weightsInput.distance),
      label: 'Commute & Proximity',
    },
    amenities: {
      score: Math.round(amenitiesScore),
      weightPct: Math.round(normWeights.amenities * 100),
      contribution: Number((amenitiesScore * normWeights.amenities).toFixed(1)),
      importance: getImportanceLabel(weightsInput.amenities),
      label: 'Key Amenities (AC/Wi-Fi)',
    },
    food: {
      score: Math.round(foodScore),
      weightPct: Math.round(normWeights.food * 100),
      contribution: Number((foodScore * normWeights.food).toFixed(1)),
      importance: getImportanceLabel(weightsInput.food),
      label: 'Meals & Food Service',
    },
    room: {
      score: Math.round(roomScore),
      weightPct: Math.round(normWeights.room * 100),
      contribution: Number((roomScore * normWeights.room).toFixed(1)),
      importance: getImportanceLabel(weightsInput.room),
      label: 'Room Configuration',
    },
    safety: {
      score: Math.round(safetyScore),
      weightPct: Math.round(normWeights.safety * 100),
      contribution: Number((safetyScore * normWeights.safety).toFixed(1)),
      importance: getImportanceLabel(weightsInput.safety),
      label: 'Locality Safety',
    },
    lifestyle: {
      score: Math.round(lifestyleScore),
      weightPct: Math.round(normWeights.lifestyle * 100),
      contribution: Number((lifestyleScore * normWeights.lifestyle).toFixed(1)),
      importance: getImportanceLabel(weightsInput.lifestyle),
      label: 'Transit Lifestyle',
    },
  }

  // Information completeness & confidence
  const confidence = evaluateRecommendationConfidence(listing, criteria.destination)

  // 5. Soft Trade-offs (for Flexible mode explainability)
  const softTradeOffs: string[] = []
  if (listing.price > criteria.budget) {
    const delta = listing.price - criteria.budget
    softTradeOffs.push(`₹${delta.toLocaleString('en-IN')} above preferred budget`)
  }
  if (criteria.destination && calculatedDistance > criteria.maxDistance) {
    const distDelta = calculatedDistance - criteria.maxDistance
    softTradeOffs.push(`${distDelta.toFixed(1)} km beyond target radius`)
  }
  if (criteria.mustHaveAC && !hasAmenity(safeAmenities, ['ac', 'air condition', 'air-condition'])) {
    softTradeOffs.push('Air conditioning not listed')
  }
  if (criteria.mustHaveWiFi && !listing.internetIncluded && !hasAmenity(safeAmenities, ['wifi', 'wi-fi', 'internet'])) {
    softTradeOffs.push('Wi-Fi not included')
  }
  if (criteria.mustHaveLaundry && !hasAmenity(safeAmenities, ['laundry', 'washing machine', 'washer'])) {
    softTradeOffs.push('Laundry facility not listed')
  }
  if (criteria.foodPreference === 'included' && !listing.foodIncluded && !hasAmenity(safeAmenities, ['food', 'mess', 'meal', 'breakfast', 'dinner'])) {
    softTradeOffs.push('Meals not bundled (self-managed mess)')
  }
  if (criteria.roomPreference && criteria.roomPreference !== 'all') {
    const pref = criteria.roomPreference
    const listingRoom = (listing.roomType || '').toLowerCase()
    const titleL = (listing.title || '').toLowerCase()
    const matchesRoom =
      listingRoom.includes(pref) ||
      titleL.includes(pref) ||
      (pref === 'flat' && (titleL.includes('bhk') || titleL.includes('flat') || titleL.includes('apartment')))
    if (!matchesRoom) {
      softTradeOffs.push(`Different room config (${listing.roomType || 'shared'})`)
    }
  }
  const isExactMatch = softTradeOffs.length === 0

  return {
    ...listing,
    amenities: safeAmenities,
    matchScore: finalMatchScore,
    rankingTier,
    scoreBreakdown: {
      budget: Math.round(budgetScore),
      distance: Math.round(distanceScore),
      amenities: Math.round(amenitiesScore),
      food: Math.round(foodScore),
      room: Math.round(roomScore),
      safety: Math.round(safetyScore),
      lifestyle: Math.round(lifestyleScore),
    },
    dimensionDetails,
    confidence,
    matchReasons: matchReasons.slice(0, 5),
    drawbacks: drawbacks.slice(0, 3),
    whyRecommended: whyRecommended.length > 0 ? whyRecommended.slice(0, 4) : ['✓ Well-rounded match across all baseline priorities'],
    whyRankedLower: whyRankedLower.length > 0 ? whyRankedLower.slice(0, 3) : ['Trade-offs in distance or unbundled utility expenses'],
    matchesCount: { matched: Math.min(totalCriteriaTracked, criteriaMatchedCount), total: totalCriteriaTracked },
    calculatedTrueCost,
    calculatedDistance,
    estimatedCommuteMin: commuteMin,
    commuteCostMonthly,
    isHardDistanceExceeded,
    isExactMatch,
    softTradeOffs,
  }
}

// ==========================================
// 9. RANKING & CATEGORY WINNERS
// ==========================================

export function rankListingsByMatch(
  listings: Listing[],
  criteria: AIMatchCriteria
): ScoredListingMatch[] {
  if (!listings || !Array.isArray(listings)) return []

  const isStrict = criteria.recommendationMode === 'strict'

  let candidates = listings
  if (isStrict) {
    // In Strict mode, strictly exclude properties violating any hard constraint
    candidates = listings.filter((l) => checkStrictConstraints(l, criteria))
  } else if (criteria.destination && criteria.destination.lat != null && criteria.destination.lng != null) {
    // In Flexible mode, enforce geographic validity:
    // Exclude properties beyond effective radius (max 1.75x requested radius, capped at 30 km).
    // A property in another city or state must never be recommended.
    const effectiveRadius = Math.min(30, Math.max(10, (criteria.maxDistance || 8) * 1.75))
    candidates = listings.filter((l) => {
      if (l.latitude == null || l.longitude == null) return false
      const { roadKm } = calculateDistanceKm(
        criteria.destination!.lat,
        criteria.destination!.lng,
        l.latitude,
        l.longitude
      )
      return roadKm <= effectiveRadius
    })
  }

  return candidates
    .map((l) => evaluateListingMatch(l, criteria))
    .sort((a, b) => {
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore
      }
      return a.calculatedTrueCost - b.calculatedTrueCost
    })
}

export function computeCategoryWinners(matches: ScoredListingMatch[]): CategoryWinners {
  if (!matches || matches.length === 0) {
    return {
      bestOverall: null,
      bestBudget: null,
      bestCommute: null,
      bestSafety: null,
      bestValue: null,
      bestAllInclusive: null,
    }
  }

  // 1. Best Overall Match
  const bestOverall = matches[0]
    ? {
        listing: matches[0],
        explanation: 'Top composite score across your active preferences.',
      }
    : null

  // 2. Best Budget Choice
  const viable = matches.filter((m) => m.matchScore >= 50)
  const budgetPool = viable.length > 0 ? viable : matches
  const sortedBudget = [...budgetPool].sort((a, b) => a.calculatedTrueCost - b.calculatedTrueCost)[0]
  const bestBudget = sortedBudget
    ? {
        listing: sortedBudget,
        explanation: 'Lowest estimated True Cost among your eligible options.',
      }
    : null

  // 3. Best Commute
  const sortedCommute = [...matches].sort((a, b) => a.calculatedDistance - b.calculatedDistance)[0]
  const bestCommute = sortedCommute
    ? {
        listing: sortedCommute,
        explanation: 'Closest suitable property to your selected destination.',
      }
    : null

  // 4. Best Safety
  const sortedSafety = [...matches].sort((a, b) => (b.safetyScore || 0) - (a.safetyScore || 0))[0]
  const bestSafety = sortedSafety
    ? {
        listing: sortedSafety,
        explanation: 'Highest available safety score among eligible properties.',
      }
    : null

  // 5. Best Value
  const sortedValue = [...matches].sort((a, b) => {
    const effA = (a.matchScore * 1000) / Math.max(1, a.calculatedTrueCost)
    const effB = (b.matchScore * 1000) / Math.max(1, b.calculatedTrueCost)
    return effB - effA
  })[0]
  const bestValue = sortedValue
    ? {
        listing: sortedValue,
        explanation: 'Strong balance between quality, cost and preferences.',
      }
    : null

  // 6. Best All-Inclusive
  const allInclusivePool = matches.filter((m) => m.foodIncluded && m.internetIncluded)
  const sortedAllInc = allInclusivePool.length > 0 ? allInclusivePool[0] : matches.find((m) => m.foodIncluded) || null
  const bestAllInclusive = sortedAllInc
    ? {
        listing: sortedAllInc,
        explanation: 'Zero variable food or internet bills with bundled meals & broadband.',
      }
    : null

  return {
    bestOverall,
    bestBudget,
    bestCommute,
    bestSafety,
    bestValue,
    bestAllInclusive,
  }
}

// ==========================================
// 10. LOCALITY INTELLIGENCE
// ==========================================

export function computeLocalityInsights(
  listings: Listing[],
  weights: UserPriorityWeights = DEFAULT_PRIORITY_WEIGHTS,
  destination: PlaceItem | null = null
): LocalityInsight[] {
  if (!listings || listings.length === 0) return []

  const groups: Record<string, Listing[]> = {}

  for (const l of listings) {
    const rawHood = l.neighbourhood?.trim()
    if (!rawHood || rawHood.length < 2 || rawHood.toLowerCase() === 'city area') continue
    if (!groups[rawHood]) groups[rawHood] = []
    groups[rawHood].push(l)
  }

  const normWeights = normalizeWeights(weights)
  const insights: LocalityInsight[] = []

  for (const [hood, items] of Object.entries(groups)) {
    if (items.length === 0) continue

    const propertyCount = items.length
    const totalRent = items.reduce((acc, it) => acc + (it.price || 0), 0)
    const avgRent = Math.round(totalRent / propertyCount)

    const totalSafety = items.reduce((acc, it) => acc + (it.safetyScore || 4.2), 0)
    const avgSafety = Number((totalSafety / propertyCount).toFixed(1))

    let totalDist = 0
    let distCount = 0
    for (const it of items) {
      if (destination && it.latitude && it.longitude) {
        const { roadKm } = calculateDistanceKm(destination.lat, destination.lng, it.latitude, it.longitude)
        totalDist += roadKm
        distCount++
      }
    }
    const avgDist = distCount > 0 ? Number((totalDist / distCount).toFixed(1)) : undefined

    const avgFood = items.filter((it) => it.foodIncluded).length > propertyCount / 2 ? 0 : 3500
    const avgCommute = avgDist ? Math.min(1800, Math.round(avgDist * 2.8 * 2 * 24)) : 1200
    const avgTrueCost = avgRent + 1000 + avgFood + 600 + avgCommute

    const bestFor: string[] = []
    if (avgRent <= 12000) bestFor.push('Budget Seekers')
    if (avgDist && avgDist <= 2.5) bestFor.push('Minimal Commute')
    if (avgSafety >= 4.6) bestFor.push('High Safety & Families')
    if (items.some((it) => it.foodIncluded)) bestFor.push('Managed Food & Coliving')
    if (bestFor.length === 0) bestFor.push('Students & Tech Professionals')

    const budgetScore = Math.max(20, Math.min(100, Math.round(100 - (avgTrueCost - 12000) * 0.003)))
    const distScore = avgDist ? Math.max(10, Math.min(100, Math.round(100 - (avgDist - 1.0) * 8))) : 75
    const safetyScore = Math.min(100, Math.round((avgSafety / 5.0) * 100))

    const suitabilityScore = Math.min(
      99,
      Math.max(
        25,
        Math.round(
          budgetScore * (normWeights.budget + normWeights.food * 0.5) +
            distScore * (normWeights.distance + normWeights.lifestyle * 0.5) +
            safetyScore * normWeights.safety +
            85 * (normWeights.amenities + normWeights.room)
        )
      )
    )

    insights.push({
      neighbourhood: hood,
      propertyCount,
      avgRent,
      avgTrueCost,
      avgSafety,
      avgDistanceKm: avgDist,
      suitabilityScore,
      bestFor: bestFor.slice(0, 3),
    })
  }

  return insights.sort((a, b) => b.suitabilityScore - a.suitabilityScore).slice(0, 8)
}
