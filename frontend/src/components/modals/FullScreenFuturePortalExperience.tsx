import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, X, Sparkles, Shield, Cpu, Layers, CheckCircle2, Lock } from 'lucide-react'
import { useFuturePortalStore, PortalType } from '../../store/futurePortalStore'

interface PortalMeta {
  title: string
  subtitle: string
  description: string
  audience: string
  features: { icon: React.ReactNode; label: string; desc: string }[]
}

const PORTAL_METADATA: Record<PortalType, PortalMeta> = {
  employee: {
    title: 'Employee Portal',
    subtitle: 'Internal Operations & Field Workflows',
    description:
      "This part of the RentWise ecosystem is currently under development. We're working towards expanding RentWise with dedicated experiences for employees, property partners and platform operations.",
    audience: 'Verified RentWise Staff & Regional Coordinators',
    features: [
      {
        icon: <Layers className="w-4 h-4 text-teal-400" />,
        label: 'Verification Pipeline',
        desc: 'Field inspection logs & listing validity checks',
      },
      {
        icon: <Cpu className="w-4 h-4 text-teal-400" />,
        label: 'Operational Dispatch',
        desc: 'Task routing for tenant physical visits',
      },
      {
        icon: <Lock className="w-4 h-4 text-teal-400" />,
        label: 'RBAC Authorization',
        desc: 'Scoped internal access protocols',
      },
    ],
  },
  admin: {
    title: 'Admin Portal',
    subtitle: 'Governance, Security & Platform Operations',
    description:
      'Platform administration and operational intelligence capabilities are currently being developed as part of the future RentWise ecosystem.',
    audience: 'Platform Administrators & Trust Officers',
    features: [
      {
        icon: <Shield className="w-4 h-4 text-teal-400" />,
        label: 'Trust & Safety',
        desc: 'Dispute escalation & automated moderation',
      },
      {
        icon: <Cpu className="w-4 h-4 text-teal-400" />,
        label: 'Service Health Telemetry',
        desc: 'Neon Postgres, Spring Boot & AI service metrics',
      },
      {
        icon: <Layers className="w-4 h-4 text-teal-400" />,
        label: 'Dataset Management',
        desc: 'Listing schemas, backups & city coverage pools',
      },
    ],
  },
  partner: {
    title: 'Property Partner Portal',
    subtitle: 'Property-Side Management & Availability',
    description:
      'Property-side management, availability and partner capabilities are planned for a future RentWise release.',
    audience: 'Verified Landlords, Housing Societies & Coliving Brands',
    features: [
      {
        icon: <Layers className="w-4 h-4 text-teal-400" />,
        label: 'Live Availability Sync',
        desc: 'Real-time room status & lease vacancy feeds',
      },
      {
        icon: <CheckCircle2 className="w-4 h-4 text-teal-400" />,
        label: 'True Cost Verification',
        desc: 'Standardized utility, food & maintenance disclosures',
      },
      {
        icon: <Cpu className="w-4 h-4 text-teal-400" />,
        label: 'Tenant Matching Insights',
        desc: 'Compatibility metrics for incoming applications',
      },
    ],
  },
  analytics: {
    title: 'Platform Analytics',
    subtitle: 'Rental Intelligence & Market Dynamics',
    description:
      'Advanced platform-wide rental intelligence and analytics capabilities are planned for a future release.',
    audience: 'Real Estate Researchers & Macro Intelligence Analysts',
    features: [
      {
        icon: <Cpu className="w-4 h-4 text-teal-400" />,
        label: 'Locality Price Indexing',
        desc: 'Rent heatmaps across Indian tech corridor hubs',
      },
      {
        icon: <Layers className="w-4 h-4 text-teal-400" />,
        label: 'Commute Pattern Analytics',
        desc: 'Multi-modal transit friction & corridor times',
      },
      {
        icon: <Sparkles className="w-4 h-4 text-teal-400" />,
        label: 'Rental DNA Aggregates',
        desc: 'Macro trends in tenant lifestyle priorities',
      },
    ],
  },
  roadmap: {
    title: 'Platform Roadmap',
    subtitle: 'The Future of Indian Rental Intelligence',
    description:
      'Our long-term architectural roadmap expands RentWise from consumer property matching to end-to-end verified lease execution, automated security deposit escrow, and neighborhood mobility analytics.',
    audience: 'RentWise Product & Engineering Vision',
    features: [
      {
        icon: <Sparkles className="w-4 h-4 text-teal-400" />,
        label: 'Deposit Protection',
        desc: 'Digital escrow contracts for Indian rental security',
      },
      {
        icon: <Cpu className="w-4 h-4 text-teal-400" />,
        label: 'Multi-City Expansion',
        desc: 'Expanding beyond Bengaluru, Mumbai, Pune, NCR & Hyderabad',
      },
      {
        icon: <Layers className="w-4 h-4 text-teal-400" />,
        label: 'Instant Agreement Drafting',
        desc: 'State-compliant digital stamp paper generation',
      },
    ],
  },
  vision: {
    title: 'Platform Vision',
    subtitle: 'Transparent, Algorithmic Indian Rental Living',
    description:
      'RentWise envisions an Indian rental ecosystem where hidden costs are completely eliminated, commute estimates reflect ground truth, and renters make life decisions backed by verifiable data.',
    audience: 'RentWise Mission & Guiding Principles',
    features: [
      {
        icon: <Shield className="w-4 h-4 text-teal-400" />,
        label: 'Zero Hidden Costs',
        desc: 'Algorithmic transparency for every single rupee',
      },
      {
        icon: <Cpu className="w-4 h-4 text-teal-400" />,
        label: 'True Proximity',
        desc: 'Real transit calculations instead of misleading radii',
      },
      {
        icon: <CheckCircle2 className="w-4 h-4 text-teal-400" />,
        label: 'Financial Resilience',
        desc: 'Empowering tenants with stress testing before signing',
      },
    ],
  },
  support: {
    title: 'Help & Support Center',
    subtitle: 'Tenant Advisory & Issue Resolution',
    description:
      'The comprehensive self-service support center, tenant advisory desk, and automated dispute resolution workflows are currently being integrated for a future RentWise release.',
    audience: 'Renters & Prospective Tenants',
    features: [
      {
        icon: <Shield className="w-4 h-4 text-teal-400" />,
        label: 'Tenant Rights Guide',
        desc: 'State-by-state Indian tenancy law summaries',
      },
      {
        icon: <Cpu className="w-4 h-4 text-teal-400" />,
        label: 'Copilot Advisory Desk',
        desc: '24/7 AI-assisted rental inquiries & scenario modeling',
      },
      {
        icon: <Layers className="w-4 h-4 text-teal-400" />,
        label: 'Inspection Checklists',
        desc: 'Standardized move-in verification walkthroughs',
      },
    ],
  },
  legal: {
    title: 'Legal & Compliance',
    subtitle: 'Regulatory Standards & Consumer Protection',
    description:
      'Comprehensive regulatory compliance, lease agreement standards, and consumer protection protocols are being formalized for the Indian rental market.',
    audience: 'Tenants, Property Owners & Legal Stakeholders',
    features: [
      {
        icon: <Shield className="w-4 h-4 text-teal-400" />,
        label: 'Model Tenancy Act',
        desc: 'Compliance alignment with national guidelines',
      },
      {
        icon: <Lock className="w-4 h-4 text-teal-400" />,
        label: 'Data Privacy',
        desc: 'Encrypted user preference & budget telemetry',
      },
      {
        icon: <CheckCircle2 className="w-4 h-4 text-teal-400" />,
        label: 'Fair Housing Policy',
        desc: 'Zero-discrimination algorithmic matching guarantees',
      },
    ],
  },
  about: {
    title: 'About RentWise',
    subtitle: 'AI-Powered Indian Rental Decision Platform',
    description:
      'RentWise is built to solve the chaotic reality of Indian urban rentals. By pairing deterministic scoring with true cost modeling and locality intelligence, we replace broker speculation with engineering precision.',
    audience: 'Built for Urban India',
    features: [
      {
        icon: <Cpu className="w-4 h-4 text-teal-400" />,
        label: '178 Verified Listings',
        desc: 'Bengaluru, Mumbai, Pune, Delhi NCR & Hyderabad dataset',
      },
      {
        icon: <Sparkles className="w-4 h-4 text-teal-400" />,
        label: 'Multi-Modal Commute',
        desc: 'Metro, cab, and pedestrian transit modeling',
      },
      {
        icon: <Layers className="w-4 h-4 text-teal-400" />,
        label: 'Personalized Priorities',
        desc: 'Interactive 5-dimension Rental DNA framework',
      },
    ],
  },
}

export default function FullScreenFuturePortalExperience() {
  const { isOpen, stage, portalType, proceedToUnderDevelopment, closePortal } =
    useFuturePortalStore()

  // Handle ESC key and scroll lock
  useEffect(() => {
    if (!isOpen) return

    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closePortal()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, closePortal])

  // Stage 1 -> Stage 2 automatic timed transition (~1.7s)
  useEffect(() => {
    if (!isOpen || stage !== 'brand_transition') return

    // Check user preference for reduced motion
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const delay = prefersReducedMotion ? 250 : 1700

    const timer = setTimeout(() => {
      proceedToUnderDevelopment()
    }, delay)

    return () => clearTimeout(timer)
  }, [isOpen, stage, proceedToUnderDevelopment])

  if (!isOpen || !portalType) return null

  const meta = PORTAL_METADATA[portalType] || PORTAL_METADATA.employee

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={meta.title}
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-950 text-white font-sans selection:bg-teal-500 selection:text-slate-950"
        >
          {/* Subtle Ambient Architectural Grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-40 pointer-events-none" />

          {/* STAGE 1: Full-Screen Cinematic Brand Presentation */}
          {stage === 'brand_transition' && (
            <motion.div
              key="stage-brand-transition"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.4, ease: 'easeInOut' }}
              className="relative min-h-screen w-full flex flex-col items-center justify-center p-6"
            >
              {/* Pulsing Ambient Radial Glow */}
              <motion.div
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{
                  scale: [0.7, 1.15, 1],
                  opacity: [0.2, 0.45, 0.35],
                }}
                transition={{ duration: 1.6, ease: 'easeOut' }}
                className="absolute w-80 h-80 sm:w-96 sm:h-96 rounded-full bg-teal-500/25 blur-3xl pointer-events-none"
              />

              <div className="relative z-10 flex flex-col items-center text-center">
                {/* Authentic RentWise Architectural Brand Mark SVG */}
                <motion.div
                  initial={{ scale: 0.65, y: 15, opacity: 0 }}
                  animate={{ scale: [0.65, 1.08, 1], y: 0, opacity: 1 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-teal-600 via-teal-500 to-emerald-400 p-5 flex items-center justify-center shadow-2xl shadow-teal-500/30"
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
                </motion.div>

                {/* Brand Wordmark */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25, duration: 0.5 }}
                  className="mt-6 flex flex-col items-center"
                >
                  <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                    RENT<span className="text-teal-400">WISE</span>
                  </h1>
                  <p className="mt-2 text-xs sm:text-sm font-semibold tracking-widest uppercase text-slate-400">
                    Connecting to Platform Ecosystem
                  </p>
                </motion.div>

                {/* Sleek Gradient Motion Progress Bar */}
                <motion.div
                  initial={{ opacity: 0, width: '0%' }}
                  animate={{ opacity: 1, width: '100%' }}
                  transition={{ delay: 0.35, duration: 1.25, ease: 'easeInOut' }}
                  className="mt-8 h-1 w-44 sm:w-56 bg-slate-800 rounded-full overflow-hidden"
                >
                  <div className="h-full w-full bg-gradient-to-r from-teal-500 via-emerald-400 to-teal-300 rounded-full animate-pulse" />
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* STAGE 2 & 3: Dedicated Full-Screen "Under Development" Experience */}
          {stage === 'under_development' && (
            <motion.div
              key="stage-under-development"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="relative min-h-screen w-full flex flex-col justify-between p-6 sm:p-10"
            >
              {/* Top Navigation Bar */}
              <div className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between">
                {/* Brand Indicator */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-400 p-1.5 flex items-center justify-center shadow-md shadow-teal-500/20">
                    <svg
                      viewBox="0 0 48 48"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-full h-full text-white"
                    >
                      <path
                        d="M 12 36 V 12 L 24 6 L 36 12 V 22 C 36 26.5 32.5 30 28 30 H 18"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path d="M 23 28 L 34 40" stroke="currentColor" strokeWidth="4.2" strokeLinecap="round" />
                      <circle cx="18" cy="24" r="2" fill="currentColor" />
                    </svg>
                  </div>
                  <div className="flex flex-col">
                    <span className="font-black text-sm tracking-tight text-white leading-none">
                      RENT<span className="text-teal-400">WISE</span>
                    </span>
                    <span className="text-[10px] text-slate-400 tracking-wider uppercase font-semibold">
                      Future Ecosystem
                    </span>
                  </div>
                </div>

                {/* Dismiss Button + ESC hint */}
                <div className="flex items-center gap-3">
                  <span className="hidden sm:inline-block text-xs text-slate-500 font-mono">
                    ESC to exit
                  </span>
                  <button
                    type="button"
                    onClick={closePortal}
                    className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white transition-all cursor-pointer shadow-sm"
                    aria-label="Return to RentWise"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Centered Architectural Content Container */}
              <div className="relative z-10 max-w-3xl w-full mx-auto my-auto py-12 flex flex-col items-center text-center">
                {/* Status Pill: UNDER DEVELOPMENT */}
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.4 }}
                  className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-black tracking-widest uppercase mb-6 shadow-lg shadow-teal-500/10"
                >
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-400" />
                  </span>
                  <span>UNDER DEVELOPMENT</span>
                </motion.div>

                {/* Module Title */}
                <motion.h2
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="text-3xl sm:text-5xl font-black tracking-tight text-white uppercase"
                >
                  {meta.title}
                </motion.h2>

                {/* Subtitle / Audience */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="mt-3 text-sm sm:text-base font-semibold text-teal-400 tracking-wide"
                >
                  {meta.subtitle} • {meta.audience}
                </motion.p>

                {/* Authentic User-Specified Copy */}
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.5 }}
                  className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed font-normal"
                >
                  {meta.description}
                </motion.p>

                {/* Architectural Capability Preview Cards */}
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.5 }}
                  className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3.5 w-full text-left"
                >
                  {meta.features.map((feat, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-xl bg-teal-950/60 border border-teal-800/40 flex items-center justify-center mb-3">
                        {feat.icon}
                      </div>
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                        {feat.label}
                      </h4>
                      <p className="mt-1 text-xs text-slate-400 leading-snug">
                        {feat.desc}
                      </p>
                    </div>
                  ))}
                </motion.div>

                {/* Primary Return Action */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6, duration: 0.4 }}
                  className="mt-10 flex flex-col sm:flex-row items-center gap-4"
                >
                  <button
                    type="button"
                    onClick={closePortal}
                    className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-teal-500 via-emerald-400 to-teal-500 hover:from-teal-400 hover:to-emerald-300 text-slate-950 font-black text-sm uppercase tracking-wider shadow-xl shadow-teal-500/25 flex items-center justify-center gap-2.5 transition-all transform hover:scale-102 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 stroke-[3]" />
                    <span>Return to RentWise</span>
                  </button>
                </motion.div>
              </div>

              {/* Bottom Footer Note */}
              <div className="relative z-10 max-w-6xl w-full mx-auto text-center pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
                <span>RentWise Architectural Platform • 178 Active Verified Properties</span>
                <span className="font-mono text-slate-600">Module ID: {portalType.toUpperCase()}-v2026.1</span>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </AnimatePresence>
  )
}
