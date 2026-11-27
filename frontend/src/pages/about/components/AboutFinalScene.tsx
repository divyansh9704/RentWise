import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight, Compass, Home, Sparkles } from 'lucide-react'
import TiltCard from './TiltCard'

export interface AboutFinalSceneProps {
  onExploreClick: () => void
}

export default function AboutFinalScene({ onExploreClick }: AboutFinalSceneProps) {
  return (
    <section
      id="about-section-8"
      className="relative min-h-[92vh] flex flex-col justify-center items-center text-center px-4 sm:px-6 lg:px-8 py-28 overflow-hidden select-none"
    >
      {/* Volumetric Center Glow & Radial Gradient */}
      <div className="absolute inset-0 bg-radial from-emerald-500/18 via-teal-950/25 to-transparent blur-3xl pointer-events-none" />

      {/* Floating Ambient Atmosphere Motes */}
      <motion.div
        animate={{ y: [-20, 20, -20], x: [-15, 15, -15], opacity: [0.2, 0.5, 0.2] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 left-1/3 w-40 h-40 rounded-full bg-emerald-400/10 blur-3xl pointer-events-none"
      />

      {/* Radiant 3D Emerald Emblem */}
      <div className="relative mb-10 flex items-center justify-center">
        <TiltCard
          tiltMax={10}
          scaleOnHover={1.05}
          className="rounded-3xl cursor-pointer"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl p-2 flex items-center justify-center shadow-2xl overflow-hidden"
            style={{
              background:
                'linear-gradient(135deg, #34d399 0%, #10b981 40%, #059669 85%, #047857 100%)',
              boxShadow:
                '0 25px 65px -10px rgba(16, 185, 129, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.3) inset',
            }}
          >
            {/* Specular Light Sweep */}
            <motion.div
              initial={{ x: '-150%', opacity: 0 }}
              animate={{ x: '180%', opacity: [0, 0.85, 0] }}
              transition={{ duration: 3, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
              className="absolute inset-0 rounded-3xl pointer-events-none overflow-hidden"
              style={{
                background:
                  'linear-gradient(105deg, transparent 20%, rgba(255,255,255,0.7) 50%, transparent 80%)',
              }}
            />

            {/* Architectural 'R' SVG Icon */}
            <svg
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-16 h-16 sm:w-18 sm:h-18 text-white drop-shadow-md"
            >
              <path
                d="M 12 36 V 12 L 24 6 L 36 12 V 22 C 36 26.5 32.5 30 28 30 H 18"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 23 28 L 34 40"
                stroke="currentColor"
                strokeWidth="4.2"
                strokeLinecap="round"
              />
              <path
                d="M 24 13 L 26 18 L 31 20 L 26 22 L 24 27 L 22 22 L 17 20 L 22 18 Z"
                fill="currentColor"
                className="text-amber-200"
              />
              <circle cx="18" cy="24" r="2" fill="currentColor" />
            </svg>
          </motion.div>
        </TiltCard>
      </div>

      {/* Main Narrative Conclusion */}
      <div className="relative max-w-3xl mx-auto space-y-6 z-10">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-4"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-3 h-3 text-emerald-500" />
            <span>THE CLEAR HORIZON</span>
          </div>
          <h2 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Your next place.{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400 dark:from-emerald-300 dark:via-teal-300 dark:to-emerald-200">
              Your next chapter.
            </span>
          </h2>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="text-base sm:text-xl text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed font-normal"
        >
          Make your next rental decision with greater clarity, honest living costs, and verified
          peace of mind.
        </motion.p>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="pt-6 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button
            type="button"
            onClick={onExploreClick}
            className="w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-xl shadow-emerald-600/30 hover:shadow-emerald-500/40 transition-all flex items-center justify-center gap-2 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Compass className="w-4 h-4" />
            <span>Explore RentWise</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <Link
            to="/"
            className="w-full sm:w-auto px-6 py-4 rounded-full bg-white dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold text-sm transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5 active:translate-y-0"
          >
            <Home className="w-4 h-4 text-slate-400" />
            <span>Back to Home</span>
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
