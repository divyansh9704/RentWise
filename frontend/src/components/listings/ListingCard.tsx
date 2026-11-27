import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Listing } from '../../types'
import { useComparisonStore } from '../../store/comparisonStore'
import { useLocationStore } from '../../store/locationStore'
import { formatCurrency, formatRent, calculateEstimatedTrueCost } from '../../utils/formatters'
import { getListingImage } from '../../utils/imageUtils'
import { hasAmenity } from '../../utils/amenitiesUtils'
import CommuteBadge from '../location/CommuteBadge'
import SaveListingButton from '../common/SaveListingButton'
import {
  Scale,
  Sparkles,
  MapPin,
  ShieldCheck,
  Check,
  ArrowUpRight,
  ChevronDown,
  Zap,
} from 'lucide-react'

interface ListingCardProps {
  listing: Listing
}

export default function ListingCard({ listing }: ListingCardProps) {
  const { addToListings, removeFromListings, isInComparison } = useComparisonStore()
  const { selectedDestination } = useLocationStore()

  const [showBreakdown, setShowBreakdown] = useState(false)
  const isCompared = isInComparison(listing.id)

  const handleCompareToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isCompared) {
      removeFromListings(listing.id)
    } else {
      addToListings(listing)
    }
  }

  // Dynamic commute distance & transport cost
  let calculatedTransportCost = 1200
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
    calculatedTransportCost = Math.max(
      600,
      Math.min(3000, Math.round(dynamicDistanceKm * 3.0 * 2 * 24))
    )
  }

  // Calculate True Cost of Living
  const trueCost = calculateEstimatedTrueCost(
    listing.price,
    listing.electricityAvg || 1000,
    listing.foodAvg || (listing.foodIncluded ? 0 : 4000),
    listing.internetAvg || (listing.internetIncluded ? 0 : 600),
    calculatedTransportCost,
    listing.foodIncluded || false,
    listing.internetIncluded || false
  )

  const matchScore =
    listing.matchScore || Math.min(98, Math.max(82, 94 - ((listing.id * 3) % 15)))
  const imageUrl = getListingImage(listing.imageUrl, listing.roomType, listing.id)

  const hasWiFi =
    listing.internetIncluded || hasAmenity(listing.amenities, ['wifi', 'wi-fi', 'internet'])
  const hasAC = hasAmenity(listing.amenities, ['ac', 'air condition'])

  const isHighValue = listing.foodIncluded || dynamicDistanceKm <= 2.2 || trueCost / listing.price < 1.35

  return (
    <div className="group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 hover:border-teal-400/90 dark:hover:border-teal-500/70 shadow-subtle-card hover:shadow-2xl hover:shadow-teal-500/10 dark:hover:shadow-teal-950/40 transition-all duration-300 overflow-hidden flex flex-col justify-between hover:-translate-y-1.5 relative">
      {/* 1. Image Viewport */}
      <div className="relative aspect-[16/10] bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <Link to={`/listings/${listing.id}`} className="block w-full h-full">
          <img
            src={imageUrl}
            alt={listing.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
          />
        </Link>

        {/* Ambient Dark Gradient for readable text */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-black/10 to-black/20 pointer-events-none" />

        {/* Top Floating Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10">
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-950/80 backdrop-blur-md text-white shadow-xs capitalize border border-white/10">
            {listing.roomType ? `${listing.roomType} room` : listing.type === 'RENTAL' ? 'PG / Flat' : 'For Sale'}
          </span>
          {listing.foodIncluded ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/90 backdrop-blur-md text-white shadow-xs flex items-center gap-1 border border-emerald-400/30">
              <Check className="w-2.5 h-2.5" /> Food Included
            </span>
          ) : isHighValue ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-500/90 backdrop-blur-md text-white shadow-xs flex items-center gap-1 border border-teal-400/30">
              <Zap className="w-2.5 h-2.5 text-amber-300" /> High Value
            </span>
          ) : null}
        </div>

        {/* Top Right Save Heart Button */}
        <SaveListingButton
          listingId={listing.id}
          listing={listing}
          listingTitle={listing.title}
          variant="card"
          className="absolute top-3 right-3 z-10"
        />

        {/* Bottom Overlay Info */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10">
          <div className="flex items-center gap-1 text-[10px] font-bold text-white bg-teal-950/80 backdrop-blur-md border border-teal-500/40 px-2.5 py-0.5 rounded-lg shadow-xs">
            <Sparkles className="w-3 h-3 text-teal-400" />
            <span>{matchScore}% Match</span>
          </div>

          <div className="text-[10px] font-medium text-slate-200 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/10">
            {selectedDestination
              ? `${dynamicDistanceKm.toFixed(1)} km away`
              : '~15 min commute'}
          </div>
        </div>
      </div>

      {/* 2. Card Content Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Location & Safety Rating */}
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1.5">
            <span className="flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300 truncate">
              <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
              {listing.neighbourhood || 'City Area'}
            </span>
            <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md shrink-0 text-[11px]">
              <ShieldCheck className="w-3 h-3 text-teal-600 dark:text-teal-400" />
              {listing.safetyScore ? `${listing.safetyScore.toFixed(1)} Safety` : '4.8 Safety'}
            </span>
          </div>

          {/* Title */}
          <Link to={`/listings/${listing.id}`}>
            <h3 className="font-bold text-slate-900 dark:text-white text-sm sm:text-base leading-snug line-clamp-1 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
              {listing.title}
            </h3>
          </Link>

          {/* Dynamic Commute Route if Destination Active */}
          {selectedDestination && listing.latitude && listing.longitude && (
            <div className="mt-2">
              <CommuteBadge
                propertyLat={listing.latitude}
                propertyLng={listing.longitude}
                propertyTitle={listing.title}
                compact={true}
              />
            </div>
          )}

          {/* Amenity Chips */}
          <div className="flex flex-wrap items-center gap-1.5 mt-3 text-[11px] text-slate-600 dark:text-slate-400">
            {listing.bedrooms != null && (
              <span className="bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 px-2 py-0.5 rounded-md font-medium">
                {listing.bedrooms === 0 ? 'Studio' : `${listing.bedrooms} BHK`}
              </span>
            )}
            {listing.sqft != null && (
              <span className="bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 px-2 py-0.5 rounded-md font-medium">
                {listing.sqft} sqft
              </span>
            )}
            {hasWiFi && (
              <span className="bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 px-2 py-0.5 rounded-md font-medium">
                Wi-Fi
              </span>
            )}
            {hasAC && (
              <span className="bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 px-2 py-0.5 rounded-md font-medium">
                AC
              </span>
            )}
          </div>
        </div>

        {/* 3. True Cost vs Rent Financial Box with Interactive Popover */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800">
          <div
            onClick={() => setShowBreakdown(!showBreakdown)}
            className="group/tc bg-slate-50/90 dark:bg-slate-850/90 rounded-2xl p-3 border border-slate-200/70 dark:border-slate-750/80 mb-3 cursor-pointer hover:border-teal-400 dark:hover:border-teal-500/80 transition-all relative overflow-hidden"
            title="Click to view True Cost breakdown"
          >
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-[10px] text-slate-400 uppercase font-semibold block">Monthly Rent</span>
                <span className="text-sm font-bold text-slate-900 dark:text-white">
                  {formatRent(listing.price, listing.type)}
                </span>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider flex items-center justify-end gap-1">
                  <Sparkles className="w-2.5 h-2.5 text-teal-600 dark:text-teal-400" />
                  <span>True Cost</span>
                  <ChevronDown
                    className={`w-3 h-3 transition-transform duration-200 ${
                      showBreakdown ? 'rotate-180 text-teal-600' : 'text-slate-400'
                    }`}
                  />
                </span>
                <span className="text-base font-black text-teal-700 dark:text-teal-300">
                  {formatCurrency(trueCost)}/mo
                </span>
              </div>
            </div>

            {/* Interactive True Cost Drawer */}
            {showBreakdown && (
              <div className="mt-2.5 pt-2.5 border-t border-slate-200/60 dark:border-slate-750 text-[11px] space-y-1.5 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Base Rent</span>
                  <span className="font-semibold">{formatCurrency(listing.price)}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Electricity & Utilities</span>
                  <span className="font-semibold">+ ₹{listing.electricityAvg || 1000}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Food & Meals</span>
                  <span
                    className={`font-semibold ${
                      listing.foodIncluded ? 'text-emerald-600 dark:text-emerald-400 font-bold' : ''
                    }`}
                  >
                    {listing.foodIncluded ? '✓ Included (₹0)' : `+ ₹${listing.foodAvg || 4000}`}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Daily Commute Est.</span>
                  <span className="font-semibold">+ ₹{calculatedTransportCost}</span>
                </div>
                <div className="pt-1 border-t border-slate-200/40 dark:border-slate-700/50 flex justify-between font-bold text-teal-700 dark:text-teal-300">
                  <span>Total Monthly Drain</span>
                  <span>{formatCurrency(trueCost)}/mo</span>
                </div>
              </div>
            )}
          </div>

          {/* Action Row */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={handleCompareToggle}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                isCompared
                  ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'
              }`}
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{isCompared ? 'Compared' : '+ Compare'}</span>
            </button>

            <Link
              to={`/listings/${listing.id}`}
              className="py-2 px-3.5 rounded-xl bg-slate-900 hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500 text-white text-xs font-bold transition-all flex items-center gap-1 shadow-xs hover:shadow-md"
            >
              <span>Details</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
