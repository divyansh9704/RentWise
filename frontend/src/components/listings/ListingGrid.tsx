import React from 'react'
import type { Listing } from '../../types'
import ListingCard from './ListingCard'
import { SearchX, RotateCcw } from 'lucide-react'

interface ListingGridProps {
  listings: Listing[]
  isLoading: boolean
  totalElements?: number
  onResetFilters?: () => void
}

export default function ListingGrid({
  listings,
  isLoading,
  onResetFilters,
}: ListingGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 overflow-hidden animate-pulse shadow-sm"
          >
            <div className="aspect-[16/10] bg-slate-200 dark:bg-slate-800" />
            <div className="p-5 space-y-3">
              <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full w-24" />
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-full w-3/4" />
              <div className="h-3 bg-slate-100 dark:bg-slate-850 rounded-full w-1/2" />
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded-lg w-20" />
                <div className="h-5 bg-teal-100 dark:bg-teal-950 rounded-lg w-24" />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (listings.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-12 text-center max-w-lg mx-auto my-8 shadow-sm space-y-4">
        <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-3xl flex items-center justify-center mx-auto">
          <SearchX className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          No homes match your current filters
        </h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm leading-relaxed">
          Try expanding your price range, increasing your search radius, or clearing strict constraints.
        </p>
        {onResetFilters && (
          <button
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs shadow transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All Filters</span>
          </button>
        )}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  )
}
