import { useComparisonStore } from '../../store/comparisonStore'
import { Link } from 'react-router-dom'
import { Scale, X, Trash2, ArrowRight } from 'lucide-react'
import { getListingImage } from '../../utils/imageUtils'
import { formatCurrency } from '../../utils/formatters'

export default function CompareFloatingDrawer() {
  const { selectedListings, removeFromListings, clearComparison, isDrawerOpen, setDrawerOpen } = useComparisonStore()

  if (selectedListings.length === 0) return null

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 max-w-xl w-full px-4 sm:px-0">
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md text-slate-900 dark:text-white rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-4 transition-all animate-in fade-in slide-in-from-bottom-5">
        <div className="flex items-center justify-between mb-3 border-b border-slate-200 dark:border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-teal-500/15 dark:bg-teal-500/20 text-teal-600 dark:text-teal-400 flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm tracking-wide">
              Compare Homes ({selectedListings.length}/4)
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={clearComparison}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
            <button
              onClick={() => setDrawerOpen(!isDrawerOpen)}
              className="text-slate-400 hover:text-slate-900 dark:hover:text-white p-1 rounded-lg cursor-pointer"
              aria-label="Close drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Selected cards preview */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1 hide-scrollbar">
            {selectedListings.map((listing) => (
              <div
                key={listing.id}
                className="relative group shrink-0 w-28 bg-slate-50 dark:bg-slate-800/90 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 p-1.5 text-left"
              >
                <img
                  src={getListingImage(listing.imageUrl, listing.roomType, listing.id)}
                  alt={listing.title}
                  className="w-full h-12 object-cover rounded-lg mb-1"
                />
                <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate">{listing.title}</p>
                <p className="text-[10px] text-teal-600 dark:text-teal-400 font-bold">{formatCurrency(listing.price)}/month</p>
                <button
                  onClick={() => removeFromListings(listing.id)}
                  className="absolute top-1 right-1 w-4 h-4 bg-white/90 dark:bg-slate-900/80 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity shadow-xs cursor-pointer"
                  aria-label="Remove item"
                >
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            ))}
          </div>

          <Link
            to="/compare"
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700 text-white font-medium text-xs sm:text-sm shadow-md transition-all"
          >
            Compare Now
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
