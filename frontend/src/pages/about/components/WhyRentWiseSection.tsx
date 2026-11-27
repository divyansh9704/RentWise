import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  AlertTriangle,
  Receipt,
  MapPin,
  Scale,
  Compass,
  CheckCircle2,
  Building,
  Sparkles,
  ArrowRight,
  TrendingUp,
} from 'lucide-react'
import TiltCard from './TiltCard'

export default function WhyRentWiseSection() {
  const [activeFriction, setActiveFriction] = useState<number>(1)

  const frictionPoints = [
    {
      id: 0,
      icon: Building,
      title: 'Scattered & Confusing Choices',
      tagline: 'Endless unstructured listings with conflicting floor plans and fake amenities',
      problem:
        'Renters scroll through hundreds of unverified ads across multiple portals with outdated photos, conflicting occupancy terms, and zero objective verification.',
      rentwiseSolution:
        '178 rigorously curated and verified property records with standardized amenities, true photos, and audited floor plans.',
      badge: 'Uncurated Chaos',
      badgeColor: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
      image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 1,
      icon: Receipt,
      title: 'The Hidden Cost Trap',
      tagline: 'Sticker rent looks cheap, until utility bills and food expenses arrive',
      problem:
        'A room listed at ₹12,000/mo quickly spirals past ₹18,500/mo once you add commercial electricity tariffs, maintenance markups, separate high-speed Wi-Fi, and daily meals.',
      rentwiseSolution:
        'Deterministic True Cost of Living Engine calculating realistic out-of-pocket monthly outlay before you commit.',
      badge: '+35% Hidden Surprises',
      badgeColor: 'text-rose-500 bg-rose-500/10 border-rose-500/20',
      image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 2,
      icon: MapPin,
      title: 'Locality & Transit Realities',
      tagline: 'Misleading "5 minutes from metro" marketing promises',
      problem:
        'Properties claim to be walking distance from tech parks or universities, but require hazardous road crossings, poorly lit alleys, or chronic monsoon waterlogging.',
      rentwiseSolution:
        'Precise multi-modal transit calculations, pedestrian accessibility auditing, and objective neighbourhood safety scoring.',
      badge: 'Misleading Proximity',
      badgeColor: 'text-purple-500 bg-purple-500/10 border-purple-500/20',
      image: 'https://images.unsplash.com/photo-1592635196078-9efc76799955?auto=format&fit=crop&w=800&q=80',
    },
    {
      id: 3,
      icon: Scale,
      title: 'Imbalanced Trade-Offs',
      tagline: 'Mental fatigue comparing unequal accommodation options',
      problem:
        'Is an ₹11,000 1RK with an 8 km daily commute better than a ₹14,500 fully-managed co-living suite next to your office? Traditional portals leave you guessing.',
      rentwiseSolution:
        'Side-by-side weighted comparison matrix analyzing true commute hours, total expenses, and lifestyle amenities.',
      badge: 'Comparison Paralysis',
      badgeColor: 'text-blue-500 bg-blue-500/10 border-blue-500/20',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
    },
  ]

  const active = frictionPoints[activeFriction]

  return (
    <section
      id="about-section-2"
      className="relative min-h-[92vh] flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-24 bg-slate-100/60 dark:bg-slate-900/40 border-y border-slate-200/80 dark:border-slate-800/80 transition-colors"
    >
      <div className="max-w-6xl mx-auto w-full">
        {/* Apple-Style Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-3 h-3 text-emerald-500" />
            <span>THE RENTAL PARADOX</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Renting is more than finding four walls.
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            Finding accommodation in Indian cities is filled with hidden costs, misleading commute
            claims, and confusing trade-offs. Here is what RentWise set out to solve.
          </p>
        </div>

        {/* Interactive Problem vs Solution Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Interactive Friction Selector with Gliding Background */}
          <div className="lg:col-span-5 space-y-3">
            {frictionPoints.map((item, idx) => {
              const Icon = item.icon
              const isSelected = activeFriction === idx
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveFriction(idx)}
                  className={`relative w-full text-left p-4.5 rounded-2xl border transition-all flex items-start gap-4 cursor-pointer group ${
                    isSelected
                      ? 'border-emerald-500/60 shadow-xl shadow-emerald-500/5'
                      : 'border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-850/40 hover:bg-white dark:hover:bg-slate-800/80'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeFrictionPill"
                      className="absolute inset-0 rounded-2xl bg-white dark:bg-slate-800/95 ring-1 ring-emerald-500/30 shadow-md"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}

                  <div className="relative z-10 flex items-start gap-4 w-full">
                    <div
                      className={`p-3 rounded-xl transition-colors shrink-0 ${
                        isSelected
                          ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:text-emerald-500'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h3
                          className={`text-sm sm:text-base font-bold transition-colors ${
                            isSelected
                              ? 'text-slate-900 dark:text-white'
                              : 'text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white'
                          }`}
                        >
                          {item.title}
                        </h3>
                        {isSelected && (
                          <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/25">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        {item.tagline}
                      </p>
                    </div>
                  </div>
                </button>
              )
            })}
          </div>

          {/* Right Column: Visual Stage with TiltCard & Contrast Breakdown */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 15, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -15, scale: 0.98 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <TiltCard
                  className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6"
                  tiltMax={5}
                  scaleOnHover={1.01}
                >
                  {/* Photo Header Preview with Ambient Glow */}
                  <div className="relative h-44 sm:h-52 rounded-2xl overflow-hidden border border-slate-200/60 dark:border-slate-800 shadow-md">
                    <img
                      src={active.image}
                      alt={active.title}
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                      <div>
                        <h4 className="text-lg sm:text-xl font-black drop-shadow-md">
                          {active.title}
                        </h4>
                        <span className="text-xs text-slate-300 drop-shadow-sm">{active.tagline}</span>
                      </div>
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full backdrop-blur-md border ${active.badgeColor}`}
                      >
                        {active.badge}
                      </span>
                    </div>
                  </div>

                  {/* The Traditional Pain Point */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/60 dark:border-rose-900/40 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wide">
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                      <span>The Traditional Rental Pain</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                      {active.problem}
                    </p>
                  </div>

                  {/* The RentWise Engineered Solution */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 uppercase tracking-wide">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>How RentWise Solves This</span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                      {active.rentwiseSolution}
                    </p>
                  </div>

                  {/* Bottom Callout Banner */}
                  <div className="pt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1.5 font-medium">
                      <Compass className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Deterministic Decision Logic</span>
                    </div>
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      178 Curated Properties
                    </span>
                  </div>
                </TiltCard>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Transition Anchor Statement */}
        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-slate-900 dark:bg-slate-800 text-white font-bold text-xs sm:text-sm shadow-xl hover:scale-105 transition-transform">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>RentWise brings the important rental decisions together in one place.</span>
          </div>
        </div>
      </div>
    </section>
  )
}
