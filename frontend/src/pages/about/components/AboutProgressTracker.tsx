import React from 'react'

export interface AboutProgressTrackerProps {
  activeSection: number
  onSelectSection: (sectionId: number) => void
}

export default function AboutProgressTracker({
  activeSection,
  onSelectSection,
}: AboutProgressTrackerProps) {
  const sections = [
    { id: 1, label: 'Vision' },
    { id: 2, label: 'The Reality' },
    { id: 3, label: 'The Platform' },
    { id: 4, label: 'How It Works' },
    { id: 5, label: 'Intelligence' },
    { id: 6, label: 'Sanctuaries' },
    { id: 7, label: 'Tenant Care' },
    { id: 8, label: 'Destination' },
  ]

  return (
    <aside
      aria-label="Story Progress Navigation"
      className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-30 hidden md:flex flex-col items-end gap-2.5 pointer-events-auto"
    >
      {sections.map((s) => {
        const isActive = activeSection === s.id
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelectSection(s.id)}
            className="group flex items-center gap-2.5 p-1 rounded-full cursor-pointer transition-all"
            title={`Jump to Section 0${s.id}: ${s.label}`}
            aria-label={`Section 0${s.id}: ${s.label}`}
          >
            {/* Expanded Label on Hover or Active */}
            <span
              className={`text-[10px] font-semibold tracking-wider uppercase transition-all duration-300 ${
                isActive
                  ? 'opacity-100 text-emerald-600 dark:text-emerald-400 bg-white/95 dark:bg-slate-900/95 px-2.5 py-1 rounded-full border border-emerald-500/30 shadow-md'
                  : 'opacity-0 group-hover:opacity-100 text-slate-500 dark:text-slate-400 bg-white/85 dark:bg-slate-900/85 px-2 py-0.5 rounded-full'
              }`}
            >
              0{s.id} {s.label}
            </span>

            {/* Indicator Dot */}
            <div
              className={`rounded-full transition-all duration-300 ${
                isActive
                  ? 'w-3 h-3 bg-emerald-500 shadow-md shadow-emerald-500/50 ring-2 ring-emerald-400/40'
                  : 'w-2 h-2 bg-slate-300 dark:bg-slate-700 group-hover:bg-slate-400 dark:group-hover:bg-slate-500'
              }`}
            />
          </button>
        )
      })}
    </aside>
  )
}
