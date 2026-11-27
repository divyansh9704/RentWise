/**
 * Safely normalizes any incoming amenities representation
 * (array, JSON string, comma-separated string, object, null, undefined)
 * into a clean, trimmed array of strings: string[]
 */
export function normalizeAmenities(raw: unknown): string[] {
  if (!raw) return []

  // 1. Already an array
  if (Array.isArray(raw)) {
    return raw
      .map((item) => {
        if (typeof item === 'string') return item.trim()
        if (item && typeof item === 'object') {
          return (
            (item as any).name ||
            (item as any).label ||
            (item as any).title ||
            (item as any).amenity ||
            JSON.stringify(item)
          )
            .toString()
            .trim()
        }
        return String(item).trim()
      })
      .filter((s) => s.length > 0 && s !== 'null' && s !== 'undefined')
  }

  // 2. String handling
  if (typeof raw === 'string') {
    const trimmed = raw.trim()
    if (!trimmed || trimmed === 'null' || trimmed === 'undefined') return []

    // 2A. JSON-encoded array string e.g. '["Wi-Fi", "AC", "Laundry"]'
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (Array.isArray(parsed)) {
          return normalizeAmenities(parsed)
        }
      } catch {
        // Strip outer brackets and split
        const cleaned = trimmed.replace(/^\[|\]$/g, '')
        return normalizeAmenities(cleaned)
      }
    }

    // 2B. JSON-encoded object string e.g. '{"wifi": true, "ac": true}'
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        const parsed = JSON.parse(trimmed)
        if (parsed && typeof parsed === 'object') {
          return Object.entries(parsed)
            .filter(([_, val]) => Boolean(val))
            .map(([key]) => key.trim())
            .filter(Boolean)
        }
      } catch {
        // Continue to delimiter check
      }
    }

    // 2C. Delimited string e.g. "Wi-Fi, AC, Laundry" or "Wi-Fi; AC; Laundry"
    return trimmed
      .split(/[,;|/\n]/)
      .map((s) => s.replace(/["'\\]/g, '').trim())
      .filter((s) => s.length > 0 && s !== 'null' && s !== 'undefined')
  }

  // 3. Object with boolean/string values e.g. { wifi: true, ac: true }
  if (typeof raw === 'object') {
    return Object.entries(raw as Record<string, unknown>)
      .filter(([_, val]) => Boolean(val))
      .map(([key]) => key.trim())
      .filter(Boolean)
  }

  return []
}

/**
 * Checks whether an amenity is present in a property's amenities representation.
 * Supports multiple search keys and case-insensitive matching.
 */
export function hasAmenity(amenitiesRaw: unknown, searchKeys: string | string[]): boolean {
  const list = normalizeAmenities(amenitiesRaw)
  if (list.length === 0) return false

  const keys = Array.isArray(searchKeys) ? searchKeys : [searchKeys]
  const lowerList = list.map((a) => a.toLowerCase().replace(/[^a-z0-9]/g, ''))

  return keys.some((k) => {
    const lk = k.toLowerCase().replace(/[^a-z0-9]/g, '')
    if (!lk) return false
    return lowerList.some((item) => item.includes(lk) || lk.includes(item))
  })
}
