/**
 * Currency, distance, and unit formatters for RentWise
 */

export function formatCurrency(amount: number | null | undefined, suffix: string = ''): string {
  if (amount == null || isNaN(amount)) return '₹0' + suffix
  return `₹${Math.round(amount).toLocaleString('en-IN')}${suffix}`
}

export function formatRent(amount: number | null | undefined, type: string = 'RENTAL'): string {
  const isRental = type === 'RENTAL'
  return formatCurrency(amount, isRental ? '/mo' : '')
}

export function formatDistance(distanceKm: number | null | undefined): string {
  if (distanceKm == null) return ''
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`
  }
  return `${distanceKm.toFixed(1)} km`
}

export function formatCommuteTime(distanceKm: number | null | undefined, mode: string = 'metro'): string {
  if (distanceKm == null) return ''
  let speedKmH = 25 // default metro/bus
  if (mode === 'walk') speedKmH = 4.5
  else if (mode === 'bike') speedKmH = 30
  else if (mode === 'cab') speedKmH = 22
  
  const minutes = Math.max(3, Math.round((distanceKm / speedKmH) * 60))
  return `${minutes} min`
}

export function calculateEstimatedTrueCost(
  baseRent: number,
  electricity: number = 1000,
  food: number = 4000,
  internet: number = 600,
  transport: number = 1200,
  foodIncluded: boolean = false,
  internetIncluded: boolean = false
): number {
  const effectiveFood = foodIncluded ? 0 : food
  const effectiveInternet = internetIncluded ? 0 : internet
  return baseRent + electricity + effectiveFood + effectiveInternet + transport
}
