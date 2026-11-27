import React, { useState, useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowDown, Sparkles, ShieldCheck, Zap, Compass, Building2, MapPin } from 'lucide-react'

export interface AboutHeroSceneProps {
  onDiscoverClick: () => void
}

export default function AboutHeroScene({ onDiscoverClick }: AboutHeroSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  // Interactive 3D mouse tracking with smooth spring damping
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const springConfig = { damping: 25, stiffness: 120 }
  const smoothRotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [64, 48]), springConfig)
  const smoothRotateZ = useSpring(useTransform(mouseX, [-0.5, 0.5], [-52, -28]), springConfig)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    mouseX.set(x)
    mouseY.set(y)
  }

  const handleMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  return (
    <section
      id="about-section-1"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[96vh] flex flex-col justify-center items-center text-center px-4 sm:px-6 lg:px-8 py-24 overflow-hidden select-none"
    >
      {/* Studio Ambient Volumetric Lighting Glows */}
      <div className="absolute inset-0 bg-radial from-emerald-500/18 via-teal-950/20 to-transparent blur-3xl pointer-events-none" />
      <div className="absolute top-1/4 -left-44 w-[550px] h-[550px] bg-emerald-500/12 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-44 w-[550px] h-[550px] bg-teal-500/12 rounded-full blur-[140px] pointer-events-none" />

      {/* Floating Ambient Atmosphere Motes */}
      <motion.div
        animate={{ y: [-15, 15, -15], x: [-10, 10, -10], opacity: [0.2, 0.5, 0.2] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/3 left-1/4 w-32 h-32 rounded-full bg-emerald-400/10 blur-2xl pointer-events-none"
      />
      <motion.div
        animate={{ y: [15, -15, 15], x: [10, -10, 10], opacity: [0.15, 0.45, 0.15] }}
        transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-1/3 right-1/4 w-44 h-44 rounded-full bg-teal-400/10 blur-2xl pointer-events-none"
      />

      {/* Floating 3D Architectural Co-Living Model Background */}
      <div className="absolute inset-0 flex items-center justify-center opacity-45 sm:opacity-55 dark:opacity-50 pointer-events-none">
        <div
          className="relative w-[420px] h-[420px] sm:w-[580px] sm:h-[580px]"
          style={{
            perspective: '1500px',
            perspectiveOrigin: '50% 32%',
          }}
        >
          {/* Spring-damped 3D World */}
          <motion.div
            className="w-full h-full relative"
            style={{
              transformStyle: 'preserve-3d',
              rotateX: smoothRotateX,
              rotateZ: smoothRotateZ,
            }}
          >
            {/* Ground Grid Slab with Specular Radial Glow */}
            <div
              className="absolute inset-[-20px] rounded-3xl border border-emerald-500/25"
              style={{
                transform: 'translateZ(-8px)',
                background: `
                  radial-gradient(circle at center, rgba(16,185,129,0.22) 0%, rgba(15,23,42,0.85) 65%, transparent 85%),
                  linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)
                `,
                backgroundSize: '100% 100%, 32px 32px, 32px 32px',
                boxShadow: 'inset 0 0 120px rgba(11, 17, 32, 0.98)',
              }}
            />

            {/* Deep Contact Shadow underneath Building */}
            <div
              className="absolute left-[50px] top-[50px] w-[320px] h-[320px] sm:left-[80px] sm:top-[80px] sm:w-[420px] sm:h-[420px] bg-black/90 rounded-3xl blur-2xl"
              style={{ transform: 'translateZ(-4px)' }}
            />

            {/* Level 0: Plaza Podium Slab */}
            <div
              className="absolute left-[55px] top-[55px] w-[310px] h-[310px] sm:left-[80px] sm:top-[80px] sm:w-[420px] sm:h-[420px] rounded-3xl border border-slate-700/70 bg-gradient-to-br from-slate-800 to-slate-950 shadow-2xl"
              style={{
                transformStyle: 'preserve-3d',
                transform: 'translateZ(20px)',
              }}
            >
              {/* Plaza Perimeter Lighting & Paved Walkway */}
              <div className="absolute bottom-4 left-6 right-6 h-9 flex items-center justify-between px-4 border-t border-emerald-500/30 bg-emerald-950/40 rounded-xl">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-md shadow-emerald-400" />
                <div className="h-0.5 w-32 bg-gradient-to-r from-emerald-500/40 via-emerald-400/90 to-emerald-500/40" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-md shadow-emerald-400" />
              </div>
              <div className="absolute top-3 left-3 w-2 h-2 rounded-full bg-emerald-400/70" />
              <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-emerald-400/70" />
            </div>

            {/* Level 1: Main Residential Block with Warm Living Spaces */}
            <div
              className="absolute left-[85px] top-[85px] w-[250px] h-[250px] sm:left-[120px] sm:top-[120px] sm:w-[340px] sm:h-[340px] rounded-2xl border border-slate-600/80 bg-gradient-to-br from-slate-700 via-slate-850 to-slate-950 shadow-2xl p-4 flex flex-col justify-between"
              style={{
                transformStyle: 'preserve-3d',
                transform: 'translateZ(90px)',
              }}
            >
              <div className="grid grid-cols-3 gap-3">
                <div className="h-9 rounded-xl bg-amber-400/35 border border-amber-300/50 flex items-center justify-center shadow-inner">
                  <div className="w-4 h-4 rounded-full bg-amber-300/50 blur-xs" />
                </div>
                <div className="h-9 rounded-xl bg-emerald-400/45 border border-emerald-300/60 flex items-center justify-center shadow-md shadow-emerald-500/30">
                  <div className="w-4 h-4 rounded-full bg-emerald-300/70 blur-xs animate-pulse" />
                </div>
                <div className="h-9 rounded-xl bg-amber-400/35 border border-amber-300/50 flex items-center justify-center">
                  <div className="w-4 h-4 rounded-full bg-amber-300/50 blur-xs" />
                </div>
              </div>
              {/* Glass Balcony with Specular Edge */}
              <div className="h-7 rounded-xl backdrop-blur-md bg-white/15 border border-white/30 flex items-center px-3 justify-between shadow-lg">
                <div className="w-16 h-1 bg-gradient-to-r from-white/20 via-white/60 to-white/20 rounded-full" />
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </div>
            </div>

            {/* Level 2: Cantilevered Sky Suites with Ambient Edge */}
            <div
              className="absolute left-[110px] top-[110px] w-[200px] h-[200px] sm:left-[155px] sm:top-[155px] sm:w-[270px] sm:h-[270px] rounded-2xl border border-emerald-500/50 bg-gradient-to-br from-slate-800 to-emerald-950/90 shadow-2xl p-3.5"
              style={{
                transformStyle: 'preserve-3d',
                transform: 'translateZ(170px)',
              }}
            >
              <div className="flex justify-between items-center h-full">
                <div className="w-11 h-11 rounded-xl bg-amber-400/30 border border-amber-300/40 flex items-center justify-center shadow-sm">
                  <div className="w-5 h-5 rounded-full bg-amber-200/50 blur-xs" />
                </div>
                <div className="w-11 h-11 rounded-xl bg-emerald-400/50 border border-emerald-300/60 flex items-center justify-center shadow-md">
                  <div className="w-5 h-5 rounded-full bg-emerald-200/60 blur-xs animate-ping" />
                </div>
              </div>
            </div>

            {/* Level 3: Rooftop Infinity Terrace & Pergola Trellis */}
            <div
              className="absolute left-[140px] top-[140px] w-[140px] h-[140px] sm:left-[195px] sm:top-[195px] sm:w-[190px] sm:h-[190px] rounded-xl border border-emerald-400/60 bg-emerald-950/95 shadow-emerald-500/35 shadow-2xl flex flex-col justify-between p-2.5"
              style={{
                transformStyle: 'preserve-3d',
                transform: 'translateZ(245px)',
              }}
            >
              <div className="flex justify-between gap-1">
                {[1, 2, 3, 4, 5].map((b) => (
                  <div key={b} className="flex-1 h-1.5 rounded-xs bg-slate-300/40 border-b border-slate-400/60" />
                ))}
              </div>
              <div className="flex items-center justify-center">
                <span className="w-4 h-4 rounded-full bg-emerald-400 animate-pulse shadow-xl shadow-emerald-400" />
              </div>
              <div className="h-1 bg-gradient-to-r from-emerald-500/50 via-teal-400/90 to-emerald-500/50 rounded-full" />
            </div>

            {/* Floating 3D Spec Badges in Space */}
            <div
              className="absolute -left-8 top-16 hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 backdrop-blur-xl border border-emerald-500/40 text-emerald-300 text-xs font-bold shadow-2xl"
              style={{ transform: 'translateZ(200px)' }}
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>94% Match Fit</span>
            </div>

            <div
              className="absolute -right-6 bottom-20 hidden sm:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 backdrop-blur-xl border border-white/20 text-white text-xs font-bold shadow-2xl"
              style={{ transform: 'translateZ(150px)' }}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>100% Power Backup</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Foreground Hero Narrative Content */}
      <div className="relative max-w-4xl mx-auto z-10 space-y-7 sm:space-y-9">
        {/* Apple-Style Refined Eyebrow Pill */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold tracking-wider uppercase shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
          <span>A NEW STANDARD FOR URBAN LIVING</span>
        </motion.div>

        {/* Wordmark Headline */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-4"
        >
          <span className="block text-xs sm:text-sm font-semibold tracking-[0.35em] text-slate-500 dark:text-slate-400 uppercase">
            RENTWISE
          </span>
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.08]">
            Finding a home should feel{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-400 dark:from-emerald-300 dark:via-teal-300 dark:to-emerald-200">
              exciting,
            </span>
            <br />
            not overwhelming.
          </h1>
        </motion.div>

        {/* Supporting Editorial Prose */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="text-base sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal"
        >
          An intelligent rental decision platform designed to help you discover a place that fits
          your life, priorities and budget across India's vibrant tech cities.
        </motion.p>

        {/* Floating Feature Badges */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap items-center justify-center gap-3 pt-2"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 shadow-md hover:scale-105 transition-transform">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>178 Curated Properties</span>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 shadow-md hover:scale-105 transition-transform">
            <Zap className="w-3.5 h-3.5 text-teal-500" />
            <span>True Cost Transparency</span>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 shadow-md hover:scale-105 transition-transform">
            <Compass className="w-3.5 h-3.5 text-emerald-500" />
            <span>Deterministic AI Matching</span>
          </div>
        </motion.div>

        {/* CTA Button Group */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button
            type="button"
            onClick={onDiscoverClick}
            className="group px-8 py-4 rounded-full bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-xl shadow-emerald-600/30 hover:shadow-emerald-500/40 transition-all flex items-center gap-2.5 cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <span>Discover Our Story</span>
            <ArrowDown className="w-4 h-4 group-hover:translate-y-1 transition-transform" />
          </button>
        </motion.div>
      </div>

      {/* Subtle Scroll Down Prompt Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.8, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, delay: 1 }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 text-slate-400 dark:text-slate-500 pointer-events-none"
      >
        <span className="text-[10px] font-medium tracking-widest uppercase">Scroll to Explore</span>
        <ArrowDown className="w-3.5 h-3.5" />
      </motion.div>
    </section>
  )
}
