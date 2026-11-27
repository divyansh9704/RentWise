import React, { useState, useEffect, useRef } from 'react'
import { searchPlaces, reverseGeocode, getNearbyPlaces, PlaceItem } from '../../api/maps'
import { useLocationStore } from '../../store/locationStore'
import {
  Search,
  MapPin,
  GraduationCap,
  Train,
  X,
  Sparkles,
  Loader2,
  Navigation,
  Landmark,
  Briefcase,
  AlertCircle,
} from 'lucide-react'

interface LocationAutocompleteProps {
  onSelect?: (place: PlaceItem) => void
  placeholder?: string
  label?: string
  compact?: boolean
  showNearbyPills?: boolean
  className?: string
}

export default function LocationAutocomplete({
  onSelect,
  placeholder = 'Search college, office, area or address across India...',
  label,
  compact = false,
  showNearbyPills = true,
  className = '',
}: LocationAutocompleteProps) {
  const {
    selectedDestination,
    setSelectedDestination,
    setUserCurrentLocation,
    isLocating,
    setIsLocating,
    locationError,
    setLocationError,
    clearDestination,
  } = useLocationStore()

  const [query, setQuery] = useState('')
  const [results, setResults] = useState<PlaceItem[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [nearbyLoading, setNearbyLoading] = useState<string | null>(null)
  const [nearbyItems, setNearbyItems] = useState<PlaceItem[]>([])

  const containerRef = useRef<HTMLDivElement>(null)
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout>>()

  // Debounced search
  useEffect(() => {
    if (!query || query.trim().length < 2) {
      setResults([])
      setIsLoading(false)
      return
    }

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    setIsLoading(true)
    debounceTimerRef.current = setTimeout(async () => {
      try {
        const places = await searchPlaces(query, selectedDestination?.lat, selectedDestination?.lng, 8)
        setResults(places)
        setIsOpen(true)
      } catch (e) {
        console.warn('Search error:', e)
      } finally {
        setIsLoading(false)
      }
    }, 280)

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
      }
    }
  }, [query, selectedDestination?.lat, selectedDestination?.lng])

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelectPlace = (place: PlaceItem) => {
    setSelectedDestination(place)
    setQuery('')
    setIsOpen(false)
    setNearbyItems([])
    if (onSelect) {
      onSelect(place)
    }
  }

  // Handle "Use My Current Location"
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.')
      return
    }

    setIsLocating(true)
    setLocationError(null)

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        try {
          const geocodeRes = await reverseGeocode(latitude, longitude)
          if (geocodeRes) {
            setUserCurrentLocation(geocodeRes)
            const placeObj: PlaceItem = {
              id: `geo-current-${Date.now()}`,
              name: geocodeRes.name || 'Detected Current Location',
              category: 'AREAS',
              type: 'locality',
              address: geocodeRes.address,
              city: geocodeRes.city,
              state: geocodeRes.state,
              postcode: geocodeRes.postcode,
              lat: latitude,
              lng: longitude,
            }
            handleSelectPlace(placeObj)
          } else {
            setLocationError('Unable to reverse geocode your coordinates.')
          }
        } catch {
          setLocationError('Failed to resolve current location details.')
        } finally {
          setIsLocating(false)
        }
      },
      (err) => {
        setIsLocating(false)
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError('Location access was denied. You can search any Indian location manually above.')
        } else {
          setLocationError('Unable to fetch your device coordinates.')
        }
      },
      { timeout: 10000, enableHighAccuracy: true }
    )
  }

  // Handle "Nearby" Discovery
  const handleFetchNearby = async (category: 'college' | 'office' | 'metro' | 'landmark') => {
    const lat = selectedDestination?.lat || 28.5432
    const lng = selectedDestination?.lng || 77.3327
    setNearbyLoading(category)
    try {
      const places = await getNearbyPlaces(lat, lng, category, 10.0)
      setNearbyItems(places)
      setIsOpen(true)
    } catch (e) {
      console.warn('Nearby fetch error:', e)
    } finally {
      setNearbyLoading(null)
    }
  }

  // Group results
  const placesGroup = results.filter((r) => r.category === 'PLACES')
  const areasGroup = results.filter((r) => r.category === 'AREAS')
  const landmarksGroup = results.filter((r) => r.category === 'LANDMARKS')

  const getCategoryIcon = (type: string, cat: string) => {
    if (cat === 'PLACES') {
      return type.includes('univ') || type.includes('college') ? (
        <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400" />
      )
    }
    if (cat === 'LANDMARKS') {
      return type.includes('metro') || type.includes('station') ? (
        <Train className="w-4 h-4 text-purple-600 dark:text-purple-400" />
      ) : (
        <Landmark className="w-4 h-4 text-amber-600 dark:text-amber-400" />
      )
    }
    return <MapPin className="w-4 h-4 text-teal-600 dark:text-teal-400" />
  }

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
          {label}
        </label>
      )}

      {/* If destination is already selected, display clean badge with [Change] */}
      {selectedDestination ? (
        <div className="bg-gradient-to-r from-teal-50/90 via-emerald-50/80 to-slate-50 dark:from-teal-950/50 dark:via-emerald-950/40 dark:to-slate-900 border-2 border-teal-500/80 dark:border-teal-500/60 rounded-2xl p-3.5 flex items-center justify-between shadow-sm animate-in fade-in">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-teal-600/20">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white truncate">
                  {selectedDestination.name}
                </p>
                <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-200/70 dark:bg-teal-900/60 text-teal-900 dark:text-teal-200 capitalize">
                  {selectedDestination.type || selectedDestination.category}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {selectedDestination.address}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={clearDestination}
            className="shrink-0 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-slate-700 shadow-sm transition-all flex items-center gap-1"
          >
            <span>Change</span>
            <X className="w-3 h-3 text-slate-400" />
          </button>
        </div>
      ) : (
        /* Autocomplete Search Box */
        <div className="relative">
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => {
                if (query.trim().length >= 2 || results.length > 0 || nearbyItems.length > 0) {
                  setIsOpen(true)
                }
              }}
              placeholder={placeholder}
              className={`w-full bg-slate-50 dark:bg-slate-800 hover:bg-white dark:hover:bg-slate-750 focus:bg-white dark:focus:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:border-teal-500 rounded-2xl pl-10 pr-10 py-3 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 shadow-sm transition-all ${
                compact ? 'py-2 text-xs' : ''
              }`}
            />
            {isLoading && (
              <Loader2 className="w-4 h-4 text-teal-600 animate-spin absolute right-3.5" />
            )}
            {!isLoading && query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  setResults([])
                }}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 absolute right-3"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Use My Current Location Action Button */}
          <div className="flex flex-wrap items-center justify-between gap-2 mt-2 px-1">
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={isLocating}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-teal-700 dark:text-teal-300 hover:text-teal-800 dark:hover:text-teal-200 bg-teal-50 dark:bg-teal-950/50 hover:bg-teal-100/80 dark:hover:bg-teal-900/60 px-3 py-1.5 rounded-xl border border-teal-200/70 dark:border-teal-800 transition-all shadow-xs"
            >
              {isLocating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-600 dark:text-teal-400" />
                  <span>Detecting your location...</span>
                </>
              ) : (
                <>
                  <Navigation className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  <span>Use my current location</span>
                </>
              )}
            </button>

            {/* Quick nearby discovery shortcuts */}
            {showNearbyPills && (
              <div className="flex items-center gap-1 overflow-x-auto hide-scrollbar py-0.5">
                {[
                  { id: 'college', label: 'Near my college', icon: GraduationCap },
                  { id: 'office', label: 'Near my office', icon: Briefcase },
                  { id: 'metro', label: 'Near metro', icon: Train },
                ].map((item) => {
                  const Icon = item.icon
                  const isLoadingThis = nearbyLoading === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleFetchNearby(item.id as any)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 px-2.5 py-1 rounded-lg transition-colors shrink-0"
                    >
                      {isLoadingThis ? (
                        <Loader2 className="w-3 h-3 animate-spin text-teal-600 dark:text-teal-400" />
                      ) : (
                        <Icon className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                      )}
                      <span>{item.label}</span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {locationError && (
            <div className="mt-2 p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-[11px] flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{locationError}</span>
            </div>
          )}

          {/* Autocomplete Dropdown */}
          {isOpen && (results.length > 0 || nearbyItems.length > 0) && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200/90 dark:border-slate-800 z-50 overflow-hidden max-h-80 overflow-y-auto animate-in fade-in slide-in-from-top-2">
              {/* Nearby discovered items if active */}
              {nearbyItems.length > 0 && (
                <div className="p-2 border-b border-slate-100 dark:border-slate-800 bg-teal-50/40 dark:bg-teal-950/30">
                  <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-teal-800 dark:text-teal-300 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                    Discovered Nearby Places
                  </p>
                  {nearbyItems.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => handleSelectPlace(place)}
                      className="w-full p-2 rounded-xl text-left hover:bg-teal-100/60 dark:hover:bg-teal-900/40 transition-colors flex items-start gap-2.5"
                    >
                      <div className="p-1.5 rounded-lg bg-teal-100 dark:bg-teal-900/60 text-teal-700 dark:text-teal-300 shrink-0 mt-0.5">
                        {getCategoryIcon(place.type, place.category)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">{place.name}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{place.address}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Group: PLACES (Universities, Offices, Companies) */}
              {placesGroup.length > 0 && (
                <div className="p-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Colleges, Universities & Tech Parks
                  </p>
                  {placesGroup.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => handleSelectPlace(place)}
                      className="w-full p-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-start gap-2.5 group"
                    >
                      <div className="p-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900 shrink-0 mt-0.5">
                        {getCategoryIcon(place.type, place.category)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-teal-600 dark:group-hover:text-teal-400">
                          {place.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{place.address}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Group: AREAS (Localities, Sectors, Neighborhoods) */}
              {areasGroup.length > 0 && (
                <div className="p-2 border-b border-slate-100 dark:border-slate-800">
                  <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Localities, Sectors & Hubs
                  </p>
                  {areasGroup.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => handleSelectPlace(place)}
                      className="w-full p-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-start gap-2.5 group"
                    >
                      <div className="p-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 group-hover:bg-teal-100 dark:group-hover:bg-teal-900 shrink-0 mt-0.5">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-teal-600 dark:group-hover:text-teal-400">
                          {place.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{place.address}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Group: LANDMARKS (Metro Stations, Railway Stations) */}
              {landmarksGroup.length > 0 && (
                <div className="p-2">
                  <p className="px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    Metro Stations & Landmarks
                  </p>
                  {landmarksGroup.map((place) => (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => handleSelectPlace(place)}
                      className="w-full p-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-start gap-2.5 group"
                    >
                      <div className="p-1.5 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400 group-hover:bg-purple-100 dark:group-hover:bg-purple-900 shrink-0 mt-0.5">
                        {getCategoryIcon(place.type, place.category)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate group-hover:text-teal-600 dark:group-hover:text-teal-400">
                          {place.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{place.address}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
