import { describe, it, expect } from 'vitest'
import {
  rankListingsByMatch,
  detectPreferenceConflicts,
  checkStrictConstraints,
  AIMatchCriteria,
  DEFAULT_PRIORITY_WEIGHTS,
} from '../utils/aiMatchEngine'
import type { Listing } from '../types'

const mockListings: Listing[] = [
  {
    id: 1,
    title: 'Sunny Single Room PG',
    description: 'Clean single room',
    address: 'Sector 62, Noida',
    neighbourhood: 'Sector 62, Noida',
    price: 15000,
    bedrooms: 1,
    bathrooms: 1,
    sqft: 180,
    type: 'RENTAL',
    source: 'test',
    createdAt: '2026-01-01',
    roomType: 'single',
    latitude: 28.625,
    longitude: 77.368,
    amenities: ['AC', 'WiFi', 'Food'],
    foodIncluded: true,
    internetIncluded: true,
    electricityAvg: 800,
    foodAvg: 0,
    internetAvg: 0,
    safetyScore: 4.8,
  },
  {
    id: 2,
    title: 'Near Match Double Room PG',
    description: 'Slightly higher budget',
    address: 'Sector 63, Noida',
    neighbourhood: 'Sector 63, Noida',
    price: 18500,
    bedrooms: 1,
    bathrooms: 1,
    sqft: 200,
    type: 'RENTAL',
    source: 'test',
    createdAt: '2026-01-01',
    roomType: 'double',
    latitude: 28.630,
    longitude: 77.375,
    amenities: ['AC', 'WiFi'],
    foodIncluded: false,
    internetIncluded: true,
    electricityAvg: 900,
    foodAvg: 3000,
    internetAvg: 0,
    safetyScore: 4.6,
  },
  {
    id: 3,
    title: 'Budget Single Room No AC',
    description: 'No AC room',
    address: 'Sector 15, Noida',
    neighbourhood: 'Sector 15, Noida',
    price: 12000,
    bedrooms: 1,
    bathrooms: 1,
    sqft: 160,
    type: 'RENTAL',
    source: 'test',
    createdAt: '2026-01-01',
    roomType: 'single',
    latitude: 28.583,
    longitude: 77.315,
    amenities: ['WiFi'],
    foodIncluded: false,
    internetIncluded: true,
    electricityAvg: 600,
    foodAvg: 3200,
    internetAvg: 0,
    safetyScore: 4.5,
  },
  {
    id: 4,
    title: 'Premium Single PG',
    description: 'Single room with food and AC at 19k',
    address: 'Sector 62, Noida',
    neighbourhood: 'Sector 62, Noida',
    price: 19000,
    bedrooms: 1,
    bathrooms: 1,
    sqft: 240,
    type: 'RENTAL',
    source: 'test',
    createdAt: '2026-01-01',
    roomType: 'single',
    latitude: 28.628,
    longitude: 77.370,
    amenities: ['AC', 'WiFi', 'Food'],
    foodIncluded: true,
    internetIncluded: true,
    electricityAvg: 800,
    foodAvg: 0,
    internetAvg: 0,
    safetyScore: 4.9,
  },
]

const baseCriteria: AIMatchCriteria = {
  destination: {
    id: 'jiit-1',
    name: 'Jaypee Institute of Information Technology',
    category: 'PLACES',
    type: 'College',
    address: 'Sector 62, Noida',
    lat: 28.6300,
    lng: 77.3721,
    city: 'Noida',
  },
  budget: 18000,
  maxDistance: 8,
  roomPreference: 'single',
  foodPreference: 'included',
  transportMode: 'metro',
  mustHaveAC: true,
  mustHaveWiFi: true,
  mustHaveLaundry: false,
  safetyPriority: 4.0,
  userWeights: DEFAULT_PRIORITY_WEIGHTS,
}

describe('Recommendation Mode Intelligence (Flexible vs Strict)', () => {
  it('Flexible mode (Default): Includes near-matches and attaches softTradeOffs', () => {
    const flexibleCriteria: AIMatchCriteria = {
      ...baseCriteria,
      recommendationMode: 'flexible',
    }

    const results = rankListingsByMatch(mockListings, flexibleCriteria)
    expect(results.length).toBeGreaterThan(1)

    const nearMatch = results.find((r) => r.id === 2)
    expect(nearMatch).toBeDefined()
    expect(nearMatch?.softTradeOffs).toBeDefined()
    expect(nearMatch?.softTradeOffs.some((t) => t.includes('budget') || t.includes('₹500'))).toBe(true)
  })

  it('Flexible mode: Never triggers preference conflict banner', () => {
    const flexibleCriteria: AIMatchCriteria = {
      ...baseCriteria,
      recommendationMode: 'flexible',
      budget: 10000,
    }

    const conflict = detectPreferenceConflicts(mockListings, flexibleCriteria)
    expect(conflict.hasConflict).toBe(false)
  })

  it('Strict mode: Strictly excludes listings that violate hard constraints', () => {
    const strictCriteria: AIMatchCriteria = {
      ...baseCriteria,
      recommendationMode: 'strict',
    }

    const results = rankListingsByMatch(mockListings, strictCriteria)
    expect(results.some((r) => r.id === 1)).toBe(true)
    expect(results.some((r) => r.id === 2)).toBe(false)
    expect(results.some((r) => r.id === 3)).toBe(false)
    expect(results.some((r) => r.id === 4)).toBe(false)
    expect(results.length).toBe(1)
  })

  it('Strict mode: Accurately triggers conflict when <= 2 exact matches remain', () => {
    const strictCriteria: AIMatchCriteria = {
      ...baseCriteria,
      recommendationMode: 'strict',
    }

    const conflict = detectPreferenceConflicts(mockListings, strictCriteria)
    expect(conflict.hasConflict).toBe(true)
    expect(conflict.matchedCount).toBe(1)
    expect(conflict.relaxations.length).toBeGreaterThan(0)
    // Budget relaxation to 22k unlocks ID 4!
    const budgetRelax = conflict.relaxations.find((r) => r.type === 'budget')
    expect(budgetRelax).toBeDefined()
    expect(budgetRelax?.potentialMatches).toBe(2)
  })

  it('checkStrictConstraints accurately verifies individual listings', () => {
    expect(checkStrictConstraints(mockListings[0], baseCriteria)).toBe(true)
    expect(checkStrictConstraints(mockListings[1], baseCriteria)).toBe(false)
    expect(checkStrictConstraints(mockListings[2], baseCriteria)).toBe(false)
    expect(checkStrictConstraints(mockListings[3], baseCriteria)).toBe(false)
  })
})
