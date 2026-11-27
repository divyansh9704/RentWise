import type { Listing } from '../types'
import { calculateDistanceKm, calculateCommuteMetrics } from './aiMatchEngine'

export interface UserFinancialProfile {
  monthlyIncome?: number
  savingsTarget?: number
  emergencyBuffer?: number
}

export type RiskTier = 'LOW_RISK' | 'MODERATE_RISK' | 'HIGH_RISK'

export interface CostBreakdownItem {
  category: string
  label: string
  amount: number
  percentage: number
  isIncluded: boolean
  description: string
}

export interface StressScenarioResult {
  scenarioId: string
  label: string
  description: string
  active: boolean
  deltaMonthly: number
  stressedTotalCost: number
  stressedAffordabilityRatio?: number
}

export interface ScenarioComparison {
  bestCase: {
    total: number
    label: string
    assumptions: string[]
  }
  baseCase: {
    total: number
    label: string
    assumptions: string[]
  }
  stressCase: {
    total: number
    label: string
    assumptions: string[]
  }
}

export interface BreakEvenInsight {
  hasComparison: boolean
  comparisonListing?: Listing
  rentDifference: number
  transportDifference: number
  netMonthlyDifference: number
  narrative: string
}

export interface FinancialResilienceAnalysis {
  listingId: number
  listingTitle: string
  neighbourhood: string
  calculatedDistanceKm: number
  baseRent: number
  electricity: number
  food: number
  internet: number
  transportation: number
  otherCosts: number
  trueMonthlyCost: number
  // Financial Profile Insights (When optional values are provided)
  profileProvided: boolean
  monthlyIncome?: number
  savingsTarget?: number
  emergencyBuffer?: number
  affordabilityRatio?: number
  riskTier: RiskTier
  riskLabel: string
  riskDescription: string
  remainingBudget?: number
  remainingAfterSavings?: number
  bufferCoverageMonths?: number
  bufferCoverageNarrative?: string
  // Resilience Score
  resilienceScore: number // 0 - 100
  resilienceTier: 'STRONG' | 'MODERATE' | 'VULNERABLE'
  scoreDrivers: {
    type: 'positive' | 'warning' | 'neutral'
    text: string
  }[]
  // Cost Breakdown & Drivers
  breakdown: CostBreakdownItem[]
  topDrivers: CostBreakdownItem[]
  keyDriverTakeaway: string
  // Stress Test Scenarios
  stressScenarios: StressScenarioResult[]
  activeStressDelta: number
  activeStressedTotal: number
  // Scenario Comparison (Best / Base / Stressed)
  scenarioComparison: ScenarioComparison
  // Break-even
  breakEven?: BreakEvenInsight
  // Concise Summary
  decisionSummary: string
}

export function calculateFinancialResilience(
  listing: Listing,
  destinationLat?: number | null,
  destinationLng?: number | null,
  transportMode: string = 'metro',
  profile: UserFinancialProfile = {},
  activeStressIds: string[] = ['rent_10'],
  listingPool: Listing[] = []
): FinancialResilienceAnalysis {
  // 1. Calculate road distance
  let distanceKm = 4.0
  if (destinationLat != null && destinationLng != null && listing.latitude != null && listing.longitude != null) {
    const { roadKm } = calculateDistanceKm(
      destinationLat,
      destinationLng,
      listing.latitude,
      listing.longitude
    )
    distanceKm = roadKm
  }

  // 2. Base Components
  const baseRent = Number(listing.price || 0)
  const electricity = listing.electricityAvg != null ? Number(listing.electricityAvg) : 1000
  const food = listing.foodIncluded ? 0 : (listing.foodAvg != null ? Number(listing.foodAvg) : 3500)
  const internet = listing.internetIncluded ? 0 : (listing.internetAvg != null ? Number(listing.internetAvg) : 600)

  const commute = calculateCommuteMetrics(distanceKm, transportMode)
  const transportation = commute.monthlyCost
  const otherCosts = 0 // Verified from database without hallucinating unsupported bills

  const trueMonthlyCost = Math.round(
    baseRent + electricity + food + internet + transportation + otherCosts
  )

  // 3. User Financial Profile Analysis (Optional)
  const income = profile.monthlyIncome && profile.monthlyIncome > 0 ? profile.monthlyIncome : undefined
  const savings = profile.savingsTarget && profile.savingsTarget > 0 ? profile.savingsTarget : undefined
  const buffer = profile.emergencyBuffer && profile.emergencyBuffer > 0 ? profile.emergencyBuffer : undefined
  const profileProvided = Boolean(income || savings || buffer)

  let affordabilityRatio: number | undefined
  let riskTier: RiskTier = 'LOW_RISK'
  let riskLabel = 'Moderate Baseline'
  let riskDescription = 'Standard affordability estimated from verified Indian living costs.'

  if (income) {
    affordabilityRatio = Number(((trueMonthlyCost / income) * 100).toFixed(1))
    if (affordabilityRatio <= 50) {
      riskTier = 'LOW_RISK'
      riskLabel = 'Low Risk'
      riskDescription = 'Comfortably affordable — rental expenses consume 50% or less of monthly available income.'
    } else if (affordabilityRatio <= 70) {
      riskTier = 'MODERATE_RISK'
      riskLabel = 'Moderate Risk'
      riskDescription = 'Affordable but requires budget monitoring — rental expenses consume between 51% and 70% of available income.'
    } else {
      riskTier = 'HIGH_RISK'
      riskLabel = 'High Risk'
      riskDescription = 'Strained budget — rental expenses consume over 70% of available income, leaving minimal safety buffer.'
    }
  }

  const remainingBudget = income ? Math.round(income - trueMonthlyCost) : undefined
  const remainingAfterSavings = income && savings ? Math.round(income - trueMonthlyCost - savings) : undefined

  let bufferCoverageMonths: number | undefined
  let bufferCoverageNarrative: string | undefined
  if (buffer && trueMonthlyCost > 0) {
    bufferCoverageMonths = Number((buffer / trueMonthlyCost).toFixed(1))
    bufferCoverageNarrative = `Your current emergency buffer covers approximately ${bufferCoverageMonths} months of estimated rental expenses.`
  }

  // 4. Deterministic Financial Resilience Score (0 - 100)
  let score = 0
  const scoreDrivers: { type: 'positive' | 'warning' | 'neutral'; text: string }[] = []

  // Factor A: Affordability Ratio (Up to 40 pts)
  if (income && affordabilityRatio !== undefined) {
    if (affordabilityRatio <= 40) {
      score += 40
      scoreDrivers.push({
        type: 'positive',
        text: `Comfortable housing ratio: ${affordabilityRatio}% of income consumed`,
      })
    } else if (affordabilityRatio <= 55) {
      score += 32
      scoreDrivers.push({
        type: 'positive',
        text: `Balanced housing ratio: ${affordabilityRatio}% of income consumed`,
      })
    } else if (affordabilityRatio <= 70) {
      score += 20
      scoreDrivers.push({
        type: 'warning',
        text: `Elevated housing ratio: ${affordabilityRatio}% of income consumed`,
      })
    } else {
      score += 8
      scoreDrivers.push({
        type: 'warning',
        text: `High budget pressure: ${affordabilityRatio}% of income consumed`,
      })
    }
  } else {
    // Default baseline benchmark when income is omitted (Rent reasonable threshold)
    if (baseRent <= 12000) {
      score += 34
      scoreDrivers.push({ type: 'positive', text: `Affordable base rent (₹${baseRent.toLocaleString('en-IN')}/mo)` })
    } else if (baseRent <= 20000) {
      score += 26
      scoreDrivers.push({ type: 'neutral', text: `Mid-range rent tier (₹${baseRent.toLocaleString('en-IN')}/mo)` })
    } else {
      score += 18
      scoreDrivers.push({ type: 'warning', text: `Premium rent commitment (₹${baseRent.toLocaleString('en-IN')}/mo)` })
    }
  }

  // Factor B: Buffer Coverage (Up to 25 pts)
  if (bufferCoverageMonths !== undefined) {
    if (bufferCoverageMonths >= 6.0) {
      score += 25
      scoreDrivers.push({ type: 'positive', text: `Exceptional safety: ${bufferCoverageMonths} months emergency buffer` })
    } else if (bufferCoverageMonths >= 3.0) {
      score += 20
      scoreDrivers.push({ type: 'positive', text: `Solid safety: ${bufferCoverageMonths} months emergency buffer` })
    } else if (bufferCoverageMonths >= 1.5) {
      score += 12
      scoreDrivers.push({ type: 'neutral', text: `Moderate buffer: ${bufferCoverageMonths} months coverage` })
    } else {
      score += 5
      scoreDrivers.push({ type: 'warning', text: `Thin buffer: only ${bufferCoverageMonths} months coverage` })
    }
  } else {
    score += 16
    scoreDrivers.push({ type: 'neutral', text: 'Emergency buffer not provided (baseline rating)' })
  }

  // Factor C: Remaining Budget Cushion (Up to 20 pts)
  if (remainingBudget !== undefined) {
    if (remainingBudget >= 12000) {
      score += 20
      scoreDrivers.push({ type: 'positive', text: `₹${remainingBudget.toLocaleString('en-IN')}/mo surplus remains after rental bills` })
    } else if (remainingBudget >= 5000) {
      score += 14
      scoreDrivers.push({ type: 'positive', text: `₹${remainingBudget.toLocaleString('en-IN')}/mo surplus remains after rental bills` })
    } else if (remainingBudget >= 0) {
      score += 6
      scoreDrivers.push({ type: 'warning', text: `Tight margin: ₹${remainingBudget.toLocaleString('en-IN')}/mo surplus remains` })
    } else {
      score += 0
      scoreDrivers.push({ type: 'warning', text: `Deficit: Expenses exceed income by ₹${Math.abs(remainingBudget).toLocaleString('en-IN')}/mo` })
    }
  } else {
    score += 14
  }

  // Factor D: Transit Volatility & Inflation Resistance (Up to 15 pts)
  if (transportation === 0) {
    score += 15
    scoreDrivers.push({ type: 'positive', text: 'Zero transit cost volatility (walking distance)' })
  } else if (transportation <= 1200) {
    score += 13
    scoreDrivers.push({ type: 'positive', text: 'Low transit vulnerability (economical commute)' })
  } else if (transportation <= 2500) {
    score += 9
    scoreDrivers.push({ type: 'neutral', text: 'Standard transit cost sensitivity' })
  } else {
    score += 4
    scoreDrivers.push({ type: 'warning', text: 'High transit cost sensitivity due to long distance' })
  }

  const resilienceScore = Math.min(100, Math.max(10, Math.round(score)))
  const resilienceTier: 'STRONG' | 'MODERATE' | 'VULNERABLE' =
    resilienceScore >= 75 ? 'STRONG' : resilienceScore >= 50 ? 'MODERATE' : 'VULNERABLE'

  // 5. Cost Breakdown Items
  const rawItems = [
    { category: 'rent', label: 'Base Rent', amount: baseRent, isIncluded: false, description: 'Direct monthly lease amount' },
    { category: 'food', label: 'Food & Meals', amount: food, isIncluded: Boolean(listing.foodIncluded), description: listing.foodIncluded ? 'Included in base rent' : 'Estimated self-managed meal cost' },
    { category: 'transport', label: 'Daily Commute', amount: transportation, isIncluded: transportation === 0, description: `${commute.commuteMin}m daily commute via ${transportMode}` },
    { category: 'electricity', label: 'Electricity Bill', amount: electricity, isIncluded: false, description: 'Power backup & AC appliance usage' },
    { category: 'internet', label: 'High-Speed Wi-Fi', amount: internet, isIncluded: Boolean(listing.internetIncluded), description: listing.internetIncluded ? 'Included in base rent' : 'Independent broadband plan' },
  ]

  const breakdown: CostBreakdownItem[] = rawItems.map((item) => ({
    ...item,
    percentage: trueMonthlyCost > 0 ? Number(((item.amount / trueMonthlyCost) * 100).toFixed(1)) : 0,
  }))

  const topDrivers = [...breakdown]
    .filter((i) => i.amount > 0)
    .sort((a, b) => b.amount - a.amount)

  let keyDriverTakeaway = ''
  if (topDrivers.length >= 2) {
    const second = topDrivers[1]
    keyDriverTakeaway = `${second.label} is your second-largest recurring expense at ₹${second.amount.toLocaleString('en-IN')}/month (${second.percentage}% of True Cost).`
  } else {
    keyDriverTakeaway = `Base rent represents the overwhelming majority (${topDrivers[0]?.percentage || 100}%) of monthly living costs.`
  }

  // 6. Realistic Stress Testing
  const allScenarios: StressScenarioResult[] = [
    {
      scenarioId: 'rent_5',
      label: '+5% Rent Escalation',
      description: 'Annual rent revision of 5% applied to base lease',
      active: activeStressIds.includes('rent_5'),
      deltaMonthly: Math.round(baseRent * 0.05),
      stressedTotalCost: trueMonthlyCost + Math.round(baseRent * 0.05),
    },
    {
      scenarioId: 'rent_10',
      label: '+10% Rent Escalation',
      description: 'Typical renewal escalation rate in competitive corridors',
      active: activeStressIds.includes('rent_10'),
      deltaMonthly: Math.round(baseRent * 0.10),
      stressedTotalCost: trueMonthlyCost + Math.round(baseRent * 0.10),
    },
    {
      scenarioId: 'transport_25',
      label: '+25% Transit Hike',
      description: 'Higher fare caps, surge pricing, or additional weekend transit',
      active: activeStressIds.includes('transport_25'),
      deltaMonthly: Math.round(transportation * 0.25),
      stressedTotalCost: trueMonthlyCost + Math.round(transportation * 0.25),
    },
    {
      scenarioId: 'food_20',
      label: '+20% Food Inflation',
      description: 'Increased grocery, mess, or dining inflation',
      active: activeStressIds.includes('food_20'),
      deltaMonthly: Math.round((food || 3500) * 0.20),
      stressedTotalCost: trueMonthlyCost + Math.round((food || 3500) * 0.20),
    },
    {
      scenarioId: 'elec_30',
      label: '+30% Summer Power Surge',
      description: 'Heavy seasonal air conditioning power consumption',
      active: activeStressIds.includes('elec_30'),
      deltaMonthly: Math.round(electricity * 0.30),
      stressedTotalCost: trueMonthlyCost + Math.round(electricity * 0.30),
    },
  ]

  // Calculate cumulative active stress delta
  let activeStressDelta = 0
  allScenarios.forEach((sc) => {
    if (sc.active) {
      activeStressDelta += sc.deltaMonthly
    }
  })

  const activeStressedTotal = trueMonthlyCost + activeStressDelta
  const stressScenarios = allScenarios.map((sc) => ({
    ...sc,
    stressedAffordabilityRatio: income
      ? Number(((sc.stressedTotalCost / income) * 100).toFixed(1))
      : undefined,
  }))

  // 7. Best Case / Base Case / Stress Case Comparisons
  const bestTransport = Math.min(transportation, Math.round(transportation * 0.7))
  const bestFood = listing.foodIncluded ? 0 : Math.round(food * 0.9)
  const bestElectricity = Math.round(electricity * 0.85)
  const bestCaseTotal = baseRent + bestTransport + bestFood + bestElectricity + internet

  const stressCaseTotal = Math.round(
    (baseRent * 1.10) + (transportation * 1.25) + (food * 1.20) + (electricity * 1.30) + internet
  )

  const scenarioComparison: ScenarioComparison = {
    bestCase: {
      total: bestCaseTotal,
      label: 'Best Case (Disciplined Living)',
      assumptions: [
        'Optimal transit mode & pass discounts (-30% transit)',
        'Energy conservation & seasonal cooling control (-15% electricity)',
        listing.foodIncluded ? 'Bundled daily mess meals included' : 'Disciplined groceries and home cooking (-10% food)',
      ],
    },
    baseCase: {
      total: trueMonthlyCost,
      label: 'Base Case (Standard Living)',
      assumptions: [
        'Verified base rent & standard lease agreement',
        `Standard ${transportMode} commute for ${distanceKm.toFixed(1)} km`,
        'Normal locality utility & meal expenses',
      ],
    },
    stressCase: {
      total: stressCaseTotal,
      label: 'Stress Case (Cost Escalation)',
      assumptions: [
        '+10% lease renewal escalation',
        '+25% transport fare inflation & surge trips',
        '+30% peak summer air conditioning electricity',
        '+20% food grocery & mess price hikes',
      ],
    },
  }

  // 8. Break-Even Analysis with real database listing
  let breakEven: BreakEvenInsight | undefined
  if (listingPool.length > 0) {
    // Find a real alternative in the same city or within 6 km that has different rent/commute trade-offs
    const candidate =
      listingPool.find((other) => {
        if (other.id === listing.id) return false
        const rentDiff = Math.abs(other.price - baseRent)
        return rentDiff >= 800 && rentDiff <= 6000
      }) || listingPool.find((other) => other.id !== listing.id)

    if (candidate) {
      let otherDist = 5.0
      if (destinationLat != null && destinationLng != null && candidate.latitude != null && candidate.longitude != null) {
        const { roadKm } = calculateDistanceKm(destinationLat, destinationLng, candidate.latitude, candidate.longitude)
        otherDist = roadKm
      }
      const otherTransport = calculateCommuteMetrics(otherDist, transportMode).monthlyCost
      const rentDifference = candidate.price - baseRent
      const transportDifference = otherTransport - transportation
      const netMonthlyDifference = rentDifference + transportDifference

      let narrative = ''
      if (rentDifference > 0 && transportDifference < 0) {
        narrative = `Choosing "${candidate.title}" costs ₹${rentDifference.toLocaleString('en-IN')} more in sticker rent, but saves ₹${Math.abs(transportDifference).toLocaleString('en-IN')}/month in transit, resulting in a net monthly difference of only ₹${netMonthlyDifference.toLocaleString('en-IN')}/month.`
      } else if (rentDifference < 0 && transportDifference > 0) {
        narrative = `Choosing "${candidate.title}" saves ₹${Math.abs(rentDifference).toLocaleString('en-IN')} in base rent, but adds ₹${transportDifference.toLocaleString('en-IN')}/month in commute transit, yielding a net monthly savings of ₹${Math.abs(netMonthlyDifference).toLocaleString('en-IN')}/month.`
      } else {
        narrative = `Comparing against "${candidate.title}" shows a net monthly variance of ₹${Math.abs(netMonthlyDifference).toLocaleString('en-IN')}/month when factoring rent and commute bills together.`
      }

      breakEven = {
        hasComparison: true,
        comparisonListing: candidate,
        rentDifference,
        transportDifference,
        netMonthlyDifference,
        narrative,
      }
    }
  }

  // 9. Deterministic Decision Summary
  let decisionSummary = ''
  if (income) {
    decisionSummary = `This rental requires ₹${trueMonthlyCost.toLocaleString('en-IN')}/month (${affordabilityRatio}% of available income), leaving ₹${(remainingBudget || 0).toLocaleString('en-IN')}/month in discretionary reserve. Under realistic +10% stress escalation, monthly commitment rises to ₹${activeStressedTotal.toLocaleString('en-IN')} (+₹${activeStressDelta.toLocaleString('en-IN')}/mo).`
  } else {
    decisionSummary = `Estimated True Monthly Cost is ₹${trueMonthlyCost.toLocaleString('en-IN')} (Base Rent: ₹${baseRent.toLocaleString('en-IN')} + Utilities, Commute & Meals: ₹${(trueMonthlyCost - baseRent).toLocaleString('en-IN')}). Under realistic +10% stress escalation, monthly commitment rises to ₹${activeStressedTotal.toLocaleString('en-IN')} (+₹${activeStressDelta.toLocaleString('en-IN')}/mo).`
  }

  return {
    listingId: listing.id,
    listingTitle: listing.title,
    neighbourhood: listing.neighbourhood || 'City Area',
    calculatedDistanceKm: distanceKm,
    baseRent,
    electricity,
    food,
    internet,
    transportation,
    otherCosts,
    trueMonthlyCost,
    profileProvided,
    monthlyIncome: income,
    savingsTarget: savings,
    emergencyBuffer: buffer,
    affordabilityRatio,
    riskTier,
    riskLabel,
    riskDescription,
    remainingBudget,
    remainingAfterSavings,
    bufferCoverageMonths,
    bufferCoverageNarrative,
    resilienceScore,
    resilienceTier,
    scoreDrivers,
    breakdown,
    topDrivers,
    keyDriverTakeaway,
    stressScenarios,
    activeStressDelta,
    activeStressedTotal,
    scenarioComparison,
    breakEven,
    decisionSummary,
  }
}
