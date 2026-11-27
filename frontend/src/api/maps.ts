import aiClient from './aiClient'

export interface PlaceItem {
  id: string
  name: string
  category: 'PLACES' | 'AREAS' | 'LANDMARKS'
  type: string
  address: string
  city?: string
  state?: string
  postcode?: string
  lat: number
  lng: number
}

export interface GeocodeResult {
  lat: number
  lng: number
  address: string
  name?: string
  city?: string
  state?: string
  postcode?: string
  category?: string
}

export interface CommuteModeInfo {
  mode: 'walk' | 'metro' | 'bike' | 'bicycle' | 'cab'
  label: string
  icon: string
  distance_km: number
  duration_min: number
  monthly_cost: number
  description: string
}

export interface CommuteResult {
  distance_km: number
  straight_distance_km: number
  modes: CommuteModeInfo[]
  fallback_used: boolean
}

/**
 * Dynamically search real places across India (Colleges, IT parks, localities, metro stations)
 */
export async function searchPlaces(query: string, lat?: number, lng?: number, limit: number = 8): Promise<PlaceItem[]> {
  if (!query || query.trim().length < 2) return []
  try {
    const res = await aiClient.get<PlaceItem[]>('/maps/autocomplete', {
      params: {
        q: query.trim(),
        lat: lat != null ? lat : undefined,
        lng: lng != null ? lng : undefined,
        limit,
      },
    })
    return res.data || []
  } catch (err) {
    console.warn('Autocomplete lookup warning:', err)
    return []
  }
}

/**
 * Reverse geocode device coordinates into locality and city for 'Use my current location'
 */
export async function reverseGeocode(lat: number, lng: number): Promise<GeocodeResult | null> {
  try {
    const res = await aiClient.get<GeocodeResult>('/maps/reverse', {
      params: { lat, lng },
    })
    return res.data
  } catch (err) {
    console.warn('Reverse geocode warning:', err)
    return null
  }
}

/**
 * Discover real nearby colleges, IT parks, metro stations around coordinates
 */
export async function getNearbyPlaces(
  lat: number,
  lng: number,
  type: 'college' | 'office' | 'metro' | 'landmark',
  radiusKm: number = 5.0
): Promise<PlaceItem[]> {
  try {
    const res = await aiClient.get<PlaceItem[]>('/maps/nearby', {
      params: { lat, lng, type, radius_km: radiusKm },
    })
    return res.data || []
  } catch (err) {
    console.warn('Nearby places warning:', err)
    return []
  }
}

/**
 * Calculate multi-modal commute times and monthly travel expenses between two points
 */
export async function getCommuteInfo(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number
): Promise<CommuteResult | null> {
  try {
    const res = await aiClient.post<CommuteResult>('/maps/commute', {
      origin_lat: originLat,
      origin_lng: originLng,
      dest_lat: destLat,
      dest_lng: destLng,
    })
    return res.data
  } catch (err) {
    console.warn('Commute calculation warning:', err)
    return null
  }
}
