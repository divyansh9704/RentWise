import React from 'react'
import { motion } from 'framer-motion'

export interface ArchitecturalSceneProps {
  /**
   * Current animation scene phase:
   * 'scene1' = 0-4s: Environment, foundation emergence, initial lighting
   * 'scene2' = 4-8s: Building construction, camera orbit, progressive floor assembly
   * 'scene3' = 8-12s: Convergence toward the emblem
   */
  scene?: 'scene1' | 'scene2' | 'scene3'
}

/**
 * ArchitecturalScene:
 * Premium isometric 3D modern apartment/co-living building assembling smoothly
 * in a deep midnight space with realistic depth, ambient particles, progressive
 * lighting, cantilevered balconies, and dynamic camera movement.
 */
export default function ArchitecturalScene({ scene = 'scene1' }: ArchitecturalSceneProps) {
  // Ambient floating particles representing fine architectural dust & atmosphere
  const particles = [
    { id: 1, x: '18%', y: '22%', delay: 0.2, duration: 6, size: 3 },
    { id: 2, x: '82%', y: '28%', delay: 0.7, duration: 7, size: 2 },
    { id: 3, x: '25%', y: '75%', delay: 1.2, duration: 8, size: 2.5 },
    { id: 4, x: '78%', y: '68%', delay: 0.5, duration: 6.5, size: 3 },
    { id: 5, x: '50%', y: '15%', delay: 1.5, duration: 7.5, size: 2 },
    { id: 6, x: '35%', y: '40%', delay: 0.9, duration: 5.5, size: 2 },
    { id: 7, x: '65%', y: '50%', delay: 1.8, duration: 6.8, size: 2.5 },
    { id: 8, x: '88%', y: '85%', delay: 2.1, duration: 8.2, size: 3 },
  ]

  return (
    <div className="relative w-full h-full flex items-center justify-center select-none pointer-events-none overflow-hidden">
      {/* Ambient Volumetric Glow */}
      <div className="absolute inset-0 bg-radial from-emerald-500/10 via-slate-950/60 to-transparent blur-3xl" />

      {/* Floating Ambient Architectural Dust Particles */}
      <div className="absolute inset-0 pointer-events-none">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{
              opacity: [0, 0.6, 0.2, 0.7, 0],
              y: [-10, -45],
              x: [0, p.id % 2 === 0 ? 12 : -12],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute rounded-full bg-emerald-300/40 blur-[0.5px]"
            style={{
              left: p.x,
              top: p.y,
              width: `${p.size}px`,
              height: `${p.size}px`,
            }}
          />
        ))}
      </div>

      {/* 3D Isometric Viewport Container with Dynamic Camera Move */}
      <motion.div
        className="relative w-[360px] h-[360px] sm:w-[440px] sm:h-[440px]"
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{
          scale: scene === 'scene2' ? 1.06 : scene === 'scene3' ? 0.9 : 0.96,
          opacity: 1,
        }}
        transition={{
          duration: 3.5,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{
          perspective: '1300px',
          perspectiveOrigin: '50% 36%',
        }}
      >
        {/* Isometric Rotated World with Dynamic Camera Orbit */}
        <motion.div
          className="relative w-full h-full"
          initial={{ rotateX: 62, rotateZ: -48 }}
          animate={{
            rotateX: scene === 'scene2' ? 55 : scene === 'scene3' ? 52 : 60,
            rotateZ: scene === 'scene2' ? -35 : scene === 'scene3' ? -40 : -45,
          }}
          transition={{
            duration: 4.2,
            ease: [0.25, 1, 0.5, 1],
          }}
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {/* =========================================================================
              FLOOR GRID & SPATIAL CONTACT SHADOW
             ========================================================================= */}
          {/* Spatial Grid Floor Plane */}
          <motion.div
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-[-50px] sm:inset-[-80px] rounded-3xl"
            style={{
              transform: 'translateZ(-4px)',
              background: `
                radial-gradient(circle at center, rgba(16, 185, 129, 0.12) 0%, rgba(15, 23, 42, 0.85) 60%, transparent 85%),
                linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px)
              `,
              backgroundSize: '100% 100%, 30px 30px, 30px 30px',
              boxShadow: 'inset 0 0 90px rgba(11, 17, 32, 0.95)',
            }}
          />

          {/* Deep Ambient Contact Shadow underneath Building */}
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 0.85, scale: 1 }}
            transition={{ duration: 2.2, ease: 'easeOut', delay: 0.2 }}
            className="absolute left-[35px] top-[35px] w-[290px] h-[290px] sm:left-[55px] sm:top-[55px] sm:w-[330px] sm:h-[330px] bg-black/90 rounded-3xl blur-2xl"
            style={{ transform: 'translateZ(-2px)' }}
          />

          {/* =========================================================================
              LEVEL 0: FOUNDATION PODIUM & PLAZA SLAB (Rises 0.3s)
             ========================================================================= */}
          <motion.div
            initial={{ opacity: 0, y: -60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
            className="absolute left-[45px] top-[45px] w-[270px] h-[270px] sm:left-[60px] sm:top-[60px] sm:w-[320px] sm:h-[320px] rounded-2xl border border-slate-700/60"
            style={{
              transformStyle: 'preserve-3d',
              transform: 'translateZ(12px)',
              background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
              boxShadow: '0 12px 36px rgba(0,0,0,0.75)',
            }}
          >
            {/* Plaza Lighting & Paved Entrance */}
            <div className="absolute bottom-3 left-6 right-6 h-8 flex items-center justify-between px-3 border-t border-emerald-500/25 bg-emerald-950/40 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400" />
              <div className="h-0.5 w-24 bg-gradient-to-r from-emerald-500/40 via-emerald-400/90 to-emerald-500/40" />
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400" />
            </div>
            {/* Corner Architectural Beacons */}
            <div className="absolute top-2 left-2 w-1.5 h-1.5 rounded-full bg-emerald-400/60" />
            <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-emerald-400/60" />
          </motion.div>

          {/* =========================================================================
              LEVEL 1: MAIN RESIDENTIAL MODULE (Rises 1.0s)
             ========================================================================= */}
          <motion.div
            initial={{ opacity: 0, y: -100 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 1.0 }}
            className="absolute left-[70px] top-[70px] w-[220px] h-[220px] sm:left-[90px] sm:top-[90px] sm:w-[260px] sm:h-[260px] rounded-2xl border border-slate-700/70"
            style={{
              transformStyle: 'preserve-3d',
              transform: 'translateZ(65px)',
              background: 'linear-gradient(135deg, #334155 0%, #1e293b 60%, #0f172a 100%)',
              boxShadow: '0 18px 42px rgba(0,0,0,0.85)',
            }}
          >
            {/* Front Architectural Facade - Windows with Progressive Lighting */}
            <div className="absolute inset-2 grid grid-cols-3 gap-2.5 p-2.5">
              {/* Window 1: Warm Golden Living Space */}
              <motion.div
                initial={{ opacity: 0.3 }}
                animate={{ opacity: [0.3, 0.7, 1] }}
                transition={{ duration: 1.5, delay: 1.8 }}
                className="relative rounded-md bg-amber-500/25 border border-amber-400/40 overflow-hidden flex items-center justify-center shadow-inner"
              >
                <div className="w-4 h-4 rounded-full bg-amber-300/50 blur-xs" />
                <div className="absolute inset-0 bg-gradient-to-br from-amber-400/15 via-transparent to-amber-900/40" />
              </motion.div>

              {/* Window 2: Emerald Brand Accent Hub */}
              <motion.div
                initial={{ opacity: 0.2 }}
                animate={{ opacity: [0.2, 0.8, 1] }}
                transition={{ duration: 1.8, delay: 2.2 }}
                className="relative rounded-md bg-emerald-500/30 border border-emerald-400/60 overflow-hidden flex items-center justify-center shadow-md shadow-emerald-500/25"
              >
                <div className="w-5 h-5 rounded-full bg-emerald-400/60 blur-xs animate-pulse" />
                <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/30 via-transparent to-teal-300/30" />
              </motion.div>

              {/* Window 3: Studio Study Room */}
              <motion.div
                initial={{ opacity: 0.2 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.2, delay: 2.6 }}
                className="relative rounded-md bg-amber-500/25 border border-amber-400/40 overflow-hidden flex items-center justify-center"
              >
                <div className="w-4 h-4 rounded-full bg-amber-300/40 blur-xs" />
              </motion.div>
            </div>

            {/* Glass Balcony Projecting Outward with Specular Edge */}
            <motion.div
              initial={{ opacity: 0, z: -10 }}
              animate={{ opacity: 1, z: 20 }}
              transition={{ duration: 1.2, delay: 3.0 }}
              className="absolute -bottom-3.5 left-4 right-4 h-7 rounded-lg backdrop-blur-md border border-white/30 bg-white/10 flex items-center justify-between px-3"
              style={{
                boxShadow: '0 6px 20px rgba(0,0,0,0.5)',
              }}
            >
              <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-white/50 to-transparent" />
            </motion.div>
          </motion.div>

          {/* =========================================================================
              LEVEL 2: UPPER CANTILEVERED SUITES (Rises in Scene 2: ~4.2s)
             ========================================================================= */}
          <motion.div
            initial={{ opacity: 0, y: -120 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 3.8 }}
            className="absolute left-[95px] top-[95px] w-[170px] h-[170px] sm:left-[120px] sm:top-[120px] sm:w-[200px] sm:h-[200px] rounded-2xl border border-slate-600/70"
            style={{
              transformStyle: 'preserve-3d',
              transform: 'translateZ(125px)',
              background: 'linear-gradient(135deg, #475569 0%, #334155 50%, #1e293b 100%)',
              boxShadow: '0 24px 50px rgba(0,0,0,0.85)',
            }}
          >
            {/* Upper Units with Dual Corner Glazing */}
            <div className="absolute inset-2 flex flex-col justify-between p-2">
              <div className="flex justify-between items-center">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 4.8, duration: 1 }}
                  className="w-8 h-8 rounded bg-amber-400/25 border border-amber-300/40 flex items-center justify-center shadow-xs"
                >
                  <div className="w-3 h-3 rounded-full bg-amber-200/50 blur-xs" />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 5.2, duration: 1 }}
                  className="w-8 h-8 rounded bg-emerald-400/30 border border-emerald-300/50 flex items-center justify-center shadow-xs"
                >
                  <div className="w-3 h-3 rounded-full bg-emerald-200/50 blur-xs" />
                </motion.div>
              </div>

              {/* Cantilevered Glass Balcony */}
              <div className="w-full h-5 rounded backdrop-blur-md bg-white/10 border border-white/20 flex items-center px-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
            </div>
          </motion.div>

          {/* =========================================================================
              LEVEL 3: ROOFTOP SKY LOUNGE & CROWN PERGOLA (Rises in Scene 2: ~5.5s)
             ========================================================================= */}
          <motion.div
            initial={{ opacity: 0, y: -140 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 5.2 }}
            className="absolute left-[120px] top-[120px] w-[120px] h-[120px] sm:left-[150px] sm:top-[150px] sm:w-[140px] sm:h-[140px] rounded-xl border border-emerald-500/40"
            style={{
              transformStyle: 'preserve-3d',
              transform: 'translateZ(185px)',
              background: 'linear-gradient(135deg, #0f172a 0%, #064e3b 100%)',
              boxShadow: '0 20px 40px rgba(16, 185, 129, 0.25)',
            }}
          >
            {/* Rooftop Pergola Beams */}
            <div className="absolute inset-1.5 flex flex-col justify-between p-1.5">
              <div className="flex justify-between gap-1">
                {[1, 2, 3, 4].map((bar) => (
                  <div
                    key={bar}
                    className="flex-1 h-1.5 rounded-xs bg-slate-300/40 border-b border-slate-400/60"
                  />
                ))}
              </div>

              {/* Sky Lounge Glow Beacon */}
              <div className="flex items-center justify-center py-1">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                </span>
              </div>

              {/* Crown Garden Silhouette */}
              <div className="h-1 bg-gradient-to-r from-emerald-500/50 via-teal-400/80 to-emerald-500/50 rounded-full" />
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Atmospheric Lower Caption for Scene 1 & 2 */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="absolute bottom-6 sm:bottom-10 left-0 right-0 flex flex-col items-center pointer-events-none px-4 text-center"
      >
        <span className="text-[11px] sm:text-xs font-semibold tracking-[0.25em] text-emerald-400/90 uppercase">
          {scene === 'scene1'
            ? 'ARCHITECTURAL SYNTHESIS • FOUNDATIONS'
            : 'CO-LIVING SPACES • SPATIAL ASSEMBLY'}
        </span>
        <span className="text-[10px] text-slate-400 mt-1 max-w-sm">
          Simulating urban accommodation density and honest living costs across Indian cities
        </span>
      </motion.div>
    </div>
  )
}
