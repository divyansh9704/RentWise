import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BrandLogo from '../../../components/common/BrandLogo'
import ThemeToggle from '../../../components/common/ThemeToggle'
import { Home, Compass, ArrowLeft } from 'lucide-react'

export interface AboutNavigationProps {
  onExploreClick: () => void
}

export default function AboutNavigation({ onExploreClick }: AboutNavigationProps) {
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-40 w-full px-4 sm:px-6 lg:px-8 pt-3 pb-2 transition-all">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-2xl border border-slate-200/80 dark:border-slate-800/90 rounded-2xl shadow-subtle-card px-4 sm:px-6 h-16 flex items-center justify-between transition-all">
          {/* LEFT: Brand Logo */}
          <div className="flex items-center gap-3">
            <Link to="/" className="cursor-pointer" title="Return to RentWise Home">
              <BrandLogo size="md" showTagline={false} />
            </Link>
            <span className="hidden sm:inline-block text-[11px] font-semibold tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-500/25">
              STORY & ARCHITECTURE
            </span>
          </div>

          {/* RIGHT: Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            {/* Back to Home Button */}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
              <span>Back to Home</span>
            </Link>

            {/* Explore RentWise Button */}
            <button
              type="button"
              onClick={onExploreClick}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Explore Listings</span>
            </button>

            {/* Theme Toggle */}
            <div className="pl-1 border-l border-slate-200 dark:border-slate-800">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
