import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Compass, ArrowRight } from 'lucide-react'

export interface ExploreRentWiseCTAProps {
  onExplore?: () => void
}

export default function ExploreRentWiseCTA({ onExplore }: ExploreRentWiseCTAProps) {
  const navigate = useNavigate()

  const handleClick = () => {
    if (onExplore) {
      onExplore()
    } else {
      navigate('/')
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-40 pointer-events-auto">
      <button
        type="button"
        onClick={handleClick}
        className="group inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-2xl shadow-emerald-600/35 hover:shadow-emerald-500/50 border border-white/25 transition-all transform hover:scale-105 active:scale-95 cursor-pointer backdrop-blur-xl"
        title="Explore RentWise properties and recommendations"
        aria-label="Explore RentWise"
      >
        <Compass className="w-4 h-4 text-emerald-200 group-hover:rotate-45 transition-transform" />
        <span className="tracking-wide">Explore RentWise</span>
        <ArrowRight className="w-3.5 h-3.5 text-emerald-200 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  )
}
