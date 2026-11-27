import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import ListingCard from '../components/listings/ListingCard'
import type { Listing } from '../types'

vi.mock('../store/authStore', () => ({
  useAuthStore: () => ({ isAuthenticated: () => false }),
}))

vi.mock('../hooks/useSavedListings', () => ({
  useSavedListings: () => ({ data: [] }),
  useSaveListing: () => ({ mutate: vi.fn(), isPending: false }),
  useUnsaveListing: () => ({ mutate: vi.fn(), isPending: false }),
}))

const listing: Listing = {
  id: 1,
  title: 'Cozy PG in Shivajinagar',
  description: 'Nice PG near COEP',
  address: '123 FC Road',
  neighbourhood: 'Shivajinagar',
  price: 8000,
  bedrooms: 1,
  bathrooms: 1,
  sqft: 200,
  type: 'RENTAL',
  latitude: 18.5308,
  longitude: 73.8474,
  source: 'test',
  createdAt: '2025-01-01T00:00:00Z',
}

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    <MemoryRouter>{children}</MemoryRouter>
  </QueryClientProvider>
)

describe('ListingCard', () => {
  it('renders title and price in INR', () => {
    render(<ListingCard listing={listing} />, { wrapper })
    expect(screen.getByText('Cozy PG in Shivajinagar')).toBeInTheDocument()
    expect(screen.getByText('₹8,000/mo')).toBeInTheDocument()
  })

  it('renders area name', () => {
    render(<ListingCard listing={listing} />, { wrapper })
    expect(screen.getByText('Shivajinagar')).toBeInTheDocument()
  })

  it('renders PG / Flat badge', () => {
    render(<ListingCard listing={listing} />, { wrapper })
    expect(screen.getByText('PG / Flat')).toBeInTheDocument()
  })

  it('renders For Sale badge for sale listings', () => {
    render(<ListingCard listing={{ ...listing, type: 'SALE', price: 5000000 }} />, { wrapper })
    expect(screen.getByText('For Sale')).toBeInTheDocument()
    expect(screen.getByText('₹50,00,000')).toBeInTheDocument()
  })
})
