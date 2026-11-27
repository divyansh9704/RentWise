import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Compass,
  Sliders,
  Calculator,
  Scale,
  CheckCircle,
  ArrowRight,
  Sparkles,
  MapPin,
  Clock,
  ShieldCheck,
} from 'lucide-react'
import TiltCard from './TiltCard'

export default function HowItWorksSection() {
  const [currentStep, setCurrentStep] = useState<number>(0)

  const steps = [
    {
      num: '01',
      title: 'Discover',
      tagline: 'Explore verified rental properties across Indian tech hubs',
      icon: Compass,
      desc: 'Search by target workplace, college campus, or locality. Set your commute radius from 2 km to 25 km to view verified listings with actual photos and transparent baseline pricing.',
      visualImage: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
      badge: 'Interactive Geo-Spatial Search',
      points: [
        'Radius filter spanning 2km to 25km around your destination',
        'Curated database of 178 properties across NCR, Bengaluru, Pune, Mumbai, Hyderabad',
        'Immediate map & list view toggling with real-time room availability',
      ],
      metricTitle: 'Destination Match',
      metricValue: '18 nearby homes in 5km',
    },
    {
      num: '02',
      title: 'Personalise',
      tagline: 'Define your priorities, lifestyle and Rental DNA',
      icon: Sliders,
      desc: 'RentWise moves beyond simple bedroom count. Customize your budget elasticity, noise tolerance, food preferences, study hours, and commute importance to construct your unique Rental DNA.',
      visualImage: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80',
      badge: 'Multi-Attribute Renter Profiling',
      points: [
        'Commute vs budget trade-off slider sensitivity',
        'Dietary preference matching (Vegetarian, Non-veg, Self-cook)',
        'Air conditioning, power backup, and quiet study room requirements',
      ],
      metricTitle: 'Tenant Archetype',
      metricValue: 'Commute Minimiser (94% Fit)',
    },
    {
      num: '03',
      title: 'Understand',
      tagline: 'Examine True Living Costs and locality metrics',
      icon: Calculator,
      desc: 'Uncover what you will actually spend each month before booking physical visits. RentWise computes electricity averages, food subscriptions, Wi-Fi fees, and security deposit lock-in.',
      visualImage: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80',
      badge: 'Deterministic True Cost Engine',
      points: [
        'Sticker Rent: ₹14,000/mo + Est. Electricity: ₹1,200/mo',
        'Meal Plans: ₹3,500/mo + Fiber Wi-Fi: Included',
        'True Living Cost: ₹18,700/mo (No surprise surcharges)',
      ],
      metricTitle: 'Cost Breakdown',
      metricValue: '₹14k Sticker vs ₹18.7k Real',
    },
    {
      num: '04',
      title: 'Compare',
      tagline: 'Evaluate shortlisted properties side-by-side',
      icon: Scale,
      desc: 'Add up to 3 shortlisted properties to the floating comparison matrix. Weigh safety scores, commute duration, hidden expenses, and amenities on an objective, weighted scorecard.',
      visualImage: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
      badge: 'Side-by-Side Trade-off Scorecard',
      points: [
        'Direct metric comparison with winner highlighting',
        'Safety score (1-5) and walking distance to closest metro',
        'Detailed deposit lock-in period and lock-in agreement terms',
      ],
      metricTitle: 'Comparison Depth',
      metricValue: '14 Comparative Dimensions',
    },
    {
      num: '05',
      title: 'Decide',
      tagline: 'Make an informed rental decision with confidence',
      icon: CheckCircle,
      desc: 'Book verified physical visits, submit direct enquiries to property partners, consult RentWise Copilot for lease analysis, or initiate customer support tickets whenever needed.',
      visualImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
      badge: 'Actionable & Transparent Booking',
      points: [
        'Direct scheduled property visits with partner confirmation',
        'Conversational AI lease & locality questions with RentWise Copilot',
        'Formal complaint reference system (CMP-2026-C6BFC746) for ongoing tenant trust',
      ],
      metricTitle: 'Verified Action',
      metricValue: 'Direct Visit & Lease Guarantee',
    },
  ]

  const active = steps[currentStep]

  return (
    <section
      id="about-section-4"
      className="relative min-h-[92vh] flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-24 bg-slate-50 dark:bg-slate-950 transition-colors"
    >
      <div className="max-w-6xl mx-auto w-full">
        {/* Apple-Style Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-3 h-3 text-emerald-500" />
            <span>THE FIVE-STEP JOURNEY</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            How RentWise Works
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            A structured, transparent five-stage journey designed to take you from initial confusion
            to complete rental clarity.
          </p>
        </div>

        {/* 5-Step Navigation Tabs with Gliding Background */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-10">
          {steps.map((s, idx) => {
            const isSelected = currentStep === idx
            const Icon = s.icon
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setCurrentStep(idx)}
                className={`relative p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between group ${
                  isSelected
                    ? 'border-emerald-500 shadow-xl'
                    : 'bg-white/60 dark:bg-slate-900/40 border-slate-200/80 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-900'
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="activeStepPill"
                    className="absolute inset-0 rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-emerald-500/30 shadow-md"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}

                <div className="relative z-10 w-full">
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`text-xs font-bold transition-colors ${
                        isSelected
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-400'
                      }`}
                    >
                      Stage {s.num}
                    </span>
                    <div
                      className={`p-1.5 rounded-lg transition-colors ${
                        isSelected
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-400 group-hover:text-emerald-500'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <span
                    className={`text-sm font-bold block transition-colors ${
                      isSelected
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white'
                    }`}
                  >
                    {s.title}
                  </span>
                </div>
              </button>
            )
          })}
        </div>

        {/* Active Step Cinematic Stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.num}
            initial={{ opacity: 0, y: 15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -15, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200/80 dark:border-slate-800 shadow-2xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Narrative Content */}
              <div className="lg:col-span-6 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                  <span>Stage {active.num}</span>
                  <span>•</span>
                  <span>{active.title}</span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white leading-tight">
                  {active.tagline}
                </h3>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  {active.desc}
                </p>

                {/* Step Sub-points */}
                <div className="pt-2 space-y-2.5">
                  {active.points.map((pt, i) => (
                    <div key={i} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>

                {/* Step Switch Controls */}
                <div className="pt-4 flex items-center gap-3">
                  {currentStep > 0 && (
                    <button
                      type="button"
                      onClick={() => setCurrentStep((prev) => prev - 1)}
                      className="px-4 py-2 rounded-full border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                    >
                      Previous
                    </button>
                  )}
                  {currentStep < steps.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setCurrentStep((prev) => prev + 1)}
                      className="px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shadow-md cursor-pointer transition-all hover:translate-x-0.5"
                    >
                      <span>Next: {steps[currentStep + 1].title}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Right Column: Visual Stage with TiltCard */}
              <div className="lg:col-span-6">
                <TiltCard
                  className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl group"
                  tiltMax={6}
                  scaleOnHover={1.02}
                >
                  <div className="relative h-64 sm:h-72 overflow-hidden">
                    <img
                      src={active.visualImage}
                      alt={active.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
                  </div>

                  {/* Floating Metric Card Overlay */}
                  <div className="absolute bottom-4 left-4 right-4 p-4 rounded-xl bg-slate-950/80 backdrop-blur-xl border border-white/15 text-white flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider block">
                        {active.metricTitle}
                      </span>
                      <span className="text-sm font-bold text-white">{active.metricValue}</span>
                    </div>
                    <span className="text-xs font-semibold text-slate-300 px-3 py-1 rounded-full bg-white/10 border border-white/10">
                      {active.badge}
                    </span>
                  </div>
                </TiltCard>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
