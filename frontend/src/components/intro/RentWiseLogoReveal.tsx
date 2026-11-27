import React from 'react'
import { motion } from 'framer-motion'

/**
 * RentWiseLogoReveal:
 * Dimensional convergence into the emerald rounded-square 'R' emblem with bevels,
 * studio specular light sweep, smooth slide to the left, staggered reveal of the
 * uppercase RENTWISE wordmark with expanding letter spacing, and minimal indicator:
 * "Initializing AI Rental Decision Engine..."
 */
export default function RentWiseLogoReveal() {
  return (
    <div className="relative flex flex-col items-center justify-center select-none px-4">
      {/* Volumetric Center Glow */}
      <div className="absolute w-[450px] h-[350px] bg-radial from-emerald-500/20 via-teal-500/10 to-transparent blur-3xl pointer-events-none" />

      {/* Main Container for Emblem + Wordmark */}
      <div className="relative flex flex-col sm:flex-row items-center justify-center gap-5 sm:gap-7 z-10">
        {/* 3D Emerald Rounded-Square Emblem */}
        <motion.div
          initial={{ scale: 0.2, opacity: 0, rotateY: -45 }}
          animate={{
            scale: 1,
            opacity: 1,
            rotateY: 0,
            x: [0, 0, -10],
          }}
          transition={{
            scale: { duration: 1.2, ease: [0.16, 1, 0.3, 1] },
            opacity: { duration: 0.8 },
            rotateY: { duration: 1.4, ease: 'easeOut' },
            x: { delay: 1.0, duration: 1.0, ease: [0.16, 1, 0.3, 1] },
          }}
          className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl p-1.5 flex items-center justify-center"
          style={{
            background: 'linear-gradient(135deg, #34d399 0%, #10b981 40%, #059669 85%, #047857 100%)',
            boxShadow: `
              0 25px 60px -10px rgba(16, 185, 129, 0.55),
              0 0 0 1px rgba(255, 255, 255, 0.3) inset,
              0 2px 6px rgba(255, 255, 255, 0.45) inset,
              0 -2px 8px rgba(0, 0, 0, 0.35) inset
            `,
          }}
        >
          {/* Specular Studio Light Sweep */}
          <motion.div
            initial={{ x: '-160%', opacity: 0 }}
            animate={{ x: '190%', opacity: [0, 0.9, 0] }}
            transition={{ delay: 0.8, duration: 1.4, ease: 'easeInOut' }}
            className="absolute inset-0 rounded-3xl pointer-events-none overflow-hidden"
            style={{
              background: 'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.75) 50%, transparent 80%)',
            }}
          />

          {/* Geometric White Architectural 'R' SVG Icon */}
          <svg
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-14 h-14 sm:w-16 sm:h-16 text-white drop-shadow-lg"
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
        </motion.div>

        {/* Wordmark: RENTWISE in Clean Uppercase Typography */}
        <motion.div
          initial={{ opacity: 0, x: -20, filter: 'blur(8px)' }}
          animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
          transition={{ delay: 0.9, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col items-center sm:items-start text-center sm:text-left"
        >
          <motion.div
            initial={{ letterSpacing: '0.04em' }}
            animate={{ letterSpacing: '0.24em' }}
            transition={{ delay: 1.0, duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="text-4xl sm:text-6xl font-black text-white uppercase tracking-wider"
          >
            RENT<span className="text-emerald-400">WISE</span>
          </motion.div>
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4, duration: 0.8 }}
            className="text-xs sm:text-sm font-bold tracking-[0.35em] uppercase text-slate-300 mt-1"
          >
            AI Rental Decision Engine
          </motion.span>
        </motion.div>
      </div>

      {/* Minimal Indicator: "Initializing AI Rental Decision Engine..." */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="mt-10 sm:mt-12 flex flex-col items-center gap-3 z-10"
      >
        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>Initializing AI Rental Decision Engine...</span>
        </div>

        {/* Sleek Progress Track Filling to 100% */}
        <div className="w-64 sm:w-80 h-1.5 bg-slate-800/80 rounded-full overflow-hidden border border-slate-700/60 p-0.5">
          <motion.div
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ delay: 1.0, duration: 2.8, ease: 'easeInOut' }}
            className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-300 rounded-full shadow-sm shadow-emerald-400/50"
          />
        </div>

        <span className="text-[10px] font-semibold text-emerald-400/90 tracking-widest uppercase">
          RENTWISE INTELLIGENCE • DECISION ENGINE
        </span>
      </motion.div>
    </div>
  )
}
