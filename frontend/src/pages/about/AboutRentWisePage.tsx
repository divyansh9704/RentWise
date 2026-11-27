import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import AboutNavigation from './components/AboutNavigation'
import AboutHeroScene from './components/AboutHeroScene'
import WhyRentWiseSection from './components/WhyRentWiseSection'
import WhatIsRentWiseSection from './components/WhatIsRentWiseSection'
import HowItWorksSection from './components/HowItWorksSection'
import RentWiseIntelligenceSection from './components/RentWiseIntelligenceSection'
import CuratedSanctuariesSection from './components/CuratedSanctuariesSection'
import SupportStorySection from './components/SupportStorySection'
import AboutFinalScene from './components/AboutFinalScene'
import AboutProgressTracker from './components/AboutProgressTracker'
import ExploreRentWiseCTA from './components/ExploreRentWiseCTA'

export default function AboutRentWisePage() {
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState<number>(1)

  // Scroll smoothly to a specified section ID
  const scrollToSection = useCallback((sectionId: number) => {
    const el = document.getElementById(`about-section-${sectionId}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
      setActiveSection(sectionId)
    }
  }, [])

  // Handle navigate to exploration page
  const handleExplore = useCallback(() => {
    navigate('/')
  }, [navigate])

  // Setup ScrollSpy using IntersectionObserver
  useEffect(() => {
    document.title = 'About RentWise — Story, Architecture & Rental Intelligence'

    const observerOptions: IntersectionObserverInit = {
      root: null,
      rootMargin: '-20% 0px -40% 0px',
      threshold: 0.15,
    }

    const observerCallback: IntersectionObserverCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id
          const match = id.match(/about-section-(\d+)/)
          if (match && match[1]) {
            setActiveSection(parseInt(match[1], 10))
          }
        }
      })
    }

    const observer = new IntersectionObserver(observerCallback, observerOptions)

    for (let i = 1; i <= 8; i++) {
      const el = document.getElementById(`about-section-${i}`)
      if (el) observer.observe(el)
    }

    return () => observer.disconnect()
  }, [])

  // Keyboard navigation for accessibility
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      if (e.key === 'Home') {
        scrollToSection(1)
      } else if (e.key === 'End') {
        scrollToSection(8)
      } else if (e.key === 'PageDown' || e.key === 'ArrowDown') {
        if (e.altKey || e.metaKey) {
          e.preventDefault()
          setActiveSection((prev) => {
            const next = Math.min(8, prev + 1)
            scrollToSection(next)
            return next
          })
        }
      } else if (e.key === 'PageUp' || e.key === 'ArrowUp') {
        if (e.altKey || e.metaKey) {
          e.preventDefault()
          setActiveSection((prev) => {
            const prevSec = Math.max(1, prev - 1)
            scrollToSection(prevSec)
            return prevSec
          })
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [scrollToSection])

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 selection:bg-emerald-500 selection:text-white font-sans transition-colors duration-200 antialiased relative">
      {/* 1. Persistent Top Navigation */}
      <AboutNavigation onExploreClick={handleExplore} />

      {/* 2. Floating Story Progress Tracker (Section Dots on Desktop) */}
      <AboutProgressTracker
        activeSection={activeSection}
        onSelectSection={scrollToSection}
      />

      {/* 3. Floating Bottom-Right Explore CTA */}
      <ExploreRentWiseCTA onExplore={handleExplore} />

      {/* 4. Main 8 Storytelling Sections */}
      <main className="relative">
        {/* Section 1: The Opening Scene */}
        <AboutHeroScene onDiscoverClick={() => scrollToSection(2)} />

        {/* Section 2: Why RentWise? (Problem Breakdown) */}
        <WhyRentWiseSection />

        {/* Section 3: What is RentWise? (Platform Overview) */}
        <WhatIsRentWiseSection />

        {/* Section 4: How RentWise Works (5-Stage Journey) */}
        <HowItWorksSection />

        {/* Section 5: The RentWise Intelligence (Live Capabilities) */}
        <RentWiseIntelligenceSection />

        {/* Section 6: Curated Sanctuaries Across India's Tech Corridors */}
        <CuratedSanctuariesSection />

        {/* Section 7: Trust, Support & Connection */}
        <SupportStorySection />

        {/* Section 8: Final Cinematic Scene */}
        <AboutFinalScene onExploreClick={handleExplore} />
      </main>
    </div>
  )
}
