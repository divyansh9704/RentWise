import React from 'react'
import { motion } from 'framer-motion'
import { Heart } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useAuthGateStore } from '../../store/authGateStore'
import { useObservedPreferencesStore } from '../../store/observedPreferencesStore'
import { useSavedListings, useSaveListing, useUnsaveListing } from '../../hooks/useSavedListings'
import type { Listing } from '../../types'

interface SaveListingButtonProps {
  listingId: number
  listing?: Listing
  listingTitle?: string
  variant?: 'card' | 'detail' | 'inline' | 'icon' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  className?: string
  showText?: boolean
  savedText?: string
  unsavedText?: string
}

export default function SaveListingButton({
  listingId,
  listing,
  listingTitle,
  variant = 'card',
  size = 'md',
  className = '',
  showText = false,
  savedText = 'Saved',
  unsavedText = 'Save',
}: SaveListingButtonProps) {
  const { isAuthenticated } = useAuthStore()
  const { openAuthGate } = useAuthGateStore()
  const auth = isAuthenticated()

  const { data: savedListings } = useSavedListings()
  const saveMutation = useSaveListing()
  const unsaveMutation = useUnsaveListing()

  const isSaved = Boolean(auth && savedListings?.some((sl) => sl.listing.id === listingId))
  const isPending = saveMutation.isPending || unsaveMutation.isPending

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (isPending) return

    if (!auth) {
      const title = listingTitle || listing?.title || `Property #${listingId}`
      openAuthGate(
        {
          type: 'SAVE_LISTING',
          listingId,
          listingTitle: title,
        },
        `Create an account or log in to save "${title}" to your personalized shortlist.`
      )
      return
    }

    if (isSaved) {
      unsaveMutation.mutate(listingId)
    } else {
      saveMutation.mutate({ listingId, listing })
      if (listing) {
        useObservedPreferencesStore.getState().logInteraction(listing, 'save')
      }
    }
  }

  // Sizing definitions
  const iconSizes = {
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5 sm:w-4 sm:h-4',
    lg: 'w-4 h-4 sm:w-5 sm:h-5',
  }

  // Variant styling
  let containerStyles = ''
  if (variant === 'card') {
    containerStyles =
      'p-2 bg-white/90 dark:bg-slate-900/90 hover:bg-white dark:hover:bg-slate-800 backdrop-blur-md rounded-full shadow-md border border-white/20 dark:border-white/10'
  } else if (variant === 'detail') {
    containerStyles =
      'p-2 sm:p-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750 rounded-xl shadow-xs'
  } else if (variant === 'inline') {
    containerStyles =
      'px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-xs font-bold'
  } else if (variant === 'icon') {
    containerStyles = 'p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800'
  } else if (variant === 'dark') {
    containerStyles =
      'p-3 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-700 text-white shadow-sm'
  }

  return (
    <motion.button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      whileTap={{ scale: 0.86 }}
      animate={{ scale: isSaved ? [1, 1.25, 0.95, 1] : 1 }}
      transition={{ duration: 0.28, ease: [0.175, 0.885, 0.32, 1.275] }}
      className={`inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer select-none disabled:opacity-60 ${containerStyles} ${className}`}
      title={isSaved ? 'Remove from saved shortlist' : 'Save to shortlist'}
      aria-label={isSaved ? 'Remove property from saved properties' : 'Save property to shortlist'}
      aria-pressed={isSaved}
    >
      <Heart
        className={`${iconSizes[size]} transition-colors duration-200 ${
          isSaved
            ? 'fill-rose-500 text-rose-500'
            : 'text-slate-500 dark:text-slate-400 hover:text-rose-500 dark:hover:text-rose-400'
        }`}
      />
      {showText && (
        <span
          className={`text-xs font-bold ${
            isSaved ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-200'
          }`}
        >
          {isSaved ? savedText : unsavedText}
        </span>
      )}
    </motion.button>
  )
}
