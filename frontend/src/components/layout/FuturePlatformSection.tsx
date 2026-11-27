import React from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Sparkles,
  Calculator,
  Scale,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react'

interface BenefitCard {
  route: string
  icon: React.ReactNode
  badge: string
  title: string
  tagline: string
  description: string
  highlights: string[]
  actionLabel: string
  gradient: string
  borderHover: string
}

const RENTER_BENEFITS: BenefitCard[] = [
  {
    route: '/dna',
    icon: <Sparkles className="w-5 h-5 text-teal-400" />,
    badge: 'Rental DNA & AI Matching',
    title: 'Discover Properties Matching Your Priorities',
    tagline: 'Personalized Lifestyle Fit',
    description:
      'Zero keyword guessing. Filter through 178 curated urban homes ranked by your commute preferences, safety requirements, and lifestyle priorities.',
    highlights: [
      'Multi-modal transit commute scoring',
      'Neighborhood safety & walkability rating',
      'Honest amenities without misleading filters',
    ],
    actionLabel: 'Explore AI Matching',
    gradient: 'from-teal-500/10 via-slate-900 to-slate-900',
    borderHover: 'hover:border-teal-500/50',
  },
  {
    route: '/resilience',
    icon: <Calculator className="w-5 h-5 text-cyan-400" />,
    badge: 'Financial Resilience',
    title: 'Understand True Living Cost Before Committing',
    tagline: 'Transparent Cashflow Analysis',
    description:
      'Rent is only part of the story. Reveal hidden society maintenance, peak electricity bills, daily commute costs, and deposit terms in one clear budget view.',
    highlights: [
      'Society maintenance & utility estimates',
      'Daily work transit expense projections',
      'Realistic monthly rent-to-income resilience test',
    ],
    actionLabel: 'Calculate Living Cost',
    gradient: 'from-cyan-500/10 via-slate-900 to-slate-900',
    borderHover: 'hover:border-cyan-500/50',
  },
  {
    route: '/compare',
    icon: <Scale className="w-5 h-5 text-indigo-400" />,
    badge: 'MCDA Decision Engine',
    title: 'Compare Locations & Make Confident Decisions',
    tagline: 'Objective Multi-Criteria Analysis',
    description:
      'Eliminate decision fatigue with mathematical TOPSIS ranking. Compare candidate homes side-by-side across square footage, deposit, and daily commute time.',
    highlights: [
      'Side-by-side trade-off matrix',
      'Objective TOPSIS mathematical weighting',
      'Clear trade-off explanations without bias',
    ],
    actionLabel: 'Compare Properties',
    gradient: 'from-indigo-500/10 via-slate-900 to-slate-900',
    borderHover: 'hover:border-indigo-500/50',
  },
]

export default function FuturePlatformSection() {
  return (
    <section className="mb-16 pt-4 border-b border-slate-800 pb-16">
      {/* Section Header */}
      <div className="max-w-3xl mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-xs font-bold uppercase tracking-wider mb-4">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Tenant Decision Intelligence</span>
        </div>
        <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight">
          Make Smarter Rental Decisions
        </h3>
        <p className="mt-3 text-sm text-slate-400 leading-relaxed">
          RentWise empowers urban renters in India with algorithmic precision, verified property data, and complete cost transparency across major tech corridors.
        </p>
      </div>

      {/* 3 Renter Benefit Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {RENTER_BENEFITS.map((benefit, idx) => (
          <Link key={benefit.route} to={benefit.route} className="flex group">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: idx * 0.1 }}
              whileHover={{ y: -4 }}
              className={`w-full relative p-6 rounded-2xl bg-gradient-to-b ${benefit.gradient} border border-slate-800 ${benefit.borderHover} transition-all duration-300 flex flex-col justify-between shadow-lg`}
            >
              <div>
                {/* Header: Icon + Badge */}
                <div className="flex items-center justify-between mb-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center">
                    {benefit.icon}
                  </div>
                  <span className="text-[11px] font-bold text-slate-400 bg-slate-800/60 px-2.5 py-0.5 rounded-full border border-slate-700/50">
                    {benefit.badge}
                  </span>
                </div>

                {/* Title & Tagline */}
                <div className="text-[11px] font-semibold text-teal-400 tracking-wide uppercase mb-1">
                  {benefit.tagline}
                </div>
                <h4 className="text-base sm:text-lg font-bold text-white group-hover:text-teal-300 transition-colors leading-snug mb-3">
                  {benefit.title}
                </h4>

                <p className="text-xs text-slate-400 leading-relaxed mb-5">
                  {benefit.description}
                </p>

                {/* Bullet Highlights */}
                <ul className="space-y-2 mb-6">
                  {benefit.highlights.map((highlight, hIdx) => (
                    <li key={hIdx} className="flex items-start gap-2 text-[12px] text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Button */}
              <div className="pt-4 border-t border-slate-800/70 flex items-center justify-between text-xs font-semibold text-teal-400 group-hover:text-teal-300">
                <span>{benefit.actionLabel}</span>
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </motion.div>
          </Link>
        ))}
      </div>
    </section>
  )
}
