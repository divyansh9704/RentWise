import React, { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useListing } from '../hooks/useListings'
import { useComparisonStore } from '../store/comparisonStore'
import { useLocationStore } from '../store/locationStore'
import { useAuthStore } from '../store/authStore'
import { useAuthGateStore } from '../store/authGateStore'
import { formatCurrency, formatDistance } from '../utils/formatters'
import { getListingGallery } from '../utils/imageUtils'
import { normalizeAmenities } from '../utils/amenitiesUtils'
import PropertyMap from '../components/listings/PropertyMap'
import LocationAutocomplete from '../components/location/LocationAutocomplete'
import CommuteBadge from '../components/location/CommuteBadge'
import SaveListingButton from '../components/common/SaveListingButton'
import {
  Sparkles,
  MapPin,
  ShieldCheck,
  Check,
  Scale,
  Calendar,
  ArrowLeft,
  X,
  ThumbsUp,
  AlertTriangle,
  Share2,
  MessageSquare,
  Send,
} from 'lucide-react'
import { createEnquiry, scheduleVisit, getOrCreateConversation } from '../api/communications'
import { LiveChatDrawer } from '../components/chat/LiveChatDrawer'
import type { ConversationDto } from '../types'

export default function ListingDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const listingId = Number(id)
  const { data: listing, isLoading, error } = useListing(listingId)
  
  const { isAuthenticated } = useAuthStore()
  const { openAuthGate } = useAuthGateStore()
  const auth = isAuthenticated()

  const { addToListings, removeFromListings, isInComparison } = useComparisonStore()
  const { selectedDestination, setSelectedDestination } = useLocationStore()
  const isCompared = isInComparison(listingId)

  // Visit Request Modal State
  const [visitModalOpen, setVisitModalOpen] = useState(false)
  const [visitName, setVisitName] = useState('')
  const [visitPhone, setVisitPhone] = useState('')
  const [visitDate, setVisitDate] = useState('')
  const [visitSuccess, setVisitSuccess] = useState(false)
  const [, setVisitLoading] = useState(false)

  // Enquiry Modal State
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false)
  const [enquiryMessage, setEnquiryMessage] = useState('')
  const [enquiryMoveIn, setEnquiryMoveIn] = useState('')
  const [enquirySuccess, setEnquirySuccess] = useState(false)
  const [enquiryLoading, setEnquiryLoading] = useState(false)

  // Live Chat Drawer State
  const [chatOpen, setChatOpen] = useState(false)
  const [activeConversation, setActiveConversation] = useState<ConversationDto | null>(null)

  // Full Gallery Modal State
  const [activePhotoIdx, setActivePhotoIdx] = useState<number | null>(null)

  // Transport mode selection for detail commute breakdown
  const [selectedTransport, setSelectedTransport] = useState<'walk' | 'metro' | 'bike' | 'bicycle' | 'cab'>('metro')

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 animate-pulse space-y-6">
        <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl w-64" />
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
      </div>
    )
  }

  if (error || !listing) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Property Not Found</h2>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">The listing you are looking for does not exist or has been removed.</p>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-2.5 bg-teal-600 text-white rounded-xl font-semibold text-xs shadow"
        >
          Back to Listings
        </button>
      </div>
    )
  }

  const gallery = getListingGallery(listing.imageUrl, listing.roomType, listing.id)

  // Calculate dynamic commute distance if destination is selected
  let dynamicDistanceKm = 3.5
  if (selectedDestination && listing.latitude && listing.longitude) {
    const R = 6371.0
    const dLat = ((listing.latitude - selectedDestination.lat) * Math.PI) / 180
    const dLon = ((listing.longitude - selectedDestination.lng) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((selectedDestination.lat * Math.PI) / 180) *
        Math.cos((listing.latitude * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    dynamicDistanceKm = Math.max(0.4, R * c * 1.3)
  }

  // Commute cost calculator
  const getCommuteCost = (mode: string, dist: number) => {
    switch (mode) {
      case 'walk': return 0
      case 'bicycle': return 0
      case 'metro': return Math.max(600, Math.min(2200, Math.round(dist * 3.0 * 2 * 24)))
      case 'bike': return Math.max(500, Math.min(3500, Math.round(dist * 4.5 * 2 * 26)))
      case 'cab': return Math.max(1500, Math.min(8000, Math.round(dist * 12.0 * 2 * 22)))
      default: return 1200
    }
  }

  // True Cost breakdown values
  const baseRent = listing.price || 10000
  const electricity = listing.electricityAvg || 1000
  const food = listing.foodIncluded ? 0 : (listing.foodAvg || 4000)
  const internet = listing.internetIncluded ? 0 : (listing.internetAvg || 600)
  const transport = getCommuteCost(selectedTransport, dynamicDistanceKm)
  const totalTrueCost = baseRent + electricity + food + internet + transport


  const handleRequestVisitClick = () => {
    if (!auth) {
      openAuthGate(
        {
          type: 'REQUEST_VISIT',
          listingId: listing.id,
          listingTitle: listing.title,
          onSuccess: () => setVisitModalOpen(true),
        },
        `Log in or create an account to schedule your verified visit for "${listing.title}".`
      )
      return
    }
    setVisitModalOpen(true)
  }

  const handleVisitSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setVisitLoading(true)
    try {
      await scheduleVisit({
        listingId: listing.id,
        preferredDate: visitDate,
        preferredTimeSlot: 'Evening (4 PM - 7 PM)',
        notes: `Name: ${visitName}, Phone: ${visitPhone}`,
      })
      setVisitSuccess(true)
      setTimeout(() => {
        setVisitSuccess(false)
        setVisitModalOpen(false)
      }, 2000)
    } catch (err) {
      console.error('Failed to schedule visit:', err)
      alert('Failed to schedule visit. Please ensure you are logged in.')
    } finally {
      setVisitLoading(false)
    }
  }

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setEnquiryLoading(true)
    try {
      await createEnquiry({
        listingId: listing.id,
        moveInDate: enquiryMoveIn,
        message: enquiryMessage,
      })
      setEnquirySuccess(true)
      setTimeout(() => {
        setEnquirySuccess(false)
        setEnquiryModalOpen(false)
        setEnquiryMessage('')
      }, 2000)
    } catch (err) {
      console.error('Failed to submit enquiry:', err)
      alert('Failed to submit enquiry.')
    } finally {
      setEnquiryLoading(false)
    }
  }

  const handleOpenChat = async () => {
    if (!auth) {
      openAuthGate(
        {
          type: 'REQUEST_VISIT',
          listingId: listing.id,
          listingTitle: listing.title,
          onSuccess: () => handleOpenChat(),
        },
        'Log in to chat in real time with the property partner.'
      )
      return
    }

    try {
      const conv = await getOrCreateConversation(listing.id)
      setActiveConversation(conv)
      setChatOpen(true)
    } catch (err) {
      console.error('Failed to open chat:', err)
      alert('Failed to open chat session.')
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      {/* Back Navigation Bar */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: listing.title, url: window.location.href })
              } else {
                navigator.clipboard.writeText(window.location.href)
                alert('Link copied to clipboard!')
              }
            }}
            className="p-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 rounded-xl transition-all"
            title="Share property"
            aria-label="Share property link"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <SaveListingButton
            listingId={listing.id}
            listing={listing}
            listingTitle={listing.title}
            variant="detail"
            size="md"
          />
        </div>
      </div>

      {/* Property Title & Header Bar */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800">
              {listing.roomType ? `${listing.roomType.toUpperCase()} ROOM` : 'RENTAL FLAT'}
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              {listing.safetyScore ? `${listing.safetyScore.toFixed(1)} Safety Rating` : '4.8 Safety'}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
              ✓ RentWise Verified
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {listing.title}
          </h1>

          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" />
            {listing.address || listing.neighbourhood}
          </p>
        </div>

        {/* Pricing header on mobile/desktop */}
        <div className="md:text-right shrink-0 bg-slate-50 dark:bg-slate-850 md:bg-transparent p-4 md:p-0 rounded-2xl">
          <p className="text-xs text-slate-400 dark:text-slate-500 font-medium uppercase">Base Monthly Rent</p>
          <p className="text-3xl font-black text-slate-900 dark:text-white">{formatCurrency(listing.price)}/month</p>
          <div className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-1 rounded-lg mt-1">
            <Sparkles className="w-3 h-3 text-teal-600 dark:text-teal-400" />
            True Cost: {formatCurrency(totalTrueCost)}/month
          </div>
        </div>
      </div>

      {/* Modern Photo Gallery Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-10 rounded-3xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800">
        <div
          onClick={() => setActivePhotoIdx(0)}
          className="md:col-span-2 aspect-[4/3] md:aspect-auto md:h-[420px] relative cursor-pointer overflow-hidden group"
        >
          <img
            src={gallery[0]}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </div>

        <div className="hidden md:grid grid-cols-1 gap-3 h-[420px]">
          <div
            onClick={() => setActivePhotoIdx(1)}
            className="h-[204px] relative cursor-pointer overflow-hidden group rounded-xl"
          >
            <img
              src={gallery[1] || gallery[0]}
              alt="Room view"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
          <div
            onClick={() => setActivePhotoIdx(2)}
            className="h-[204px] relative cursor-pointer overflow-hidden group rounded-xl"
          >
            <img
              src={gallery[2] || gallery[0]}
              alt="Interior view"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        </div>

        <div className="hidden md:block h-[420px]">
          <div
            onClick={() => setActivePhotoIdx(3)}
            className="h-full relative cursor-pointer overflow-hidden group rounded-xl"
          >
            <img
              src={gallery[3] || gallery[0]}
              alt="Living space"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-slate-950/40 hover:bg-slate-950/20 flex items-center justify-center text-white text-xs font-bold transition-all">
              View All Photos
            </div>
          </div>
        </div>
      </div>

      {/* Main Two-Column Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Column: Details & Intelligence */}
        <div className="lg:col-span-8 space-y-10">
          {/* Key Specs Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Property Specifications</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {listing.bedrooms != null ? (listing.bedrooms === 0 ? 'Studio' : `${listing.bedrooms} BHK`) : '1 Room'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Configuration</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {listing.bathrooms != null ? `${listing.bathrooms} Bath` : 'Attached'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Bathrooms</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                <p className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {listing.sqft ? `${listing.sqft.toLocaleString()} sqft` : '450 sqft'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Carpet Area</p>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-100 dark:border-slate-700">
                <p className="text-xl font-extrabold text-teal-700 dark:text-teal-400 capitalize">
                  {listing.roomType || 'Flat'}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Room Type</p>
              </div>
            </div>

            {listing.description && (
              <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-2">About this home</h3>
                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{listing.description}</p>
              </div>
            )}
          </div>

          {/* Commute Intelligence & Destination Testing */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">
                  Location Intelligence
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  Commute to Workplace / Campus
                </h2>
              </div>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                {formatDistance(dynamicDistanceKm)} away
              </span>
            </div>

            {/* Dynamic Destination Autocomplete inside details page */}
            <div>
              <LocationAutocomplete
                placeholder="Change destination to test commute (e.g. Amity, Infosys, Sector 62)..."
                compact={true}
                showNearbyPills={false}
                onSelect={(place) => setSelectedDestination(place)}
              />
            </div>

            {selectedDestination && listing.latitude && listing.longitude && (
              <CommuteBadge
                propertyLat={listing.latitude}
                propertyLng={listing.longitude}
                propertyTitle={listing.title}
                showAllModes={true}
              />
            )}
          </div>

          {/* Interactive True Cost of Living Breakdown */}
          <div className="bg-gradient-to-br from-white to-teal-50/30 dark:from-slate-900 dark:to-teal-950/30 rounded-3xl border border-teal-200/90 dark:border-slate-800 shadow-md p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">
                  Financial Transparency
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
                  <Sparkles className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                  Itemized True Cost of Living
                </h2>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-teal-700 dark:text-teal-300">{formatCurrency(totalTrueCost)}</span>
                <span className="text-xs text-slate-500 dark:text-slate-400 block">/month true estimate</span>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between items-center bg-white dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Base Monthly Rent</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(baseRent)}</span>
              </div>

              <div className="flex justify-between items-center bg-white dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 block">Food & Daily Meals</span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    {listing.foodIncluded ? '✓ 3 meals included in rent' : 'Cooking / Tiffin estimate'}
                  </span>
                </div>
                <span className={`font-bold ${listing.foodIncluded ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                  {listing.foodIncluded ? '₹0 (Included)' : formatCurrency(food)}
                </span>
              </div>

              <div className="flex justify-between items-center bg-white dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 block">High-Speed Wi-Fi</span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    {listing.internetIncluded ? '✓ High speed Wi-Fi included' : 'Separate broadband estimate'}
                  </span>
                </div>
                <span className={`font-bold ${listing.internetIncluded ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
                  {listing.internetIncluded ? '₹0 (Included)' : formatCurrency(internet)}
                </span>
              </div>

              <div className="flex justify-between items-center bg-white dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 block">Electricity & Utilities</span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">Average meter & common utilities</span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(electricity)}</span>
              </div>

              <div className="flex justify-between items-center bg-white dark:bg-slate-800/80 p-3 rounded-xl border border-slate-200/80 dark:border-slate-700">
                <div>
                  <span className="font-semibold text-slate-700 dark:text-slate-300 block">Estimated Commute ({selectedTransport})</span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    {selectedDestination
                      ? `Based on ${dynamicDistanceKm.toFixed(1)} km to ${selectedDestination.name}`
                      : 'Monthly estimate'}
                  </span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(transport)}</span>
              </div>
            </div>

            {/* Transport mode selector for calculation */}
            <div className="mt-6 pt-4 border-t border-teal-100 dark:border-slate-800">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Simulate by Commute Method:</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'metro', label: `Metro (${formatCurrency(getCommuteCost('metro', dynamicDistanceKm))})` },
                  { id: 'bike', label: `Bike (${formatCurrency(getCommuteCost('bike', dynamicDistanceKm))})` },
                  { id: 'bicycle', label: 'Bicycle (₹0)' },
                  { id: 'walk', label: 'Walk (₹0)' },
                  { id: 'cab', label: `Cab (${formatCurrency(getCommuteCost('cab', dynamicDistanceKm))})` },
                ].map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTransport(t.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                      selectedTransport === t.id
                        ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* AI Review Analysis & Sentiment Summary */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider">
                  Resident Feedback AI
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  AI Review Sentiment & Highlights
                </h2>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 rounded-full font-bold text-xs">
                <ThumbsUp className="w-3.5 h-3.5" />
                92% Positive Sentiment
              </div>
            </div>

            {/* Score category pills */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-2xl border border-slate-100 dark:border-slate-700 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400">Food Quality</p>
                <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">4.6 / 5.0</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-2xl border border-slate-100 dark:border-slate-700 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400">Wi-Fi & Internet</p>
                <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">4.7 / 5.0</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-2xl border border-slate-100 dark:border-slate-700 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400">Safety & Security</p>
                <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">4.8 / 5.0</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-2xl border border-slate-100 dark:border-slate-700 text-center">
                <p className="text-xs text-slate-500 dark:text-slate-400">Cleanliness</p>
                <p className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5">4.5 / 5.0</p>
              </div>
            </div>

            {/* Pros & Cons AI Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-emerald-50/60 dark:bg-emerald-950/40 rounded-2xl p-4 border border-emerald-200/80 dark:border-emerald-800/60">
                <h4 className="text-xs font-bold text-emerald-950 dark:text-emerald-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  Most Praised Highlights
                </h4>
                <ul className="space-y-1.5 text-xs text-emerald-900 dark:text-emerald-200">
                  <li>• High quality, hygienic North & South Indian meals included</li>
                  <li>• Reliable 150 Mbps Wi-Fi with rare downtime</li>
                  <li>• 24/7 biometric entry and attentive caretaker</li>
                </ul>
              </div>

              <div className="bg-amber-50/60 dark:bg-amber-950/40 rounded-2xl p-4 border border-amber-200/80 dark:border-amber-800/60">
                <h4 className="text-xs font-bold text-amber-950 dark:text-amber-300 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                  Things to Keep in Mind
                </h4>
                <ul className="space-y-1.5 text-xs text-amber-900 dark:text-amber-200">
                  <li>• Four-wheeler parking is limited on weekends</li>
                  <li>• Strict 11:00 PM visitor policy for non-residents</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Amenities Grid */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Included Amenities & Perks</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(normalizeAmenities(listing.amenities).length > 0
                ? normalizeAmenities(listing.amenities)
                : ['High-Speed Wi-Fi', 'Air Conditioning', '24/7 Power Backup', 'Housekeeping', 'Security']
              ).map((amenity, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  <Check className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Property Map */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Location & Neighborhood Intelligence</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Located in {listing.neighbourhood}. Easy access to metro, supermarkets, and tech hubs.
            </p>
            <div className="h-[380px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800">
              <PropertyMap listings={[listing]} center={[listing.latitude, listing.longitude]} />
            </div>
          </div>
        </div>

        {/* Right Sticky Booking & Contact Sidebar */}
        <div className="lg:col-span-4">
          <div className="sticky top-28 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xl p-6 sm:p-8 space-y-6">
              <div>
                <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
                  All-Inclusive Living
                </span>
                <div className="flex items-baseline justify-between mt-1">
                  <span className="text-3xl font-black text-slate-900 dark:text-white">{formatCurrency(listing.price)}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">/ month</span>
                </div>
              </div>

              <div className="p-4 bg-teal-50/70 dark:bg-teal-950/40 rounded-2xl border border-teal-200/70 dark:border-teal-800">
                <div className="flex justify-between items-center text-xs font-bold text-teal-900 dark:text-teal-200 mb-1">
                  <span>True Cost Breakdown</span>
                  <span>{formatCurrency(totalTrueCost)}/month</span>
                </div>
                <p className="text-[11px] text-teal-700 dark:text-teal-400 leading-relaxed">
                  Includes rent, estimated electricity, internet, and {selectedTransport} commute.
                </p>
              </div>

              {/* CTAs */}
              <div className="space-y-3">
                <button
                  onClick={handleRequestVisitClick}
                  className="w-full py-3.5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white rounded-2xl font-bold text-sm shadow-xl shadow-teal-600/20 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Request a Free Visit</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      if (!auth) {
                        openAuthGate(
                          { type: 'REQUEST_VISIT', listingId: listing.id, listingTitle: listing.title, onSuccess: () => setEnquiryModalOpen(true) },
                          'Log in to send an inquiry directly to the landlord.'
                        )
                        return
                      }
                      setEnquiryModalOpen(true)
                    }}
                    className="py-2.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5 text-teal-500" />
                    <span>Inquire</span>
                  </button>

                  <button
                    onClick={handleOpenChat}
                    className="py-2.5 bg-cyan-600/10 hover:bg-cyan-600/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Live Chat</span>
                  </button>
                </div>

                <Link
                  to={`/simulator?listingId=${listing.id}`}
                  className="w-full py-3 bg-teal-50 dark:bg-teal-950/50 hover:bg-teal-100 dark:hover:bg-teal-900/60 text-teal-800 dark:text-teal-300 rounded-2xl font-bold text-xs border border-teal-200 dark:border-teal-800 transition-all flex items-center justify-center gap-2 shadow-xs"
                >
                  <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>Financial Resilience Analysis</span>
                </Link>

                <button
                  onClick={() => {
                    if (isCompared) removeFromListings(listing.id)
                    else addToListings(listing)
                  }}
                  className={`w-full py-3 rounded-2xl font-semibold text-xs border transition-all flex items-center justify-center gap-1.5 ${
                    isCompared
                      ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'
                  }`}
                >
                  <Scale className="w-4 h-4" />
                  <span>{isCompared ? 'Added to Comparison' : '+ Compare with other homes'}</span>
                </button>

                <SaveListingButton
                  listingId={listing.id}
                  listing={listing}
                  listingTitle={listing.title}
                  variant="detail"
                  size="md"
                  showText={true}
                  savedText="Saved to Shortlist"
                  unsavedText="Save Property"
                  className="w-full py-3 rounded-2xl font-semibold text-xs justify-center"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-400 dark:text-slate-500">
                🔒 Zero booking deposit • Direct verified owner contact
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Schedule Visit Modal */}
      {visitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 max-w-md w-full relative">
            <button
              onClick={() => setVisitModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {visitSuccess ? (
              <div className="text-center py-8">
                <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Visit Request Sent!</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  The property manager will contact you on WhatsApp / Phone to confirm your scheduled timing.
                </p>
              </div>
            ) : (
              <form onSubmit={handleVisitSubmit} className="space-y-4">
                <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 mb-1">
                  <Calendar className="w-5 h-5" />
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">Schedule Property Visit</h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Request a visit for <strong>{listing.title}</strong>
                </p>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={visitName}
                    onChange={(e) => setVisitName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Phone / WhatsApp Number</label>
                  <input
                    type="tel"
                    required
                    value={visitPhone}
                    onChange={(e) => setVisitPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Preferred Date</label>
                  <input
                    type="date"
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs shadow-md transition-all mt-4"
                >
                  Confirm Visit Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Send Enquiry Modal */}
      {enquiryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 max-w-md w-full relative">
            <button
              onClick={() => setEnquiryModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl"
            >
              <X className="w-5 h-5" />
            </button>

            {enquirySuccess ? (
              <div className="text-center py-8">
                <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white">Inquiry Delivered!</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  The landlord has received your inquiry and can reply directly in real time.
                </p>
              </div>
            ) : (
              <form onSubmit={handleEnquirySubmit} className="space-y-4">
                <div className="flex items-center gap-2 text-teal-600 dark:text-teal-400 mb-1">
                  <Send className="w-5 h-5" />
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">Inquire About Property</h3>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Send a verified inquiry for <strong>{listing.title}</strong>
                </p>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Target Move-in Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={enquiryMoveIn}
                    onChange={(e) => setEnquiryMoveIn(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Your Question / Message <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={enquiryMessage}
                    onChange={(e) => setEnquiryMessage(e.target.value)}
                    placeholder="e.g. Is covered car parking included? Can we move in with 2 roommates? What is the maintenance charge?"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={enquiryLoading || !enquiryMessage.trim()}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs shadow-md transition-all mt-4 disabled:opacity-50 cursor-pointer"
                >
                  {enquiryLoading ? 'Sending...' : 'Send Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Live Chat Drawer */}
      <LiveChatDrawer
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        conversation={activeConversation}
      />

      {/* Photo Viewer Modal */}
      {activePhotoIdx !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <button
            onClick={() => setActivePhotoIdx(null)}
            className="absolute top-6 right-6 text-white p-2 rounded-full bg-white/10 hover:bg-white/20"
            aria-label="Close photo modal"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={gallery[activePhotoIdx]}
            alt="Gallery view"
            className="max-h-[85vh] max-w-full rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  )
}
