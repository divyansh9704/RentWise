import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  Dna,
  Calculator,
  Navigation,
  Scale,
  Bot,
  ShieldAlert,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  MapPin,
  Clock,
  ShieldCheck,
  Check,
  Zap,
  DollarSign,
  Send,
  HelpCircle,
  AlertTriangle,
  Lightbulb,
} from 'lucide-react'
import TiltCard from './TiltCard'

export default function RentWiseIntelligenceSection() {
  const [selectedFeature, setSelectedFeature] = useState<number>(0)

  // 1. AI MATCH ENGINE STATE
  const [matchCandidate, setMatchCandidate] = useState<'boston' | 'generic'>('boston')

  // 2. TRUE COST STATE
  const [interactiveRent, setInteractiveRent] = useState<number>(14000)
  const estPower = 1200
  const estFood = 3500
  const estWifi = 0 // Included in verified properties
  const estDepositOpportunity = Math.round((interactiveRent * 2 * 0.06) / 12)
  const totalTrueOutlay = interactiveRent + estPower + estFood + estWifi + estDepositOpportunity
  const trueCostDelta = Math.round(((totalTrueOutlay - interactiveRent) / interactiveRent) * 100)

  // 3. RENTAL DNA STATE
  const [selectedArchetype, setSelectedArchetype] = useState<string>('Commute')
  const archetypes: Record<
    string,
    {
      label: string
      commute: number
      budget: number
      safety: number
      noise: string
      fit: number
      desc: string
    }
  > = {
    Commute: {
      label: 'Commute Minimiser',
      commute: 95,
      budget: 72,
      safety: 88,
      noise: 'Strict Quiet Hours',
      fit: 94,
      desc: 'Prioritizes walking to tech parks and metro stations. Willing to pay slight premium to save 90+ minutes daily in traffic.',
    },
    Budget: {
      label: 'Budget Balancer',
      commute: 68,
      budget: 96,
      safety: 82,
      noise: 'Moderate',
      fit: 91,
      desc: 'Optimizes for lowest out-of-pocket monthly outlay with zero deposit surprises and transparent utility tariffs.',
    },
    Comfort: {
      label: 'Comfort & Luxury',
      commute: 82,
      budget: 60,
      safety: 98,
      noise: 'Ultra Quiet',
      fit: 96,
      desc: 'Demands soundproof private suites, daily chef meals, rooftop lounge, and 100% AC generator backup.',
    },
    Social: {
      label: 'Social Co-Living',
      commute: 76,
      budget: 84,
      safety: 86,
      noise: 'Vibrant Events',
      fit: 89,
      desc: 'Thrives in collaborative coworking lounges, community gaming zones, and organized weekend tech dinners.',
    },
  }

  // 4. LOCALITY STATE
  const [localityLayer, setLocalityLayer] = useState<'metro' | 'lighting' | 'drainage' | 'parks'>('metro')

  // 5. COMPARE MATRIX STATE
  const [compareFilter, setCompareFilter] = useState<'all' | 'financials' | 'amenities'>('all')

  // 6. COPILOT AI STATE
  const [copilotQuestion, setCopilotQuestion] = useState<string>(
    'Does Stanza Boston House include 100% power backup for AC?'
  )
  const [copilotAnswer, setCopilotAnswer] = useState<{
    text: string
    confidence: number
    verifiedBadge: string
  }>({
    text: 'Yes. Stanza Boston House provides 24/7 dual-diesel generator backup that powers high-load appliances including 1.5-ton AC units, study desks, and gigabit fiber routers.',
    confidence: 99,
    verifiedBadge: 'Verified Lease Specification #BZ-62',
  })

  const copilotPrompts = [
    {
      q: 'Does Boston House have 100% power backup for AC?',
      a: 'Yes. Stanza Boston House provides 24/7 dual-diesel generator backup that powers high-load appliances including 1.5-ton AC units, study desks, and gigabit fiber routers.',
      c: 99,
      badge: 'Verified Lease Specification #BZ-62',
    },
    {
      q: 'What is the true monthly cost including daily meals?',
      a: 'The sticker rent is ₹13,500/mo. Three daily chef-curated meals are included at zero surcharge. Average AC electricity is ₹1,100/mo, bringing total true monthly outlay to ₹15,200/mo.',
      c: 98,
      badge: 'Audited Utility Pack #NOI-62',
    },
    {
      q: 'How far is the nearest metro station on foot?',
      a: 'Noida Electronic City Metro Station (Blue Line) is exactly 450 meters away via a well-lit, paved pedestrian sidewalk—approximately a 5-minute walk.',
      c: 100,
      badge: 'Physical Pedestrian Audit 2026',
    },
  ]

  // 7. FINANCIAL RESILIENCE STATE
  const [monthlySalary, setMonthlySalary] = useState<number>(65000)
  const sampleTrueOutlay = 18700
  const burdenRatio = Math.round((sampleTrueOutlay / monthlySalary) * 100)
  const disposableSavings = monthlySalary - sampleTrueOutlay

  const capabilities = [
    {
      id: 0,
      icon: Sparkles,
      title: 'AI Match Engine',
      tagline: 'Multi-criteria TOPSIS recommendation system',
      explanation:
        'Analyzes your priorities across budget, commute tolerance, safety scores, and amenities. Rather than showing sponsored listings, it calculates a mathematical match score (0-100%) showing exact trade-offs.',
      statLabel: '94% Precision Match',
      image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
      type: 'match',
    },
    {
      id: 1,
      icon: Dna,
      title: 'Rental DNA Profile',
      tagline: 'Personalized renter preference fingerprint',
      explanation:
        'Identifies your unique tenant archetype (e.g. "Commute Minimiser", "Budget Balancer", or "Social Co-Liver") and dynamically adapts property rankings to your lifestyle habits.',
      statLabel: 'Personalized Archetype',
      image: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80',
      type: 'dna',
    },
    {
      id: 2,
      icon: Calculator,
      title: 'True Cost of Living',
      tagline: 'Sticker rent vs total monthly out-of-pocket reality',
      explanation:
        'Separates base rent from secondary expenses. Calculates seasonal electricity consumption, high-speed fiber internet, optional meal plans, and the monthly opportunity cost of security deposits.',
      statLabel: '₹14k vs ₹18.7k Real Outlay',
      image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80',
      type: 'cost',
    },
    {
      id: 3,
      icon: Navigation,
      title: 'Locality & Transit Intelligence',
      tagline: 'Objective neighbourhood connectivity and safety audit',
      explanation:
        'Calculates real pedestrian walking distances to the nearest metro station, assesses verified night street lighting, and maps proximity to major tech parks and university gates.',
      statLabel: '450m to Metro Hub',
      image: 'https://images.unsplash.com/photo-1592635196078-9efc76799955?auto=format&fit=crop&w=800&q=80',
      type: 'locality',
    },
    {
      id: 4,
      icon: Scale,
      title: 'Property Comparison Matrix',
      tagline: 'Objective side-by-side trade-off evaluation',
      explanation:
        'Allows selecting up to 3 properties to compare head-to-head across 14 deterministic dimensions, including cost-per-sqft, security deposit lock-in, food policies, and power backup.',
      statLabel: '14 Comparative Metrics',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
      type: 'compare',
    },
    {
      id: 5,
      icon: Bot,
      title: 'Rental Copilot AI Assistant',
      tagline: 'Conversational lease and property advisor',
      explanation:
        'Ask real questions in natural language: "Does Stanza Boston House include dinner?", "Is the deposit refundable on 30 days notice?", or "How loud is this area at night?"',
      statLabel: 'Natural Language Advisory',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
      type: 'copilot',
    },
    {
      id: 6,
      icon: ShieldAlert,
      title: 'Financial Resilience Simulator',
      tagline: 'Rent-to-income stress testing and safety buffer',
      explanation:
        'Simulate sudden rent increases, unexpected medical expenses, or security deposit deductions to see if your monthly savings buffer remains resilient.',
      statLabel: '28.7% Burden Ratio',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
      type: 'resilience',
    },
  ]

  const active = capabilities[selectedFeature]

  return (
    <section
      id="about-section-5"
      className="relative min-h-[92vh] flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-24 bg-slate-100/70 dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800/80 transition-colors"
    >
      <div className="max-w-6xl mx-auto w-full">
        {/* Apple-Style Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-3 h-3 text-emerald-500" />
            <span>THE INTELLIGENCE LAB</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            The RentWise Intelligence
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            Every capability in RentWise is designed to replace guesswork with deterministic,
            actionable rental data. Explore each live interactive widget below.
          </p>
        </div>

        {/* Capabilities Layout: Left Selector, Right Live Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Capability List with Gliding Indicator */}
          <div className="lg:col-span-5 space-y-2.5">
            {capabilities.map((cap, idx) => {
              const Icon = cap.icon
              const isSelected = selectedFeature === idx
              return (
                <button
                  key={cap.id}
                  type="button"
                  onClick={() => setSelectedFeature(idx)}
                  className={`relative w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between cursor-pointer group ${
                    isSelected
                      ? 'border-emerald-500 shadow-xl'
                      : 'border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-850/40 hover:bg-white dark:hover:bg-slate-800/80'
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeIntelligenceTab"
                      className="absolute inset-0 rounded-2xl bg-white dark:bg-slate-800/95 ring-1 ring-emerald-500/30 shadow-md"
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}

                  <div className="relative z-10 flex items-center gap-3.5">
                    <div
                      className={`p-2.5 rounded-xl transition-colors ${
                        isSelected
                          ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:text-emerald-500'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3
                        className={`text-sm sm:text-base font-bold transition-colors ${
                          isSelected
                            ? 'text-slate-900 dark:text-white'
                            : 'text-slate-700 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white'
                        }`}
                      >
                        {cap.title}
                      </h3>
                      <span className="text-xs text-slate-400 block line-clamp-1">
                        {cap.tagline}
                      </span>
                    </div>
                  </div>

                  <ArrowRight
                    className={`relative z-10 w-4 h-4 transition-transform ${
                      isSelected
                        ? 'text-emerald-500 translate-x-1'
                        : 'text-slate-300 dark:text-slate-600 group-hover:text-slate-400'
                    }`}
                  />
                </button>
              )
            })}
          </div>

          {/* Right Column: High-Fidelity Interactive Showcase */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: -10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-6 overflow-hidden"
              >
                {/* Header with Photo Preview */}
                <div className="relative h-44 rounded-2xl overflow-hidden border border-slate-200/70 dark:border-slate-800 shadow-md">
                  <img
                    src={active.image}
                    alt={active.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                    <div>
                      <h3 className="text-xl font-black drop-shadow-md">{active.title}</h3>
                      <span className="text-xs text-emerald-300 drop-shadow-sm font-medium">
                        {active.tagline}
                      </span>
                    </div>
                    <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-950/70 backdrop-blur-md border border-white/20 text-white">
                      {active.statLabel}
                    </span>
                  </div>
                </div>

                {/* Explanation */}
                <div className="space-y-1.5">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    How It Operates
                  </h4>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-normal">
                    {active.explanation}
                  </p>
                </div>

                {/* 1. INTERACTIVE AI MATCH GAUGE WIDGET */}
                {active.type === 'match' && (
                  <div className="p-5 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-4 shadow-inner">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Live TOPSIS Recommendation Score
                      </span>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setMatchCandidate('boston')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                            matchCandidate === 'boston'
                              ? 'bg-emerald-500 text-white'
                              : 'bg-white/10 text-slate-300 hover:bg-white/20'
                          }`}
                        >
                          Boston House
                        </button>
                        <button
                          type="button"
                          onClick={() => setMatchCandidate('generic')}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                            matchCandidate === 'generic'
                              ? 'bg-emerald-500 text-white'
                              : 'bg-white/10 text-slate-300 hover:bg-white/20'
                          }`}
                        >
                          Uncurated PG
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-2">
                      {/* Circular Gauge */}
                      <div className="sm:col-span-5 flex flex-col items-center justify-center p-3 rounded-xl bg-white/5 border border-white/10">
                        <div className="relative w-24 h-24 flex items-center justify-center">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                            <path
                              className="text-slate-800"
                              strokeWidth="3.5"
                              stroke="currentColor"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            <motion.path
                              className={matchCandidate === 'boston' ? 'text-emerald-400' : 'text-amber-400'}
                              strokeDasharray={`${matchCandidate === 'boston' ? 94 : 61}, 100`}
                              strokeWidth="3.5"
                              strokeLinecap="round"
                              stroke="currentColor"
                              fill="none"
                              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              transition={{ duration: 0.6, ease: 'easeOut' }}
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center justify-center">
                            <span className="text-2xl font-black">
                              {matchCandidate === 'boston' ? '94%' : '61%'}
                            </span>
                            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold">
                              Fit Score
                            </span>
                          </div>
                        </div>
                        <span className="text-xs font-bold mt-2 text-center text-slate-200">
                          {matchCandidate === 'boston'
                            ? 'Optimal Match Fit'
                            : 'Imbalanced Compromise'}
                        </span>
                      </div>

                      {/* Sub-Metric Bars */}
                      <div className="sm:col-span-7 space-y-2 text-xs">
                        <div>
                          <div className="flex justify-between text-slate-300 mb-0.5">
                            <span>Commute Efficiency</span>
                            <span className="font-mono text-emerald-400 font-bold">
                              {matchCandidate === 'boston' ? '96%' : '52%'}
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-emerald-400"
                              initial={{ width: 0 }}
                              animate={{ width: matchCandidate === 'boston' ? '96%' : '52%' }}
                              transition={{ duration: 0.5 }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-slate-300 mb-0.5">
                            <span>Safety & Street Audit</span>
                            <span className="font-mono text-teal-400 font-bold">
                              {matchCandidate === 'boston' ? '95%' : '44%'}
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-teal-400"
                              initial={{ width: 0 }}
                              animate={{ width: matchCandidate === 'boston' ? '95%' : '44%' }}
                              transition={{ duration: 0.5 }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-slate-300 mb-0.5">
                            <span>Power Backup Guarantee</span>
                            <span className="font-mono text-amber-400 font-bold">
                              {matchCandidate === 'boston' ? '100%' : '30%'}
                            </span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                            <motion.div
                              className="h-full bg-amber-400"
                              initial={{ width: 0 }}
                              animate={{ width: matchCandidate === 'boston' ? '100%' : '30%' }}
                              transition={{ duration: 0.5 }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. INTERACTIVE RENTAL DNA WIDGET */}
                {active.type === 'dna' && (
                  <div className="p-5 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-4 shadow-inner">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Dna className="w-3.5 h-3.5" />
                        Interactive Archetype Fingerprint
                      </span>
                      <span className="text-xs font-mono font-bold text-emerald-300">
                        {archetypes[selectedArchetype].fit}% Compatibility
                      </span>
                    </div>

                    <div className="flex gap-2">
                      {Object.keys(archetypes).map((k) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setSelectedArchetype(k)}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            selectedArchetype === k
                              ? 'bg-emerald-500 text-white shadow-md'
                              : 'bg-white/10 text-slate-300 hover:bg-white/15'
                          }`}
                        >
                          {k}
                        </button>
                      ))}
                    </div>

                    <p className="text-xs text-slate-300 italic">
                      "{archetypes[selectedArchetype].desc}"
                    </p>

                    <div className="space-y-2 pt-1 text-xs">
                      <div>
                        <div className="flex justify-between text-slate-300 mb-1">
                          <span>Commute Weight Tolerance</span>
                          <span className="font-mono text-emerald-400 font-bold">
                            {archetypes[selectedArchetype].commute}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-emerald-400"
                            animate={{ width: `${archetypes[selectedArchetype].commute}%` }}
                            transition={{ duration: 0.4 }}
                          />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-slate-300 mb-1">
                          <span>Budget Priority Weight</span>
                          <span className="font-mono text-teal-400 font-bold">
                            {archetypes[selectedArchetype].budget}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <motion.div
                            className="h-full bg-teal-400"
                            animate={{ width: `${archetypes[selectedArchetype].budget}%` }}
                            transition={{ duration: 0.4 }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. INTERACTIVE TRUE COST SIMULATOR */}
                {active.type === 'cost' && (
                  <div className="p-5 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-4 shadow-inner">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Calculator className="w-3.5 h-3.5" />
                        Live True Cost Simulator
                      </span>
                      <span className="text-xs text-emerald-300 font-mono font-bold">
                        +{trueCostDelta}% over sticker
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-300">
                        <span>Drag Base Sticker Rent:</span>
                        <span className="font-mono font-bold text-white">
                          ₹{interactiveRent.toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                      <input
                        type="range"
                        min={8000}
                        max={25000}
                        step={500}
                        value={interactiveRent}
                        onChange={(e) => setInteractiveRent(Number(e.target.value))}
                        className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-center">
                      <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-slate-400 block">Sticker Rent</span>
                        <span className="text-xs font-bold text-white">
                          ₹{interactiveRent.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-slate-400 block">Est. Power/AC</span>
                        <span className="text-xs font-bold text-amber-400">+₹{estPower}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-slate-400 block">Food Subsidy</span>
                        <span className="text-xs font-bold text-teal-400">+₹{estFood}</span>
                      </div>
                      <div className="p-2 rounded-xl bg-emerald-950/60 border border-emerald-500/40">
                        <span className="text-[10px] text-emerald-300 block font-bold">True Outlay</span>
                        <span className="text-xs font-black text-emerald-400">
                          ₹{totalTrueOutlay.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. INTERACTIVE LOCALITY & TRANSIT WIDGET */}
                {active.type === 'locality' && (
                  <div className="p-5 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-4 shadow-inner">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Navigation className="w-3.5 h-3.5" />
                        Pedestrian Transit Radar
                      </span>
                      <span className="text-xs text-slate-400 font-mono">
                        Sector 62, Noida
                      </span>
                    </div>

                    {/* Interactive Layer Chips */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: 'metro', label: 'Metro (450m)' },
                        { id: 'lighting', label: 'Night Light (4.9/5)' },
                        { id: 'drainage', label: 'Zero Flooding' },
                        { id: 'parks', label: 'Tech Parks (5 min)' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setLocalityLayer(item.id as any)}
                          className={`p-2 rounded-xl text-[11px] font-bold transition-all cursor-pointer text-center ${
                            localityLayer === item.id
                              ? 'bg-emerald-500 text-white shadow-md'
                              : 'bg-white/5 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs space-y-2">
                      {localityLayer === 'metro' && (
                        <p className="text-slate-300">
                          <strong className="text-emerald-400">450m Walkway:</strong> Direct, level pedestrian footpath connecting Stanza Boston House to Noida Electronic City Metro Station (Blue Line). Walk time: 5.2 minutes.
                        </p>
                      )}
                      {localityLayer === 'lighting' && (
                        <p className="text-slate-300">
                          <strong className="text-teal-400">Night Street Safety:</strong> 18 municipal LED street lamps along the primary pedestrian approach. Safety index: 4.9/5 verified by resident audits.
                        </p>
                      )}
                      {localityLayer === 'drainage' && (
                        <p className="text-slate-300">
                          <strong className="text-amber-400">Monsoon Resilience:</strong> Stormwater drainage certified by municipal master plan. Zero instances of standing water recorded during 2024-2025 rains.
                        </p>
                      )}
                      {localityLayer === 'parks' && (
                        <p className="text-slate-300">
                          <strong className="text-purple-400">Tech Park Proximity:</strong> 5 mins to Stellar IT Park & JIIT Campus. 12 mins shuttle to Candor TechSpace and Sector 132 expressway corridor.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* 5. INTERACTIVE PROPERTY COMPARISON MATRIX WIDGET */}
                {active.type === 'compare' && (
                  <div className="p-5 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-3 shadow-inner">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Scale className="w-3.5 h-3.5" />
                        Side-by-Side Trade-off Scorecard
                      </span>
                      <span className="text-xs text-slate-400">Deterministic Winner</span>
                    </div>

                    <div className="overflow-x-auto text-xs">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 text-slate-400 text-[10px] uppercase">
                            <th className="py-2">Dimension</th>
                            <th className="py-2 text-emerald-400 font-bold">Stanza Boston</th>
                            <th className="py-2 text-slate-300">Stanza Tokyo</th>
                            <th className="py-2 text-slate-400">Uncurated Flat</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          <tr>
                            <td className="py-2 text-slate-300">True Monthly Cost</td>
                            <td className="py-2 text-emerald-400 font-bold">₹15,200 (WINNER)</td>
                            <td className="py-2 text-slate-300">₹15,800</td>
                            <td className="py-2 text-rose-400">₹18,500+</td>
                          </tr>
                          <tr>
                            <td className="py-2 text-slate-300">Metro Walk</td>
                            <td className="py-2 text-emerald-400 font-bold">450m (5 mins)</td>
                            <td className="py-2 text-slate-300">1.2 km (Shuttle)</td>
                            <td className="py-2 text-rose-400">3.5 km (Auto req)</td>
                          </tr>
                          <tr>
                            <td className="py-2 text-slate-300">Power Backup (AC)</td>
                            <td className="py-2 text-emerald-400 font-bold">100% 24/7</td>
                            <td className="py-2 text-emerald-400 font-bold">100% 24/7</td>
                            <td className="py-2 text-rose-400">Lights only</td>
                          </tr>
                          <tr>
                            <td className="py-2 text-slate-300">Security Deposit</td>
                            <td className="py-2 text-emerald-400 font-bold">1 Month</td>
                            <td className="py-2 text-slate-300">1.5 Months</td>
                            <td className="py-2 text-rose-400">3-6 Months</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* 6. INTERACTIVE RENTAL COPILOT CHAT WIDGET */}
                {active.type === 'copilot' && (
                  <div className="p-5 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-3.5 shadow-inner">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Bot className="w-3.5 h-3.5" />
                        Simulated Rental Copilot
                      </span>
                      <span className="text-[10px] text-emerald-400 bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                        {copilotAnswer.confidence}% Verified
                      </span>
                    </div>

                    {/* Clickable Preset Questions */}
                    <div className="flex flex-col gap-1.5">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider">
                        Click to query Copilot:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {copilotPrompts.map((p, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => {
                              setCopilotQuestion(p.q)
                              setCopilotAnswer({ text: p.a, confidence: p.c, verifiedBadge: p.badge })
                            }}
                            className={`px-3 py-1 rounded-lg text-[11px] font-medium transition-all text-left cursor-pointer ${
                              copilotQuestion === p.q
                                ? 'bg-emerald-500 text-white shadow-sm'
                                : 'bg-white/10 text-slate-300 hover:bg-white/15'
                            }`}
                          >
                            {p.q}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Copilot Response Bubble */}
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold text-emerald-400 flex items-center gap-1">
                          <Bot className="w-3 h-3" />
                          RentWise Copilot AI
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {copilotAnswer.verifiedBadge}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 leading-relaxed font-normal">
                        {copilotAnswer.text}
                      </p>
                    </div>
                  </div>
                )}

                {/* 7. INTERACTIVE FINANCIAL RESILIENCE SIMULATOR */}
                {active.type === 'resilience' && (
                  <div className="p-5 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-4 shadow-inner">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Rent-to-Income Resilience Tester
                      </span>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          burdenRatio <= 30
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                            : burdenRatio <= 40
                            ? 'bg-amber-950 text-amber-300 border border-amber-500/40'
                            : 'bg-rose-950 text-rose-300 border border-rose-500/40'
                        }`}
                      >
                        {burdenRatio}% Monthly Burden
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-300">
                        <span>Your Monthly Take-Home Income:</span>
                        <span className="font-mono font-bold text-white">
                          ₹{monthlySalary.toLocaleString('en-IN')}/mo
                        </span>
                      </div>
                      <input
                        type="range"
                        min={30000}
                        max={150000}
                        step={2500}
                        value={monthlySalary}
                        onChange={(e) => setMonthlySalary(Number(e.target.value))}
                        className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                      <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-slate-400 block">True Rent Outlay</span>
                        <span className="text-xs font-bold text-white">
                          ₹{sampleTrueOutlay.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-[10px] text-slate-400 block">Disposable Left</span>
                        <span className="text-xs font-bold text-teal-400">
                          ₹{disposableSavings.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40">
                        <span className="text-[10px] text-emerald-300 block font-bold">Safety Buffer</span>
                        <span className="text-xs font-black text-emerald-400">
                          {burdenRatio <= 30 ? 'High Resilience' : 'Tight Margin'}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Bottom Assurance Note */}
                <div className="pt-1 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>Audited against 178 curated listings</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live In Production
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
