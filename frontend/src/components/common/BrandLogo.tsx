import React from 'react'
import { Link } from 'react-router-dom'

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg'
  showText?: boolean
  showTagline?: boolean
  linkToHome?: boolean
  className?: string
}

export default function BrandLogo({
  size = 'md',
  showText = true,
  showTagline = true,
  linkToHome = true,
  className = '',
}: BrandLogoProps) {
  const iconSizes = {
    sm: 'w-8 h-8 rounded-xl',
    md: 'w-9 h-9 rounded-xl',
    lg: 'w-11 h-11 rounded-2xl',
  }

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  }

  const taglineSizes = {
    sm: 'text-[8px]',
    md: 'text-[9px]',
    lg: 'text-[10px]',
  }

  const LogoContent = (
    <div className={`inline-flex items-center gap-2.5 group select-none ${className}`}>
      {/* 2026 Architectural R + House + Location Pin + Spark Mark */}
      <div
        className={`${iconSizes[size]} relative bg-gradient-to-tr from-teal-600 via-teal-500 to-emerald-400 p-1.5 flex items-center justify-center shadow-md shadow-teal-600/20 group-hover:shadow-teal-500/40 group-hover:scale-105 transition-all duration-300`}
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full text-white"
        >
          {/* House Roofline & Modern R Arch */}
          <path
            d="M 12 36 V 12 L 24 6 L 36 12 V 22 C 36 26.5 32.5 30 28 30 H 18"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Location Pin Base & R Diagonal Leg */}
          <path
            d="M 23 28 L 34 40"
            stroke="currentColor"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          {/* Smart AI Sparkle Diamond */}
          <path
            d="M 24 13 L 26 18 L 31 20 L 26 22 L 24 27 L 22 22 L 17 20 L 22 18 Z"
            fill="currentColor"
            className="text-amber-200"
          />
          {/* Anchor Dot */}
          <circle cx="18" cy="24" r="2" fill="currentColor" />
        </svg>
      </div>

      {/* Brand Text: RENTWISE */}
      {showText && (
        <div className="flex flex-col justify-center">
          <span
            className={`font-black tracking-tight leading-none text-slate-900 dark:text-white ${textSizes[size]}`}
          >
            RENT<span className="text-teal-600 dark:text-teal-400">WISE</span>
          </span>
          {showTagline && (
            <span
              className={`font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-0.5 ${taglineSizes[size]}`}
            >
              AI Rental Platform
            </span>
          )}
        </div>
      )}
    </div>
  )

  if (linkToHome) {
    return (
      <Link to="/" className="inline-block cursor-pointer">
        {LogoContent}
      </Link>
    )
  }

  return LogoContent
}
