import React, { useState, useMemo, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { SearchParams } from '../types'
import { useListings } from '../hooks/useListings'
import SearchFilters from '../components/listings/SearchFilters'
import ListingGrid from '../components/listings/ListingGrid'
import Pagination from '../components/ui/Pagination'
import AskPanel from '../components/ai/AskPanel'
import PropertyMap from '../components/listings/PropertyMap'
import LocationAutocomplete from '../components/location/LocationAutocomplete'
import IntroExperience from '../components/intro/IntroExperience'
import { useLocationStore } from '../store/locationStore'
import { formatCurrency, calculateEstimatedTrueCost } from '../utils/formatters'
import {
  Sparkles,
  Search,
  ArrowRight,
  List,
  Map,
  Zap,
  Navigation,
  RotateCcw,
  ShieldCheck,
  Check,
  Building2,
} from 'lucide-react'

export default function HomePage() {
  const { selectedDestination, searchRadius, setSearchRadius, clearDestination } =
    useLocationStore()

  const [params, setParams] = useState<SearchParams>({
    page: 0,
    size: 18,
    lat: selectedDestination?.lat,
    lng: selectedDestination?.lng,
    radius: selectedDestination ? searchRadius : undefined,
  })

  const { data, isLoading } = useListings(params)
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list')
  const [sortBy, setSortBy] = useState<string>('recommended')
  const [heroBudget, setHeroBudget] = useState<number>(20000)

  // Part A: Cinematic Intro Management
  const [introDone, setIntroDone] = useState<boolean>(false)

  // 3D Card Interactive Tilt & Touch Detection
  const cardRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 })
  const [isTouchDevice, setIsTouchDevice] = useState(false)

  // Animated Match Score Counter
  const [animatedMatch, setAnimatedMatch] = useState(0)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches)
    }
  }, [])

  // Animate Match Score when intro completes
  useEffect(() => {
    if (!introDone) return
    let start = 0
    const target = 94
    const duration = 1200
    const stepTime = 20
    const increment = target / (duration / stepTime)

    const timer = setInterval(() => {
      start += increment
      if (start >= target) {
        setAnimatedMatch(target)
        clearInterval(timer)
      } else {
        setAnimatedMatch(Math.floor(start))
      }
    }, stepTime)

    return () => clearInterval(timer)
  }, [introDone])

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isTouchDevice || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    const rotateX = -(y / (rect.height / 2)) * 7
    const rotateY = (x / (rect.width / 2)) * 7
    setTilt({ rotateX, rotateY })
  }

  const handleCardMouseLeave = () => {
    setTilt({ rotateX: 0, rotateY: 0 })
  }

  // Find real property from live curated DB if available
  const featuredListing = useMemo(() => {
    if (!data?.content || data.content.length === 0) return null
    return (
      data.content.find((l) => l.title?.toLowerCase().includes('stanza')) ||
      data.content[0]
    )
  }, [data?.content])

  const featuredTrueCost = useMemo(() => {
    if (!featuredListing) return 15800
    return calculateEstimatedTrueCost(
      featuredListing.price,
      featuredListing.electricityAvg,
      featuredListing.foodAvg,
      featuredListing.internetAvg,
      1200,
      featuredListing.foodIncluded,
      featuredListing.internetIncluded
    )
  }, [featuredListing])

  // Sync params when destination or radius changes
  useEffect(() => {
    if (selectedDestination) {
      setParams((prev) => ({
        ...prev,
        lat: selectedDestination.lat,
        lng: selectedDestination.lng,
        radius: searchRadius,
        neighbourhood: undefined,
        page: 0,
      }))
    }
  }, [selectedDestination, searchRadius])

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setParams((prev) => ({
      ...prev,
      maxPrice: heroBudget,
      page: 0,
    }))
    const listingsElement = document.getElementById('explore-listings')
    if (listingsElement) {
      listingsElement.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const handleSearch = (newParams: SearchParams) =>
    setParams((prev) => ({ ...prev, ...newParams, size: prev.size }))

  const handlePageChange = (page: number) => setParams((prev) => ({ ...prev, page }))

  const handleSortChange = (value: string) => {
    setSortBy(value)
    setParams((prev) => ({
      ...prev,
      sortBy: value as SearchParams['sortBy'],
      page: 0,
    }))
  }

  // Sort listings dynamically
  const sortedListings = useMemo(() => {
    if (!data?.content) return []
    const list = [...data.content]

    if (sortBy === 'lowest-rent') {
      return list.sort((a, b) => a.price - b.price)
    }
    if (sortBy === 'lowest-true-cost') {
      return list.sort((a, b) => {
        const tcA = calculateEstimatedTrueCost(
          a.price,
          a.electricityAvg,
          a.foodAvg,
          a.internetAvg,
          1200,
          a.foodIncluded,
          a.internetIncluded
        )
        const tcB = calculateEstimatedTrueCost(
          b.price,
          b.electricityAvg,
          b.foodAvg,
          b.internetAvg,
          1200,
          b.foodIncluded,
          b.internetIncluded
        )
        return tcA - tcB
      })
    }
    if (sortBy === 'highest-rated') {
      return list.sort((a, b) => (b.safetyScore || 4) - (a.safetyScore || 4))
    }
    return list
  }, [data?.content, sortBy])

  const handleExpandRadius = (newRadius: number) => {
    setSearchRadius(newRadius)
    setParams((prev) => ({ ...prev, radius: newRadius, page: 0 }))
  }

  const handleResetToAll = () => {
    clearDestination()
    setParams({ page: 0, size: 18 })
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      {/* =========================================================================
          PART A: CINEMATIC 3D INTRO EXPERIENCE (WITH SKIP & REDUCED MOTION)
         ========================================================================= */}
      {!introDone && <IntroExperience onComplete={() => setIntroDone(true)} />}

      {/* =========================================================================
          1. 2026 AI SAAS HERO SECTION WITH STAGGERED MOTION & FLOATING AI PREVIEW
         ========================================================================= */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-16 lg:pb-28">
        {/* Subtle Ambient Mesh Background */}
        <div className="absolute inset-0 ambient-mesh pointer-events-none" />
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-teal-500/10 dark:bg-teal-500/15 blur-3xl rounded-full pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Content Column with Staggered Entrance */}
            <div className="lg:col-span-7 text-left space-y-6">
              {/* Eyebrow Pill */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.5 }}
                className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-500/10 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-500/20 text-xs font-bold shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-teal-500 dark:text-teal-400" />
                <span>AI-POWERED RENTAL DECISION ENGINE</span>
              </motion.div>

              {/* Main Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.1]"
              >
                Find a place that <br className="hidden sm:inline" />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-400 dark:from-teal-300 dark:via-emerald-300 dark:to-teal-200">
                  actually fits your life.
                </span>
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed"
              >
                RentWise decodes your <strong>True Monthly Cost of Living</strong> (Rent + Food + Commute + Utilities) with deterministic AI scoring across tech hubs and university corridors in India.
              </motion.p>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55, duration: 0.55 }}
                className="flex flex-wrap items-center gap-3 pt-2"
              >
                <Link
                  to="/match"
                  className="px-6 py-3 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-teal-600/25 flex items-center gap-2 transition-all hover:scale-105"
                >
                  <Zap className="w-4 h-4" />
                  <span>Find My Best Match</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href="#explore-listings"
                  className="px-5 py-3 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-sm rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs transition-all"
                >
                  Explore {data?.totalElements ? `${data.totalElements} Properties` : 'Verified Properties'}
                </a>
              </motion.div>

              {/* Trust Indicators */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.55 }}
                className="flex flex-wrap items-center gap-6 pt-4 text-xs text-slate-500 dark:text-slate-400 font-medium"
              >
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>100% Verified Listings</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>Zero Hidden Commute Bills</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <span>12+ Indian Metros • 198 Properties</span>
                </div>
              </motion.div>
            </div>

            {/* Right Interactive AI Decision Preview Card with 3D Tilt */}
            <motion.div
              initial={{ opacity: 0, x: 45, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ delay: 0.35, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 flex justify-center"
            >
              <div
                ref={cardRef}
                onMouseMove={handleCardMouseMove}
                onMouseLeave={handleCardMouseLeave}
                style={{
                  transform: isTouchDevice
                    ? undefined
                    : `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                  transition: 'transform 0.15s ease-out',
                }}
                className="w-full max-w-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl border border-teal-500/30 dark:border-teal-500/40 shadow-2xl p-6 relative overflow-hidden transition-colors duration-200"
              >
                {/* Subtle top ambient glow */}
                <div className="absolute top-0 right-0 w-36 h-36 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-pulse" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                      Live AI Decision Engine
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-300">
                    #1 Top Match
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-base text-slate-900 dark:text-white">
                        {featuredListing?.title || 'Stanza Living Tokyo House'}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {featuredListing?.neighbourhood
                          ? `${featuredListing.neighbourhood}, Noida Corridor`
                          : 'Sector 128, Noida Expressway'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="px-2.5 py-1 rounded-xl bg-teal-500/15 border border-teal-500/30 text-teal-800 dark:text-teal-300 text-xs font-black">
                        {animatedMatch}% Match
                      </div>
                    </div>
                  </div>

                  {/* Financial True Cost Breakdown Pill */}
                  <div className="bg-slate-50 dark:bg-slate-800/80 rounded-2xl p-3.5 border border-slate-200/80 dark:border-slate-700/80">
                    <div className="flex items-baseline justify-between mb-2">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">Sticker Rent</span>
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          {featuredListing ? `${formatCurrency(featuredListing.price)}/mo` : '₹14,000/mo'}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] font-bold text-teal-700 dark:text-teal-400 uppercase">
                          True Living Cost
                        </span>
                        <p className="text-lg font-black text-teal-700 dark:text-teal-300">
                          {formatCurrency(featuredTrueCost)}/mo
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-300 border-t border-slate-200/60 dark:border-slate-700/60 pt-2">
                      <div className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                        <Check className="w-3 h-3 shrink-0" />
                        <span>Food / 3 Meals Included</span>
                      </div>
                      <div className="flex items-center gap-1 text-teal-600 dark:text-teal-400 font-semibold">
                        <Navigation className="w-3 h-3 shrink-0" />
                        <span>2.4 km from campus</span>
                      </div>
                    </div>
                  </div>

                  <Link
                    to="/match"
                    className="w-full py-2.5 bg-slate-900 dark:bg-teal-600 hover:bg-teal-700 dark:hover:bg-teal-500 text-white rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                  >
                    <span>Run Match for Your Budget</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <div className="text-[10px] text-center text-slate-400 dark:text-slate-500 font-medium">
                    Verified property data from RentWise curated index
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* =========================================================================
              2. UNIFIED MULTI-SEGMENT SEARCH COMMAND BAR (FLOATS UPWARD)
             ========================================================================= */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12 max-w-5xl mx-auto bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-4 sm:p-6 shadow-xl border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100"
          >
            <form onSubmit={handleHeroSearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                {/* Segment 1: Where */}
                <div className="md:col-span-7">
                  <LocationAutocomplete
                    label="Target College, Office or Locality"
                    placeholder="Search college, office, area or address across India..."
                    showNearbyPills={true}
                    onSelect={(place) => {
                      setParams((prev) => ({
                        ...prev,
                        lat: place.lat,
                        lng: place.lng,
                        radius: searchRadius,
                        page: 0,
                      }))
                      const listingsElement = document.getElementById('explore-listings')
                      if (listingsElement) {
                        listingsElement.scrollIntoView({ behavior: 'smooth' })
                      }
                    }}
                  />
                </div>

                {/* Segment 2: Monthly Budget */}
                <div className="md:col-span-5">
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Max Monthly Budget
                    </label>
                    <span className="text-xs font-bold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md">
                      {formatCurrency(heroBudget)}/mo
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5000"
                    max="40000"
                    step="500"
                    value={heroBudget}
                    onChange={(e) => setHeroBudget(Number(e.target.value))}
                    className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600 mt-2"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 mt-1">
                    <span>₹5,000</span>
                    <span>₹20,000</span>
                    <span>₹40,000+</span>
                  </div>
                </div>
              </div>

              {/* Segment 3: Submit & Radius Bar */}
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <Navigation className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                  <span className="font-semibold">Commute Radius:</span>
                  <div className="flex gap-1">
                    {[2, 5, 10, 15, 25].map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          setSearchRadius(r)
                          if (selectedDestination) {
                            setParams((prev) => ({ ...prev, radius: r, page: 0 }))
                          }
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          searchRadius === r
                            ? 'bg-teal-600 text-white shadow-xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {r} km
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-6 py-2.5 bg-slate-950 hover:bg-teal-600 dark:bg-teal-600 dark:hover:bg-teal-500 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  <span>Discover Nearby Homes</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </section>

      {/* =========================================================================
          3. THE RENTWISE DIFFERENCE: TRUE COST VISUAL BREAKDOWN
         ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-br from-slate-900 via-slate-925 to-teal-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl border border-slate-800 overflow-hidden relative">
          <div className="max-w-3xl mb-10">
            <span className="text-xs font-extrabold uppercase tracking-widest text-teal-400">
              The RentWise Difference
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight mt-1 mb-3">
              "Rent is only part of the monthly cost."
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              A ₹8,000 PG far from your campus or office can easily cost you ₹12,000/month after transportation and food. RentWise reveals the <strong>True Cost of Living</strong> before you commit.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Option A: Far Away PG */}
            <div className="bg-slate-800/80 rounded-3xl p-6 sm:p-7 border border-slate-700/80 flex flex-col justify-between hover:border-slate-600 transition-all duration-300">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    Option A: Far from Campus
                  </span>
                  <span className="text-xs text-slate-400">7.5 km away</span>
                </div>
                <h3 className="font-bold text-base text-white mb-3">Budget PG (Hidden Commute Drain)</h3>

                <div className="space-y-2 text-xs text-slate-300 border-b border-slate-700 pb-3 mb-3">
                  <div className="flex justify-between">
                    <span>Base Monthly Rent</span>
                    <span className="font-semibold text-white">₹8,000</span>
                  </div>
                  <div className="flex justify-between text-rose-300">
                    <span>+ Daily Commute & Bike Fuel</span>
                    <span className="font-semibold">+ ₹2,000</span>
                  </div>
                  <div className="flex justify-between text-rose-300">
                    <span>+ Daily Food & Tiffin (No Mess)</span>
                    <span className="font-semibold">+ ₹1,500</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>+ Utilities & Wi-Fi</span>
                    <span className="font-semibold">+ ₹500</span>
                  </div>
                </div>

                {/* Visual Ratio Bar */}
                <div className="space-y-1 mb-4">
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Sticker Rent (67%)</span>
                    <span className="text-rose-400 font-bold">Overhead (+33%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-700/80 overflow-hidden flex">
                    <div className="h-full bg-slate-400 w-[67%]" title="Base Rent" />
                    <div className="h-full bg-rose-500 w-[33%] animate-pulse" title="Hidden Costs" />
                  </div>
                </div>
              </div>

              <div className="flex items-baseline justify-between pt-2 border-t border-slate-700/50">
                <span className="text-xs text-slate-400">Actual Monthly Drain</span>
                <span className="text-xl font-black text-rose-400">
                  ₹12,000<span className="text-xs font-normal text-slate-400">/mo</span>
                </span>
              </div>
            </div>

            {/* Option B: RentWise Recommended */}
            <div className="bg-gradient-to-br from-teal-900/60 to-emerald-900/60 rounded-3xl p-6 sm:p-7 border-2 border-teal-500 flex flex-col justify-between shadow-xl shadow-teal-950/40 hover:scale-[1.01] transition-all duration-300 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-teal-400" />
                    Option B: 800m from Campus
                  </span>
                  <span className="text-xs text-teal-300 font-semibold">Walk / 5 min Metro</span>
                </div>
                <h3 className="font-bold text-base text-white mb-3">Managed Coliving with Mess</h3>

                <div className="space-y-2 text-xs text-slate-200 border-b border-teal-800 pb-3 mb-3">
                  <div className="flex justify-between">
                    <span>Base Monthly Rent</span>
                    <span className="font-semibold text-white">₹10,000</span>
                  </div>
                  <div className="flex justify-between text-emerald-300">
                    <span>+ Commute (Walk / Short transit)</span>
                    <span className="font-semibold">+ ₹300</span>
                  </div>
                  <div className="flex justify-between text-emerald-300">
                    <span>+ Food Included (3 Times Daily)</span>
                    <span className="font-bold">₹0 extra</span>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>+ High Speed Wi-Fi Included</span>
                    <span className="font-semibold">+ ₹200</span>
                  </div>
                </div>

                {/* Visual Ratio Bar */}
                <div className="space-y-1 mb-4">
                  <div className="flex justify-between text-[10px] text-teal-200">
                    <span>Sticker Rent (95%)</span>
                    <span className="text-emerald-400 font-bold">Minimal Overhead (5%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-teal-950 overflow-hidden flex border border-teal-500/30">
                    <div className="h-full bg-teal-400 w-[95%]" title="Base Rent" />
                    <div className="h-full bg-emerald-400 w-[5%]" title="Overhead" />
                  </div>
                </div>
              </div>

              <div className="flex items-baseline justify-between pt-2 border-t border-teal-800/60">
                <div>
                  <span className="text-xs text-teal-200 font-medium">True Cost of Living</span>
                  <p className="text-xs text-emerald-300 font-bold">Saves ₹1,500 every month</p>
                </div>
                <span className="text-xl font-black text-teal-300">
                  ₹10,500<span className="text-xs font-normal text-slate-300">/mo</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. ASK RENTWISE COPILOT BANNER
         ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AskPanel />
      </section>

      {/* =========================================================================
          5. PROPERTY DISCOVERY EXPLORER
         ========================================================================= */}
      <section id="explore-listings" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Active Destination Header Bar */}
        {selectedDestination && (
          <div className="mb-6 p-4 rounded-2xl bg-gradient-to-r from-teal-50 via-emerald-50 to-slate-50 dark:from-teal-950/50 dark:via-emerald-950/40 dark:to-slate-900 border border-teal-200/80 dark:border-teal-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs shrink-0">
                <Navigation className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Showing properties within {searchRadius} km of {selectedDestination.name}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-200 dark:bg-teal-900 text-teal-900 dark:text-teal-200 capitalize">
                    {selectedDestination.type}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{selectedDestination.address}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleExpandRadius(searchRadius + 10)}
                className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-slate-700 transition-all shadow-xs cursor-pointer"
              >
                + Expand (+10km)
              </button>
              <button
                onClick={handleResetToAll}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all flex items-center gap-1 shadow-xs cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Show All</span>
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Explore Verified Properties
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Showing {data?.totalElements ?? 0} properties with True Cost calculations and verified amenities
            </p>
          </div>

          {/* Controls: Sorting + View Mode */}
          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 shadow-xs cursor-pointer"
            >
              <option value="recommended">Sort: RentWise Recommended</option>
              <option value="lowest-true-cost">Sort: Lowest True Cost</option>
              <option value="lowest-rent">Sort: Lowest Rent</option>
              <option value="highest-rated">Sort: Highest Safety Score</option>
            </select>

            <div className="flex bg-white dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs">
              <button
                onClick={() => setViewMode('list')}
                className={`flex items-center px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <List className="w-3.5 h-3.5 mr-1" /> List
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`flex items-center px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  viewMode === 'map'
                    ? 'bg-slate-900 dark:bg-slate-700 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Map className="w-3.5 h-3.5 mr-1" /> Map
              </button>
            </div>
          </div>
        </div>

        {/* Two-Column Explorer Layout */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left Sidebar Filters */}
          <aside className="w-full lg:w-80 shrink-0">
            <SearchFilters
              onSearch={handleSearch}
              initialParams={params}
              totalResults={data?.totalElements}
              isSearching={isLoading}
            />
          </aside>

          {/* Right Listings Results Grid */}
          <div className="flex-1 min-w-0 w-full">
            {viewMode === 'list' ? (
              <>
                <ListingGrid
                  listings={sortedListings}
                  isLoading={isLoading}
                  onResetFilters={handleResetToAll}
                />

                {data && data.totalPages > 1 && (
                  <div className="mt-12 flex justify-center">
                    <Pagination
                      currentPage={data.number}
                      totalPages={data.totalPages}
                      onPageChange={handlePageChange}
                    />
                  </div>
                )}
              </>
            ) : (
              <div className="h-[650px] w-full bg-white dark:bg-slate-900 shadow-xl rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 sticky top-28">
                <PropertyMap listings={data?.content ?? []} />
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
