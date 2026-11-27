import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import SaveListingButton from '../components/common/SaveListingButton'
import type { Listing } from '../types'

const mockOpenAuthGate = vi.fn()
let mockIsAuth = false
const mockMutateSave = vi.fn()
const mockMutateUnsave = vi.fn()

vi.mock('../store/authStore', () => ({
  useAuthStore: () => ({ isAuthenticated: () => mockIsAuth }),
}))

vi.mock('../store/authGateStore', () => ({
  useAuthGateStore: () => ({ openAuthGate: mockOpenAuthGate }),
}))

vi.mock('../hooks/useSavedListings', () => ({
  useSavedListings: () => ({ data: [] }),
  useSaveListing: () => ({ mutate: mockMutateSave, isPending: false }),
  useUnsaveListing: () => ({ mutate: mockMutateUnsave, isPending: false }),
}))

const sampleListing: Listing = {
  id: 42,
  title: 'Luxury 2BHK in Indiranagar',
  description: 'Near 100ft road',
  address: 'Indiranagar 12th Main',
  neighbourhood: 'Indiranagar',
  price: 32000,
  bedrooms: 2,
  bathrooms: 2,
  sqft: 1100,
  type: 'RENTAL',
  latitude: 12.9784,
  longitude: 77.6408,
  source: 'test',
  createdAt: '2025-01-01T00:00:00Z',
}

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>
    {children}
  </QueryClientProvider>
)

describe('SaveListingButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockIsAuth = false
  })

  it('triggers AuthGate when clicked by unauthenticated user', () => {
    render(
      <SaveListingButton
        listingId={42}
        listing={sampleListing}
        listingTitle="Luxury 2BHK in Indiranagar"
      />,
      { wrapper }
    )

    const button = screen.getByRole('button')
    fireEvent.click(button)

    expect(mockOpenAuthGate).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'SAVE_LISTING',
        listingId: 42,
        listingTitle: 'Luxury 2BHK in Indiranagar',
      }),
      expect.any(String)
    )
    expect(mockMutateSave).not.toHaveBeenCalled()
  })

  it('calls save mutation when clicked by authenticated user', () => {
    mockIsAuth = true
    render(
      <SaveListingButton
        listingId={42}
        listing={sampleListing}
        listingTitle="Luxury 2BHK in Indiranagar"
      />,
      { wrapper }
    )

    const button = screen.getByRole('button')
    fireEvent.click(button)

    expect(mockMutateSave).toHaveBeenCalledWith({
      listingId: 42,
      listing: sampleListing,
    })
    expect(mockOpenAuthGate).not.toHaveBeenCalled()
  })

  it('displays custom text when showText is true', () => {
    render(
      <SaveListingButton
        listingId={42}
        listing={sampleListing}
        showText={true}
        unsavedText="Add to Shortlist"
      />,
      { wrapper }
    )

    expect(screen.getByText('Add to Shortlist')).toBeInTheDocument()
  })
})
