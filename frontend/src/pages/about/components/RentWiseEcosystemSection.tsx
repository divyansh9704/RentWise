import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Users,
  Building2,
  Headphones,
  Shield,
  ArrowRight,
  CheckCircle2,
  Lock,
} from 'lucide-react'

export default function RentWiseEcosystemSection() {
  const [selectedPortal, setSelectedPortal] = useState<number>(0)

  const portals = [
    {
      id: 0,
      icon: Users,
      role: 'Renter Portal',
      tagline: 'Empowering tenants with honest data & deterministic search',
      access: 'Public & Verified Renters',
      accent: 'emerald',
      description:
        'The core consumer application where students and professionals search 178+ curated listings, run the TOPSIS-based AI Match engine, stress-test budgets with the Financial Resilience Simulator, book verified visits, and submit formal support complaints.',
      capabilities: [
        'Explore 178 curated listings with multi-segment radius search',
        'Multi-attribute AI Match & personalized Rental DNA profile',
        'Side-by-side comparative matrices and True Cost calculator',
        'Scheduled physical visits and direct owner enquiries',
        'In-app Customer Support Desk with live chat & complaint tracking',
      ],
      badgeColor: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-500/30',
    },
    {
      id: 1,
      icon: Building2,
      role: 'Property Partner Portal',
      tagline: 'Transparent listing management & verified tenant leads',
      access: 'Authorized Property Partners & Operators',
      accent: 'blue',
      description:
        'A dedicated workspace for PG operators, co-living providers (such as Stanza Living and Boston House), and property owners to publish verified inventory, manage incoming renter enquiries, and confirm tenant tour schedules without middleman brokerage.',
      capabilities: [
        'Verified partner organization registration with GST/PAN verification',
        'Multi-unit property listing creation with audited amenities',
        'Real-time tenant enquiry response desk and visit scheduling',
        'Direct performance metrics and occupancy reporting',
      ],
      badgeColor: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60 border-blue-500/30',
    },
    {
      id: 2,
      icon: Headphones,
      role: 'Employee Operations Desk',
      tagline: 'Operational excellence & tiered dispute resolution',
      access: 'Provisioned Support Agents & Supervisors',
      accent: 'purple',
      description:
        'A unified operations console enabling customer support agents to claim incoming renter cases, chat in real-time, verify new property submissions, and seamlessly escalate high-priority issues to the Supervisor workspace for instantaneous intervention.',
      capabilities: [
        'Real-time support ticket queue with atomic case claiming',
        'Listing verification desk with floor-plan & license validation',
        'Dedicated Supervisor Escalations Desk with one-click takeover',
        'Strict conversation lifecycle and resolution audit trails',
      ],
      badgeColor: 'text-purple-600 bg-purple-50 dark:bg-purple-950/60 border-purple-500/30',
    },
    {
      id: 3,
      icon: Shield,
      role: 'Admin Control Center',
      tagline: 'Platform-wide governance, RBAC security & audit trails',
      access: 'System Administrators (ROLE_ADMIN)',
      accent: 'rose',
      description:
        'The central administrative boundary delivering global platform oversight, role-based access management, partner KYC approval, tenant dispute adjudication, and complete tamper-evident audit logs across all platform events.',
      capabilities: [
        'Enterprise RBAC management (Renter, Partner, Agent, Supervisor, Admin)',
        'Global Support Records desk retaining soft-deleted compliance logs',
        'Complaints escalation desk for formal arbitration (CMP-YYYY-XXXX)',
        'Real-time platform metrics and tamper-evident audit trail',
      ],
      badgeColor: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60 border-rose-500/30',
    },
  ]

  const active = portals[selectedPortal]

  return (
    <section
      id="about-section-6"
      className="relative min-h-[90vh] flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-20 bg-slate-50 dark:bg-slate-950 transition-colors"
    >
      <div className="max-w-6xl mx-auto w-full">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <span className="inline-block text-xs font-mono font-bold tracking-[0.25em] text-emerald-600 dark:text-emerald-400 uppercase">
            06 // The Ecosystem
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            The Four Connected Portals
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            RentWise is built as a complete four-pillar rental ecosystem connecting renters, property
            partners, operations teams, and administrators through a single unified architecture.
          </p>
        </div>

        {/* 4 Portal Tabs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-10">
          {portals.map((p, idx) => {
            const isSelected = selectedPortal === idx
            const Icon = p.icon
            return (
              <button
                key={p.role}
                type="button"
                onClick={() => setSelectedPortal(idx)}
                className={`p-4 sm:p-5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-white dark:bg-slate-900 border-emerald-500 shadow-lg ring-1 ring-emerald-500/25'
                    : 'bg-white/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`p-2 rounded-xl ${
                      isSelected
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-slate-400">0{idx + 1}</span>
                </div>
                <h3
                  className={`text-sm sm:text-base font-bold ${
                    isSelected ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {p.role}
                </h3>
              </button>
            )
          })}
        </div>

        {/* Active Portal Cinematic Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={active.role}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
            className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 border border-slate-200/80 dark:border-slate-800 shadow-xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left Column: Scope & Description */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className={`text-xs font-mono font-bold px-3 py-1 rounded-full border ${active.badgeColor}`}>
                    {active.access}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    Strict Backend RBAC Protected
                  </span>
                </div>

                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
                  {active.tagline}
                </h3>

                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  {active.description}
                </p>

                {/* Key Capabilities Checklist */}
                <div className="pt-2 space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Core Portal Capabilities
                  </h4>
                  {active.capabilities.map((cap, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Architectural Visual Card */}
              <div className="lg:col-span-5">
                <div className="p-6 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-5 shadow-2xl">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <Lock className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-mono font-bold text-slate-300 uppercase">
                        Authentication Tier
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      JWT + Spring Security
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                      <span className="text-xs text-slate-300">Identity Boundary</span>
                      <span className="text-xs font-mono font-bold text-white">Separated Credentials</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                      <span className="text-xs text-slate-300">Data Segregation</span>
                      <span className="text-xs font-mono font-bold text-emerald-400">Strictly Enforced</span>
                    </div>
                    <div className="p-3.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                      <span className="text-xs text-slate-300">Platform Services</span>
                      <span className="text-xs font-mono font-bold text-teal-400">Live & Synced</span>
                    </div>
                  </div>

                  <div className="pt-2 text-center">
                    <span className="text-[11px] font-mono text-slate-400">
                      Zero leakage between renter and privileged accounts
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
