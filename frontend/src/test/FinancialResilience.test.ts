import { describe, it, expect } from 'vitest'
import {
  calculateFinancialResilience,
  UserFinancialProfile,
} from '../utils/resilienceCalculator'
import type { Listing } from '../types'

const mockSelectedListing: Listing = {
  id: 101,
  title: 'Emerald Executive PG',
  description: 'Premium student PG near tech hub',
  address: 'Sector 62, Noida',
  neighbourhood: 'Sector 62, Noida',
  price: 15000,
  deposit: 30000,
  bedrooms: 1,
  bathrooms: 1,
  sqft: 220,
  type: 'RENTAL',
  source: 'verified',
  createdAt: '2026-01-01',
  roomType: 'single',
  latitude: 28.625,
  longitude: 77.368,
  amenities: ['AC', 'WiFi', 'Food'],
  foodIncluded: true,
  internetIncluded: true,
  electricityAvg: 1000,
  foodAvg: 0,
  internetAvg: 0,
  safetyScore: 4.8,
}

const mockCheaperListing: Listing = {
  id: 102,
  title: 'Silver Stay Budget PG',
  description: 'Affordable room',
  address: 'Sector 15, Noida',
  neighbourhood: 'Sector 15, Noida',
  price: 10500,
  deposit: 15000,
  bedrooms: 1,
  bathrooms: 1,
  sqft: 180,
  type: 'RENTAL',
  source: 'verified',
  createdAt: '2026-01-01',
  roomType: 'double',
  latitude: 28.583,
  longitude: 77.315,
  amenities: ['WiFi'],
  foodIncluded: false,
  internetIncluded: true,
  electricityAvg: 800,
  foodAvg: 3500,
  internetAvg: 0,
  safetyScore: 4.3,
}

describe('Financial Resilience Engine (Deterministic Calculations)', () => {
  describe('Monthly True Cost & Breakdown', () => {
    it('accurately zeroes food and internet when bundled in rent', () => {
      const result = calculateFinancialResilience(
        mockSelectedListing,
        28.63,
        77.37,
        'metro',
        {},
        [],
        [mockCheaperListing]
      )

      expect(result.baseRent).toBe(15000)
      expect(result.food).toBe(0) // Food included
      expect(result.internet).toBe(0) // Internet included
      expect(result.electricity).toBe(1000)
      expect(result.trueMonthlyCost).toBeGreaterThan(15000)
    })

    it('accurately includes food and utilities when not bundled', () => {
      const result = calculateFinancialResilience(
        mockCheaperListing,
        28.63,
        77.37,
        'metro',
        {},
        [],
        [mockSelectedListing]
      )

      expect(result.baseRent).toBe(10500)
      expect(result.food).toBe(3500) // Food not included
      expect(result.electricity).toBe(800)
      expect(result.trueMonthlyCost).toBe(
        10500 + 3500 + 800 + result.internet + result.transportation
      )
    })
  })

  describe('Optional Financial Profile & Affordability', () => {
    it('gracefully handles empty/omitted financial profile', () => {
      const result = calculateFinancialResilience(mockSelectedListing)

      expect(result.profileProvided).toBe(false)
      expect(result.monthlyIncome).toBeUndefined()
      expect(result.affordabilityRatio).toBeUndefined()
      expect(result.remainingBudget).toBeUndefined()
      expect(result.bufferCoverageMonths).toBeUndefined()
      expect(result.resilienceScore).toBeGreaterThan(0)
    })

    it('accurately computes affordability ratio, surplus, and buffer coverage when profile provided', () => {
      const profile: UserFinancialProfile = {
        monthlyIncome: 60000,
        emergencyBuffer: 60000,
        savingsTarget: 10000,
      }
      const result = calculateFinancialResilience(
        mockSelectedListing,
        28.63,
        77.37,
        'metro',
        profile
      )

      expect(result.profileProvided).toBe(true)
      expect(result.monthlyIncome).toBe(60000)
      expect(result.affordabilityRatio).toBeDefined()
      expect(result.affordabilityRatio!).toBeLessThan(50)
      expect(result.riskTier).toBe('LOW_RISK')
      expect(result.remainingBudget).toBe(60000 - result.trueMonthlyCost)
      expect(result.remainingAfterSavings).toBe(60000 - result.trueMonthlyCost - 10000)
      expect(result.bufferCoverageMonths).toBeGreaterThan(2.0)
    })
  })

  describe('Deterministic Financial Resilience Score (0 - 100)', () => {
    it('assigns STRONG resilience tier to affordable all-inclusive property with surplus', () => {
      const profile: UserFinancialProfile = {
        monthlyIncome: 75000,
        emergencyBuffer: 100000,
      }
      const result = calculateFinancialResilience(
        mockSelectedListing,
        28.63,
        77.37,
        'walk',
        profile
      )

      expect(result.resilienceScore).toBeGreaterThanOrEqual(75)
      expect(result.resilienceTier).toBe('STRONG')
      expect(result.scoreDrivers.some((d) => d.type === 'positive')).toBe(true)
    })

    it('assigns VULNERABLE tier when rent consumes high portion of income', () => {
      const profile: UserFinancialProfile = {
        monthlyIncome: 22000, // 15k rent on 22k income
        emergencyBuffer: 5000,
      }
      const result = calculateFinancialResilience(
        mockSelectedListing,
        28.63,
        77.37,
        'metro',
        profile
      )

      expect(result.resilienceTier).toBe('VULNERABLE')
      expect(result.scoreDrivers.some((d) => d.type === 'warning')).toBe(true)
    })
  })

  describe('Realistic Stress Testing Scenarios', () => {
    it('accurately computes cost increase under active stress shocks', () => {
      const result = calculateFinancialResilience(
        mockSelectedListing,
        28.63,
        77.37,
        'metro',
        {},
        ['rent_10', 'elec_30']
      )

      const expectedDelta = Math.round(15000 * 0.10) + Math.round(1000 * 0.30)
      expect(result.activeStressDelta).toBe(expectedDelta)
      expect(result.activeStressedTotal).toBe(result.trueMonthlyCost + expectedDelta)
    })
  })

  describe('Best Case, Base Case, and Stressed Case Scenarios', () => {
    it('produces 3 ordered cases with explicit mathematical assumptions', () => {
      const result = calculateFinancialResilience(mockSelectedListing)

      const { bestCase, baseCase, stressCase } = result.scenarioComparison
      expect(bestCase.total).toBeLessThan(baseCase.total)
      expect(stressCase.total).toBeGreaterThan(baseCase.total)
      expect(bestCase.assumptions.length).toBeGreaterThan(0)
      expect(stressCase.assumptions.length).toBeGreaterThan(0)
    })
  })

  describe('Break-Even Comparison Against Real Database Listing', () => {
    it('calculates net difference and narrative against an alternative listing', () => {
      const result = calculateFinancialResilience(
        mockSelectedListing,
        28.63,
        77.37,
        'metro',
        {},
        [],
        [mockCheaperListing]
      )

      expect(result.breakEven).toBeDefined()
      expect(result.breakEven?.hasComparison).toBe(true)
      expect(result.breakEven?.comparisonListing?.id).toBe(102)
      expect(result.breakEven?.narrative.length).toBeGreaterThan(10)
    })
  })

  describe('Deterministic Decision Summary', () => {
    it('produces non-hallucinated summary with clear monthly commitments', () => {
      const result = calculateFinancialResilience(mockSelectedListing)

      expect(result.decisionSummary).toBeDefined()
      expect(result.decisionSummary.length).toBeGreaterThan(20)
      expect(result.decisionSummary).toContain('commitment')
    })
  })
})
