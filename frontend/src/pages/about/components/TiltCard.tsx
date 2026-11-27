import React, { useRef, useState } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

interface TiltCardProps {
  children: React.ReactNode
  className?: string
  glareOpacity?: number
  tiltMax?: number
  scaleOnHover?: number
  onClick?: () => void
}

/**
 * Apple-style 3D Tilt Card with dynamic cursor-following specular glare.
 * Uses Framer Motion springs for silky-smooth physical deceleration.
 */
export default function TiltCard({
  children,
  className = '',
  glareOpacity = 0.15,
  tiltMax = 7,
  scaleOnHover = 1.02,
  onClick,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const [isHovered, setIsHovered] = useState(false)

  // Motion values normalized between -0.5 and 0.5
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  // Specular sheen coordinates (px)
  const [glarePos, setGlarePos] = useState({ x: 0, y: 0 })

  // Spring physics configuration for Apple-style buttery deceleration
  const springConfig = { damping: 20, stiffness: 150 }
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [tiltMax, -tiltMax]), springConfig)
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-tiltMax, tiltMax]), springConfig)
  const scale = useSpring(isHovered ? scaleOnHover : 1, springConfig)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const mouseRelX = e.clientX - rect.left
    const mouseRelY = e.clientY - rect.top

    setGlarePos({ x: mouseRelX, y: mouseRelY })

    // Normalize from -0.5 to 0.5
    const normX = mouseRelX / rect.width - 0.5
    const normY = mouseRelY / rect.height - 0.5
    x.set(normX)
    y.set(normY)
  }

  const handleMouseEnter = () => {
    setIsHovered(true)
  }

  const handleMouseLeave = () => {
    setIsHovered(false)
    x.set(0)
    y.set(0)
  }

  return (
    <div
      style={{ perspective: 1000 }}
      className="relative"
    >
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={onClick}
        style={{
          rotateX,
          rotateY,
          scale,
          transformStyle: 'preserve-3d',
        }}
        className={`relative overflow-hidden transition-shadow duration-300 ${className} ${
          isHovered ? 'shadow-2xl shadow-emerald-500/10' : 'shadow-lg'
        }`}
      >
        {/* Specular Radial Glare */}
        {isHovered && (
          <div
            className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
            style={{
              background: `radial-gradient(circle 260px at ${glarePos.x}px ${glarePos.y}px, rgba(255, 255, 255, ${glareOpacity}), transparent 75%)`,
            }}
          />
        )}

        {/* Content */}
        <div style={{ transform: 'translateZ(20px)' }} className="relative z-10 w-full h-full">
          {children}
        </div>
      </motion.div>
    </div>
  )
}
