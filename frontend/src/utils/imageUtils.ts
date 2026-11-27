/**
 * Curated high-resolution property photography and fallback utilities for RentWise
 */

export const PROPERTY_IMAGES = {
  single: [
    'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=800&q=80',
  ],
  double: [
    'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80',
  ],
  triple: [
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=800&q=80',
  ],
  flat: [
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
  ],
  default: [
    'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
  ]
}

export const CITY_IMAGES: Record<string, string> = {
  Pune: 'https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=600&q=80',
  Bengaluru: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=600&q=80',
  Mumbai: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=600&q=80',
  Noida: 'https://images.unsplash.com/photo-1592635196078-9efc76799955?auto=format&fit=crop&w=600&q=80',
  Delhi: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=600&q=80',
  Hyderabad: 'https://images.unsplash.com/photo-1605649487212-47bdab064df8?auto=format&fit=crop&w=600&q=80',
}

/**
 * Get safe property image with multiple fallbacks based on id, room type, or title
 */
export function getListingImage(imageUrl?: string | null, roomType?: string, id?: number): string {
  if (imageUrl && imageUrl.trim().startsWith('http') && !imageUrl.includes('source.unsplash.com')) {
    return imageUrl
  }

  const category = (roomType?.toLowerCase() || 'flat') as keyof typeof PROPERTY_IMAGES
  const pool = PROPERTY_IMAGES[category] || PROPERTY_IMAGES.default
  const index = (id || 0) % pool.length
  return pool[index]
}

/**
 * Generate a 4-photo gallery for listing detail page
 */
export function getListingGallery(imageUrl?: string | null, roomType?: string, id: number = 1): string[] {
  const mainImage = getListingImage(imageUrl, roomType, id)
  const category = (roomType?.toLowerCase() || 'flat') as keyof typeof PROPERTY_IMAGES
  const pool = [...PROPERTY_IMAGES.default, ...(PROPERTY_IMAGES[category] || [])]
  
  const additional = pool.filter(img => img !== mainImage).slice(0, 3)
  return [mainImage, ...additional]
}
