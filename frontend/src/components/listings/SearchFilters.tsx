import React, { useState, useEffect } from 'react'
import type { SearchParams } from '../../types'
import { ROOM_TYPES, TRANSPORT_MODES } from '../../types'
import { formatCurrency } from '../../utils/formatters'
import LocationAutocomplete from '../location/LocationAutocomplete'
import { useLocationStore } from '../../store/locationStore'
import {
  SlidersHorizontal,
  RotateCcw,
  ShieldCheck,
  Utensils,
  Sparkles,
  Navigation,
} from 'lucide-react'
import type { PlaceItem } from '../../api/maps'

interface SearchFiltersProps {
  onSearch: (params: SearchParams) => void
  initialParams?: SearchParams
  totalResults?: number
  isSearching?: boolean
}

export default function SearchFilters({
  onSearch,
  initialParams,
  totalResults,
  isSearching = false,
}: SearchFiltersProps) {
  const { selectedDestination, searchRadius, setSearchRadius, setSelectedDestination, clearDestination } =
    useLocationStore()

  // Local Draft States (User edits these without immediately triggering requests)
  const [draftDestination, setDraftDestination] = useState<PlaceItem | null>(selectedDestination)
  const [draftRadius, setDraftRadius] = useState<number>(searchRadius || 15)
  const [draftMaxPrice, setDraftMaxPrice] = useState<number>(initialParams?.maxPrice || 35000)
  const [draftMinPrice, setDraftMinPrice] = useState<number>(initialParams?.minPrice || 0)
  const [draftRoomType, setDraftRoomType] = useState<string>(initialParams?.roomType || 'all')
  const [draftFoodIncluded, setDraftFoodIncluded] = useState<boolean>(
    initialParams?.foodIncluded || false
  )
  const [draftSafetyMin, setDraftSafetyMin] = useState<number>(initialParams?.safetyMin || 3.5)
  const [draftTransportMode, setDraftTransportMode] = useState<string>('metro')

  // Keep draft in sync if external selection occurs
  useEffect(() => {
    setDraftDestination(selectedDestination)
  }, [selectedDestination])

  useEffect(() => {
    setDraftRadius(searchRadius)
  }, [searchRadius])

  // Count active non-default filters
  const activeFilterCount =
    (draftDestination ? 1 : 0) +
    (draftMaxPrice < 35000 ? 1 : 0) +
    (draftRoomType !== 'all' ? 1 : 0) +
    (draftFoodIncluded ? 1 : 0) +
    (draftSafetyMin > 3.5 ? 1 : 0)

  const handleApply = () => {
    if (draftDestination) {
      setSelectedDestination(draftDestination)
    }
    setSearchRadius(draftRadius)

    onSearch({
      neighbourhood: draftDestination?.city || undefined,
      lat: draftDestination?.lat || undefined,
      lng: draftDestination?.lng || undefined,
      radius: draftDestination ? draftRadius : undefined,
      minPrice: draftMinPrice > 0 ? draftMinPrice : undefined,
      maxPrice: draftMaxPrice < 40000 ? draftMaxPrice : undefined,
      roomType: draftRoomType !== 'all' ? draftRoomType : undefined,
      foodIncluded: draftFoodIncluded ? true : undefined,
      safetyMin: draftSafetyMin > 0 ? draftSafetyMin : undefined,
      page: 0,
    })
  }

  const handleReset = () => {
    clearDestination()
    setDraftDestination(null)
    setDraftRadius(15)
    setDraftMinPrice(0)
    setDraftMaxPrice(40000)
    setDraftRoomType('all')
    setDraftFoodIncluded(false)
    setDraftSafetyMin(3.5)
    setDraftTransportMode('metro')

    onSearch({
      neighbourhood: undefined,
      lat: undefined,
      lng: undefined,
      radius: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      roomType: undefined,
      foodIncluded: undefined,
      safetyMin: undefined,
      page: 0,
      size: 18,
    })
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden flex flex-col max-h-[calc(100vh-8.5rem)] sticky top-24 transition-all">
      {/* 1. Header Area (Non-scrolling) */}
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-white dark:bg-slate-900 z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center shadow-xs">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm">Filters</h3>
              {activeFilterCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300">
                  {activeFilterCount} active
                </span>
              )}
            </div>
            {totalResults != null && (
              <p className="text-[11px] text-slate-400 dark:text-slate-500">
                {totalResults} properties found
              </p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="text-xs text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 transition-colors flex items-center gap-1 font-semibold"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* 2. Scrollable Body Area with Custom Scrollbar */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">
        {/* Destination Search */}
        <div>
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">
            Destination / Locality
          </label>
          <LocationAutocomplete
            onSelect={(place) => setDraftDestination(place)}
            placeholder="Search college, office, area or address..."
            compact={true}
            showNearbyPills={false}
          />
        </div>

        {/* Search Radius Pills */}
        {draftDestination && (
          <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4 animate-in fade-in">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                Search Radius
              </label>
              <span className="text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md">
                Within {draftRadius} km
              </span>
            </div>
            <div className="flex gap-1.5 pt-1">
              {[2, 5, 10, 15, 25].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setDraftRadius(r)}
                  className={`flex-1 py-1 rounded-lg text-xs font-semibold border transition-all ${
                    draftRadius === r
                      ? 'bg-teal-600 text-white border-teal-600 shadow-xs font-bold'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                  }`}
                >
                  {r}km
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Monthly Budget Slider */}
        <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Max Monthly Rent
            </label>
            <span className="text-xs font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2.5 py-0.5 rounded-md">
              {formatCurrency(draftMaxPrice)}/month
            </span>
          </div>
          <input
            type="range"
            min="5000"
            max="40000"
            step="500"
            value={draftMaxPrice}
            onChange={(e) => setDraftMaxPrice(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600"
          />
          <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500">
            <span>₹5,000</span>
            <span>₹20,000</span>
            <span>₹40,000+</span>
          </div>
        </div>

        {/* Room Configuration */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2 uppercase tracking-wider">
            Room Category
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {ROOM_TYPES.map((rt) => (
              <button
                key={rt.value}
                type="button"
                onClick={() => setDraftRoomType(rt.value)}
                className={`p-2 rounded-xl text-left border transition-all ${
                  draftRoomType === rt.value
                    ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-600 text-teal-900 dark:text-teal-200 font-semibold ring-1 ring-teal-500'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                }`}
              >
                <p className="text-xs">{rt.label}</p>
              </button>
            ))}
          </div>
        </div>

        {/* True Cost / Food Inclusion Toggle */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2 uppercase tracking-wider">
            True Cost Factors
          </label>

          <label
            className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
              draftFoodIncluded
                ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-500 text-emerald-950 dark:text-emerald-200 ring-1 ring-emerald-500'
                : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-750'
            }`}
          >
            <div className="flex items-center gap-2">
              <Utensils className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <div>
                <p className="text-xs font-bold">Food / Mess Included</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500">
                  Saves ₹3,500 - ₹5,000/month
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={draftFoodIncluded}
              onChange={(e) => setDraftFoodIncluded(e.target.checked)}
              className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500 accent-teal-600"
            />
          </label>
        </div>

        {/* Min Safety Score */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              Min Safety Score
            </label>
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
              {draftSafetyMin.toFixed(1)} / 5.0
            </span>
          </div>
          <input
            type="range"
            min="3.0"
            max="5.0"
            step="0.1"
            value={draftSafetyMin}
            onChange={(e) => setDraftSafetyMin(Number(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600"
          />
        </div>

        {/* Commute Method */}
        <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2 uppercase tracking-wider">
            Commute Method
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {TRANSPORT_MODES.slice(0, 3).map((mode) => (
              <button
                key={mode.value}
                type="button"
                onClick={() => setDraftTransportMode(mode.value)}
                className={`p-2 rounded-xl text-center border transition-all ${
                  draftTransportMode === mode.value
                    ? 'bg-teal-600 text-white border-teal-600 shadow-xs font-bold'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                }`}
              >
                <div className="text-sm">{mode.icon}</div>
                <span className="text-[10px] font-semibold block mt-0.5">{mode.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. Sticky Action Area at Bottom (Apply & Reset) */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shrink-0 flex items-center gap-2">
        <button
          type="button"
          onClick={handleReset}
          className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-bold text-xs transition-colors"
        >
          Reset
        </button>

        <button
          type="button"
          onClick={handleApply}
          disabled={isSearching}
          className="flex-1 py-2.5 bg-slate-950 hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-teal-400" />
          <span>Apply Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
        </button>
      </div>
    </div>
  )
}