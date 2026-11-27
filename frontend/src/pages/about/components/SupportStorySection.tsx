import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Headphones,
  MessageSquare,
  ShieldAlert,
  CheckCircle2,
  Clock,
  Star,
  Sparkles,
  ShieldCheck,
  Check,
  ArrowRight,
  UserCheck,
} from 'lucide-react'
import TiltCard from './TiltCard'

export default function SupportStorySection() {
  const [activeStage, setActiveStage] = useState<number>(1)

  const stages = [
    {
      num: 1,
      title: 'Ticket Submitted',
      subtitle: 'Immediate tracking ID & automated routing',
      badge: 'Auto-Routed in 0.8s',
      badgeColor: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      description:
        'Renter files a formal grievance with specific category, description, and property reference. A unique cryptographic reference ID (e.g. CMP-2026-C6BFC746) is issued and pinned to the tenant record.',
      timeline: 'T+00:00:01 • Case created by Renter • Status: OPEN',
      icon: CheckCircle2,
    },
    {
      num: 2,
      title: 'Under Review & Arbitration',
      subtitle: 'Assigned employee or supervisor takeover',
      badge: 'Active Investigation',
      badgeColor: 'text-amber-500 bg-amber-500/10 border-amber-500/20',
      description:
        'An operations agent or escalated supervisor investigates the partner response, cross-checks verified amenities, and mediates deposit or repair terms directly via secure WebSocket communication.',
      timeline: 'T+00:14:32 • Assigned to Priya Sharma (Operations Desk) • Status: IN_PROGRESS',
      icon: Clock,
    },
    {
      num: 3,
      title: 'Resolved & Confirmed',
      subtitle: 'Terminal lock, audit trail & 5-star rating',
      badge: 'Resolved & Locked',
      badgeColor: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20',
      description:
        'The employee records a comprehensive resolution summary. The conversation cleanly transitions to a terminal state (chat composer disabled) and the renter submits a satisfaction rating for administrative audit.',
      timeline: 'T+01:45:00 • Case resolved by Supervisor • Rating: 5/5 Stars submitted',
      icon: ShieldCheck,
    },
  ]

  const supportPillars = [
    {
      icon: MessageSquare,
      title: 'Live Agent Chat',
      desc: 'Connect directly with RentWise support agents in real-time. Inquiries, lease clarification, and verification requests are handled through native WebSocket messaging.',
      badge: 'Real-time WebSocket',
    },
    {
      icon: ShieldAlert,
      title: 'Formal Complaint Tracking',
      desc: 'File formal complaints with unique reference IDs (CMP-YYYY-XXXX). Track progress across 3 deterministic stages: Submitted -> Under Review -> Resolved.',
      badge: 'CMP-2026 Reference ID',
    },
    {
      icon: Headphones,
      title: 'Supervisor Escalation',
      desc: 'Complex or urgent tenant disputes automatically route to the Supervisor workspace with mandatory escalation reasons and immediate supervisor takeover.',
      badge: 'Escalation Protocol',
    },
    {
      icon: Star,
      title: 'Post-Resolution Audit & Ratings',
      desc: 'When an employee resolves a case, the conversation locks into a clean terminal state. Renters provide 1-5 star ratings and feedback preserved in the audit log.',
      badge: '5-Star Feedback Loop',
    },
  ]

  const activeStageData = stages[activeStage - 1]

  return (
    <section
      id="about-section-7"
      className="relative min-h-[92vh] flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-24 bg-slate-100/70 dark:bg-slate-900/50 border-y border-slate-200/80 dark:border-slate-800/80 transition-colors"
    >
      <div className="max-w-6xl mx-auto w-full">
        {/* Apple-Style Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-3 h-3 text-emerald-500" />
            <span>TENANT PROTECTION & CONTINUOUS CARE</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Trust, Support and Connection
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            Moving to a new city is a major life transition. RentWise provides end-to-end customer
            support with strict conversation lifecycles and transparent complaint arbitration.
          </p>
        </div>

        {/* Live Interactive Complaint Lifecycle Stage Visual */}
        <div className="mb-14 p-6 sm:p-10 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3.5">
              <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Formal Complaint Lifecycle (Live Protocol)
                </h3>
                <span className="text-xs text-slate-400 font-mono">
                  Sample Case Reference: CMP-2026-C6BFC746
                </span>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-3.5 py-1.5 rounded-full border border-emerald-500/30">
              Interactive 3-Stage Simulator
            </span>
          </div>

          {/* 3 Stage Clickable Selector */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {stages.map((st) => {
              const isSelected = activeStage === st.num
              const Icon = st.icon
              return (
                <button
                  key={st.num}
                  type="button"
                  onClick={() => setActiveStage(st.num)}
                  className={`p-5 rounded-2xl text-left border transition-all cursor-pointer relative group ${
                    isSelected
                      ? 'bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-500 shadow-lg ring-1 ring-emerald-500/25'
                      : 'bg-slate-50 dark:bg-slate-850 border-slate-200/80 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-xs font-bold ${
                        isSelected
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      Stage {st.num}
                    </span>
                    <Icon
                      className={`w-4 h-4 ${
                        isSelected
                          ? 'text-emerald-500'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                    {st.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                    {st.subtitle}
                  </p>
                </button>
              )
            })}
          </div>

          {/* Detailed Stage Explanation Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStageData.num}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="p-5 sm:p-6 rounded-2xl bg-slate-950 text-white border border-slate-800 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                  <UserCheck className="w-4 h-4" />
                  Stage {activeStageData.num}: {activeStageData.title}
                </span>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${activeStageData.badgeColor}`}>
                  {activeStageData.badge}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-normal">
                {activeStageData.description}
              </p>
              <div className="pt-1 text-[11px] font-mono text-slate-400 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>{activeStageData.timeline}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 4 Pillars Grid with TiltCards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {supportPillars.map((p) => {
            const Icon = p.icon
            return (
              <TiltCard
                key={p.title}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-7 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-3.5 hover:border-emerald-500/40 transition-colors"
                tiltMax={5}
                scaleOnHover={1.02}
              >
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                    {p.badge}
                  </span>
                </div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">{p.title}</h4>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  {p.desc}
                </p>
              </TiltCard>
            )
          })}
        </div>
      </div>
    </section>
  )
}
