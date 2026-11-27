import React, { useState, useEffect } from 'react'

interface AnimatedScoreProps {
  score: number
  tier?: 'gold' | 'silver' | 'bronze' | 'standard'
  size?: 'sm' | 'md' | 'lg' | 'ring'
}

export default function AnimatedScore({
  score,
  tier = 'standard',
  size = 'md',
}: AnimatedScoreProps) {
  const [displayScore, setDisplayScore] = useState<number>(0)

  useEffect(() => {
    let start = 0
    const end = Math.min(99, Math.max(0, score))
    if (end === 0) {
      setDisplayScore(0)
      return
    }

    const duration = 650 // ms (fast, smooth, never sluggish)
    const stepTime = 16
    const totalSteps = duration / stepTime
    const increment = end / totalSteps

    const timer = setInterval(() => {
      start += increment
      if (start >= end) {
        setDisplayScore(end)
        clearInterval(timer)
      } else {
        setDisplayScore(Math.round(start))
      }
    }, stepTime)

    return () => clearInterval(timer)
  }, [score])

  // Circular ring progress mode for 2026 AI Dashboard
  if (size === 'ring') {
    const strokeDashoffset = 100 - displayScore
    return (
      <div className="relative inline-flex items-center justify-center filter drop-shadow-[0_0_12px_rgba(20,184,166,0.35)]">
        <svg className="w-24 h-24 sm:w-28 sm:h-28 -rotate-90 transform" viewBox="0 0 36 36">
          <defs>
            <linearGradient id="scoreRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#2dd4bf" />
              <stop offset="50%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
          {/* Background circle track */}
          <path
            className="text-slate-800/80 dark:text-slate-800"
            strokeWidth="3.5"
            stroke="currentColor"
            fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
          {/* Animated score circle with radiant gradient */}
          <path
            stroke="url(#scoreRingGrad)"
            className="transition-all duration-700 ease-out"
            strokeDasharray="100, 100"
            strokeDashoffset={strokeDashoffset}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
          />
        </svg>
        <div className="absolute flex flex-col items-center justify-center">
          <span className="text-2xl sm:text-3xl font-black text-white">{displayScore}%</span>
          <span className="text-[9px] uppercase font-bold text-teal-400">Match</span>
        </div>
      </div>
    )
  }

  const tierColors = {
    gold: 'bg-emerald-500 text-slate-950 ring-emerald-400/40 shadow-emerald-500/20',
    silver: 'bg-teal-500 text-slate-950 ring-teal-400/40 shadow-teal-500/20',
    bronze: 'bg-amber-500 text-slate-950 ring-amber-400/40 shadow-amber-500/20',
    standard: 'bg-slate-700 text-white ring-slate-600 shadow-slate-900/20',
  }

  const sizes = {
    sm: 'text-xs px-2.5 py-1',
    md: 'text-sm px-3.5 py-1.5 font-black',
    lg: 'text-base px-4 py-2 font-black',
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full shadow-md ring-2 transition-all font-black ${
        tierColors[tier] || tierColors.standard
      } ${sizes[size as 'sm' | 'md' | 'lg'] || sizes.md}`}
    >
      <span>{displayScore}%</span>
      <span className="text-[10px] uppercase font-bold opacity-80">Match</span>
    </span>
  )
}
