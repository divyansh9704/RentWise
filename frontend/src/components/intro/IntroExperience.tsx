import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ArchitecturalScene from './ArchitecturalScene'
import RentWiseLogoReveal from './RentWiseLogoReveal'
import { ArrowRight, Compass } from 'lucide-react'

export interface IntroExperienceProps {
  onComplete: () => void
}

type IntroPhase = 'scene1' | 'scene2' | 'scene3' | 'transition' | 'done'

const SESSION_KEY = 'rentwise_cinematic_intro_seen_v5'

export default function IntroExperience({ onComplete }: IntroExperienceProps) {
  const [phase, setPhase] = useState<IntroPhase>('scene1')
  const [isMicro, setIsMicro] = useState<boolean>(false)
  const [secondsElapsed, setSecondsElapsed] = useState<number>(0)
  const timersRef = useRef<number[]>([])
  const isFinishedRef = useRef<boolean>(false)

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t))
    timersRef.current = []
  }, [])

  const handleFinish = useCallback(() => {
    if (isFinishedRef.current) return
    isFinishedRef.current = true
    clearAllTimers()

    try {
      sessionStorage.setItem(SESSION_KEY, 'true')
    } catch {
      // Storage might fail in sandboxed or restricted privacy mode
    }

    setPhase('done')
    onComplete()
  }, [clearAllTimers, onComplete])

  useEffect(() => {
    // 1. Lock background scrolling while intro is visible
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    // 2. Check prefers-reduced-motion
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // 3. Check sessionStorage
    let hasPlayed = false
    try {
      hasPlayed = sessionStorage.getItem(SESSION_KEY) === 'true'
    } catch {
      hasPlayed = false
    }

    if (prefersReducedMotion) {
      if (hasPlayed) {
        handleFinish()
      } else {
        const t = window.setTimeout(() => {
          handleFinish()
        }, 1200)
        timersRef.current.push(t)
      }
      return () => {
        document.body.style.overflow = originalOverflow
        clearAllTimers()
      }
    }

    if (hasPlayed) {
      // Subsequent refresh in the same session: ~1.8-second transition
      setIsMicro(true)
      setPhase('scene3')
      const t1 = window.setTimeout(() => {
        setPhase('transition')
      }, 1400)
      const t2 = window.setTimeout(() => {
        handleFinish()
      }, 1900)
      timersRef.current.push(t1, t2)
    } else {
      // First eligible visit: Full ~14.5-second cinematic sequence
      // Scene 1: 0 - 4.0s (Environment, foundation, progressive lighting)
      setPhase('scene1')

      // Scene 2: 4.0 - 8.0s (Building construction, camera orbit, upper suites)
      const tScene2 = window.setTimeout(() => {
        setPhase('scene2')
      }, 4000)

      // Scene 3: 8.0 - 12.0s (RentWise identity reveal, logo convergence, wordmark)
      const tScene3 = window.setTimeout(() => {
        setPhase('scene3')
      }, 8000)

      // Scene 4: 12.0 - 14.5s (Smooth dissolve into homepage reveal)
      const tTransition = window.setTimeout(() => {
        setPhase('transition')
      }, 12500)

      const tFinish = window.setTimeout(() => {
        handleFinish()
      }, 14500)

      timersRef.current.push(tScene2, tScene3, tTransition, tFinish)

      // Active second counter for subtle progress feedback
      const interval = window.setInterval(() => {
        setSecondsElapsed((prev) => prev + 1)
      }, 1000)
      timersRef.current.push(interval)
    }

    // Keyboard ESC listener to skip immediately
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleFinish()
      }
    }
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKeyDown)
      clearAllTimers()
    }
  }, [clearAllTimers, handleFinish])

  if (phase === 'done') return null

  // Determine stage label for active progress feedback
  const stageNumber =
    phase === 'scene1' ? 1 : phase === 'scene2' ? 2 : phase === 'scene3' ? 3 : 4

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === 'transition' ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center select-none overflow-hidden"
      style={{
        backgroundColor: '#0B1120',
        backgroundImage: `
          radial-gradient(at 50% 20%, rgba(16, 185, 129, 0.16) 0px, transparent 55%),
          radial-gradient(at 15% 85%, rgba(15, 23, 42, 0.9) 0px, transparent 50%),
          radial-gradient(at 85% 85%, rgba(13, 148, 136, 0.12) 0px, transparent 50%)
        `,
      }}
      role="dialog"
      aria-modal="true"
      aria-label="RentWise Cinematic Introduction"
    >
      {/* Top Bar: Brand Identifier + Scene Stage Indicator + Skip Button */}
      <div className="absolute top-6 left-6 right-6 sm:top-8 sm:left-8 sm:right-8 z-30 flex items-center justify-between pointer-events-auto">
        {/* Left: Subtle Brand Mark */}
        <div className="flex items-center gap-2.5 opacity-80 hover:opacity-100 transition-opacity">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Compass className="w-4 h-4 animate-spin-slow" />
          </div>
          <span className="text-xs font-semibold tracking-widest text-slate-300 uppercase hidden sm:inline">
            RENTWISE CINEMATIC FILM
          </span>
        </div>

        {/* Center: Stage Dots */}
        {!isMicro && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  step === stageNumber
                    ? 'w-6 bg-emerald-400 shadow-sm shadow-emerald-400'
                    : step < stageNumber
                      ? 'w-2 bg-emerald-700'
                      : 'w-2 bg-slate-700'
                }`}
              />
            ))}
            <span className="text-[10px] font-mono text-slate-400 ml-1">
              0{stageNumber}/04
            </span>
          </div>
        )}

        {/* Right: Skip Intro Button */}
        <button
          type="button"
          onClick={handleFinish}
          className="group inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 active:bg-white/15 text-slate-300 hover:text-white border border-white/10 hover:border-emerald-500/40 backdrop-blur-xl text-xs font-bold transition-all shadow-lg hover:shadow-emerald-500/15 cursor-pointer"
          title="Skip intro animation (Esc)"
        >
          <span>Skip Intro</span>
          <span className="text-[10px] text-slate-500 font-mono hidden sm:inline">ESC</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-emerald-400" />
        </button>
      </div>

      {/* Main Cinematic Stage Container */}
      <div className="relative w-full max-w-5xl h-[520px] flex items-center justify-center">
        <AnimatePresence mode="wait">
          {/* Scene 1 & 2: Architectural Environment & Assembly */}
          {!isMicro && (phase === 'scene1' || phase === 'scene2') && (
            <motion.div
              key="stage-architectural"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.35, filter: 'blur(10px)' }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="w-full h-full flex items-center justify-center"
            >
              <ArchitecturalScene scene={phase === 'scene1' ? 'scene1' : 'scene2'} />
            </motion.div>
          )}

          {/* Scene 3: RentWise Identity Convergence */}
          {(phase === 'scene3' || isMicro) && (
            <motion.div
              key="stage-identity"
              initial={{ opacity: 0, scale: isMicro ? 0.9 : 0.45, filter: 'blur(10px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 1.1, filter: 'blur(6px)' }}
              transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
              className="w-full flex items-center justify-center"
            >
              <RentWiseLogoReveal />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}
