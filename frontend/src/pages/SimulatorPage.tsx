import React, { useState, useMemo, useEffect } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import {
  ShieldCheck,
  Sparkles,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  AlertTriangle,
  Sliders,
  DollarSign,
  Navigation,
  ChevronDown,
  ChevronUp,
  Zap,
  Building,
  BarChart3,
} from 'lucide-react'
import { useListings, useListing } from '../hooks/useListings'
import { useLocationStore } from '../store/locationStore'
import { formatCurrency } from '../utils/formatters'
import { getListingImage } from '../utils/imageUtils'
import { InfoTooltip } from '../components/common/InfoTooltip'
import {
  calculateFinancialResilience,
  UserFinancialProfile,
} from '../utils/resilienceCalculator'
import type { Listing } from '../types'

export default function SimulatorPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { selectedDestination } = useLocationStore()
  const { data: listingsData, isLoading: isLoadingListings } = useListings({ size: 250 })

  const allListings: Listing[] = useMemo(() => {
    return listingsData?.content || []
  }, [listingsData])

  const paramId = searchParams.get('listingId')
  const paramIdNum = paramId ? parseInt(paramId, 10) : null
  const hasExplicitParamId = paramIdNum !== null && !isNaN(paramIdNum) && paramIdNum > 0

  // Selected Property Context (Guaranteed consistent property identity)
  const [selectedListingId, setSelectedListingId] = useState<number | null>(paramIdNum)
  const [isPropertyPickerOpen, setIsPropertyPickerOpen] = useState(false)
  const [propertySearchQuery, setPropertySearchQuery] = useState('')

  // Sync selectedListingId when URL parameter changes
  useEffect(() => {
    if (paramIdNum) {
      setSelectedListingId(paramIdNum)
    }
  }, [paramIdNum])

  // Direct fetch by ID (Guarantees isolation and exact property match without relying on array index)
  const activeTargetId = hasExplicitParamId ? paramIdNum : (selectedListingId || 0)
  const {
    data: directListing,
    isLoading: isLoadingDirect,
  } = useListing(activeTargetId)

  // If no listing explicitly requested in URL and none selected yet, default to first available
  useEffect(() => {
    if (!hasExplicitParamId && selectedListingId === null && allListings.length > 0) {
      setSelectedListingId(allListings[0].id)
    }
  }, [hasExplicitParamId, selectedListingId, allListings])

  // Resolve target listing with ZERO SILENT FALLBACK when listingId was explicitly supplied (Requirement 8)
  const selectedListing: Listing | undefined = useMemo(() => {
    if (hasExplicitParamId) {
      if (directListing && directListing.id === paramIdNum) {
        return directListing
      }
      return allListings.find((l) => l.id === paramIdNum)
    }
    if (selectedListingId) {
      if (directListing && directListing.id === selectedListingId) {
        return directListing
      }
      return allListings.find((l) => l.id === selectedListingId) || allListings[0]
    }
    return allListings[0]
  }, [hasExplicitParamId, paramIdNum, selectedListingId, directListing, allListings])

  // Commute Mode
  const [transportMode, setTransportMode] = useState<string>('metro')

  // Optional User Financial Profile State
  const [monthlyIncomeInput, setMonthlyIncomeInput] = useState<string>('35000')
  const [savingsTargetInput, setSavingsTargetInput] = useState<string>('5000')
  const [emergencyBufferInput, setEmergencyBufferInput] = useState<string>('50000')

  // Active Stress Test Scenarios
  const [activeStressIds, setActiveStressIds] = useState<string[]>(['rent_10'])

  // Progressive Disclosure: Toggle advanced assumption details
  const [showAdvancedAssumptions, setShowAdvancedAssumptions] = useState<boolean>(false)

  const profile: UserFinancialProfile = useMemo(() => {
    const inc = parseFloat(monthlyIncomeInput.replace(/,/g, ''))
    const sav = parseFloat(savingsTargetInput.replace(/,/g, ''))
    const buf = parseFloat(emergencyBufferInput.replace(/,/g, ''))
    return {
      monthlyIncome: !isNaN(inc) && inc > 0 ? inc : undefined,
      savingsTarget: !isNaN(sav) && sav > 0 ? sav : undefined,
      emergencyBuffer: !isNaN(buf) && buf > 0 ? buf : undefined,
    }
  }, [monthlyIncomeInput, savingsTargetInput, emergencyBufferInput])

  // Compute Full Deterministic Financial Resilience
  const resilience = useMemo(() => {
    if (!selectedListing) return null
    return calculateFinancialResilience(
      selectedListing,
      selectedDestination?.lat,
      selectedDestination?.lng,
      transportMode,
      profile,
      activeStressIds,
      allListings
    )
  }, [selectedListing, selectedDestination, transportMode, profile, activeStressIds, allListings])

  const toggleStressScenario = (id: string) => {
    setActiveStressIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  const handleUseInAIMatch = () => {
    if (resilience) {
      navigate(`/match?budget=${resilience.trueMonthlyCost}`)
    } else {
      navigate('/match')
    }
  }

  // Loading state when explicit property is being fetched
  if (hasExplicitParamId && isLoadingDirect && !selectedListing) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-10 h-10 rounded-2xl bg-teal-500/20 text-teal-500 flex items-center justify-center mx-auto animate-spin">
          <Sparkles className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-slate-500">
          Loading financial resilience model for Property #{paramIdNum}...
        </p>
      </div>
    )
  }

  // Explicit error state if requested property not found (ZERO silent substitution)
  if (hasExplicitParamId && !isLoadingDirect && !selectedListing) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Property #{paramIdNum} Not Found
        </h2>
        <p className="text-xs text-slate-500">
          The requested property does not exist in the verified Indian rental database.
        </p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 rounded-xl bg-teal-600 text-white font-bold text-xs"
        >
          Browse Verified Properties
        </Link>
      </div>
    )
  }

  if (isLoadingListings && allListings.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-10 h-10 rounded-2xl bg-teal-500/20 text-teal-500 flex items-center justify-center mx-auto animate-spin">
          <Sparkles className="w-5 h-5" />
        </div>
        <p className="text-sm font-semibold text-slate-500">Loading verified property financial models...</p>
      </div>
    )
  }

  if (!selectedListing || !resilience) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">No Properties Available for Resilience Analysis</h2>
        <p className="text-xs text-slate-500">Please return to Explore to select a verified rental.</p>
        <Link to="/" className="inline-block px-5 py-2.5 rounded-xl bg-teal-600 text-white font-bold text-xs">
          Browse Verified Properties
        </Link>
      </div>
    )
  }

  // Invariant verification (Requirement 10: selectedListing.id === resilience.listingId)
  if (selectedListing.id !== resilience.listingId) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-rose-500 mx-auto" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Data Consistency Error</h2>
        <p className="text-xs text-slate-500">
          Property data isolation invariant failed (Target ID {selectedListing.id} vs Model ID {resilience.listingId}). Analysis halted.
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 py-8 sm:py-12 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* =========================================================================
            1. HEADER: RENTAL FINANCIAL RESILIENCE & RISK ANALYZER
           ========================================================================= */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-teal-500/10 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-500/20 text-xs font-bold shadow-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
            <span>RENTAL FINANCIAL RESILIENCE & RISK ANALYZER</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
            Rental Financial Resilience
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">
            Stress-test the real monthly cost of your rental before you commit. Evaluate whether a home remains financially sustainable when utilities, transit, or lease rates change.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs">
            <button
              onClick={handleUseInAIMatch}
              className="px-4 py-2 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-500/30 hover:bg-teal-100 dark:hover:bg-teal-900 font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <span>Use this scenario in AI Match</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* =========================================================================
            2. DETERMINISTIC FINANCIAL DECISION SUMMARY BANNER
           ========================================================================= */}
        <div className="bg-gradient-to-r from-teal-900/40 via-slate-900 to-slate-900 rounded-2xl border border-teal-500/40 p-5 sm:p-6 text-white shadow-lg space-y-2">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-teal-400 uppercase tracking-wider">
              <Sparkles className="w-4 h-4" />
              <span>Deterministic Financial Decision Summary</span>
            </div>
            <span
              className={`text-[10px] font-black uppercase px-2.5 py-1 rounded-full border ${
                resilience.riskTier === 'LOW_RISK'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : resilience.riskTier === 'MODERATE_RISK'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
              }`}
            >
              {resilience.riskLabel}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
            {resilience.decisionSummary}
          </p>
        </div>

        {/* =========================================================================
            3. TOP ROW: SELECTED PROPERTY (CARD 1) & USER FINANCIAL PROFILE (CARD 2)
           ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* CARD 1: Selected Property / Rental Context */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  Analyzed Property Context
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPropertyPickerOpen(!isPropertyPickerOpen)}
                className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>{isPropertyPickerOpen ? 'Done' : 'Switch Property'}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Switcher Dropdown */}
            {isPropertyPickerOpen && (
              <div className="p-3 bg-slate-50 dark:bg-slate-850 rounded-2xl border border-slate-200 dark:border-slate-750 space-y-2 animate-in fade-in">
                <input
                  type="text"
                  placeholder="Filter by title or neighbourhood..."
                  value={propertySearchQuery}
                  onChange={(e) => setPropertySearchQuery(e.target.value)}
                  className="w-full text-xs px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none"
                />
                <div className="max-h-48 overflow-y-auto space-y-1">
                  {allListings
                    .filter((l) =>
                      l.title.toLowerCase().includes(propertySearchQuery.toLowerCase()) ||
                      (l.neighbourhood || '').toLowerCase().includes(propertySearchQuery.toLowerCase())
                    )
                    .slice(0, 8)
                    .map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedListingId(item.id)
                          setIsPropertyPickerOpen(false)
                          navigate(`/simulator?listingId=${item.id}`, { replace: true })
                        }}
                        className={`w-full text-left p-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                          item.id === selectedListing.id
                            ? 'bg-teal-50 dark:bg-teal-950/60 font-bold text-teal-700 dark:text-teal-300'
                            : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <span className="truncate pr-2">{item.title}</span>
                        <span className="font-mono text-[11px] shrink-0">{formatCurrency(item.price)}/mo</span>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* Selected Property Card Preview */}
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="relative w-full sm:w-36 h-24 rounded-2xl overflow-hidden shadow-xs shrink-0 border border-slate-200 dark:border-slate-800">
                <img
                  src={getListingImage(selectedListing.imageUrl, selectedListing.roomType, selectedListing.id)}
                  alt={selectedListing.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-950/80 text-white">
                  ID: #{selectedListing.id}
                </div>
              </div>

              <div className="space-y-1.5 flex-1 min-w-0">
                <h4 className="font-extrabold text-base text-slate-900 dark:text-white truncate">
                  {selectedListing.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedListing.neighbourhood} • {resilience.calculatedDistanceKm.toFixed(1)} km to destination
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                    Rent: <strong>{formatCurrency(resilience.baseRent)}</strong>/mo
                  </span>
                  <span className="font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md border border-teal-500/20">
                    True Cost: <strong>{formatCurrency(resilience.trueMonthlyCost)}</strong>/mo
                  </span>
                </div>
              </div>
            </div>

            {/* Commute Transit Selector */}
            <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span className="flex items-center gap-1">
                  <Navigation className="w-3.5 h-3.5 text-teal-500" />
                  <span>Commute Mode for Transit Calculation</span>
                </span>
                <span className="font-mono text-teal-600 dark:text-teal-400">
                  {formatCurrency(resilience.transportation)}/mo
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { id: 'walk', label: 'Walk', icon: '🚶' },
                  { id: 'metro', label: 'Metro', icon: '🚇' },
                  { id: 'bike', label: 'Bike', icon: '🛵' },
                  { id: 'bus', label: 'Bus', icon: '🚌' },
                  { id: 'cab', label: 'Cab', icon: '🚕' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setTransportMode(m.id)}
                    className={`py-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                      transportMode === m.id
                        ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200 font-bold ring-1 ring-teal-500/30'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span className="text-xs block">{m.icon}</span>
                    <span className="text-[10px] block mt-0.5">{m.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* CARD 2: Optional User Financial Profile */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md p-6 space-y-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-1.5">
                  <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Your Financial Profile
                  </h3>
                  <InfoTooltip
                    title="Optional Financial Profile"
                    content="Optional — used only to calculate financial sustainability. We never save or share your personal numbers."
                  />
                </div>
                <span className="text-[10px] font-bold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-full border border-teal-500/20">
                  Optional Inputs
                </span>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
                Provide your monthly available budget or income to calculate precise affordability percentages, surplus buffers, and emergency coverage months.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. Monthly Available Income */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
                    Monthly Income (₹)
                  </label>
                  <input
                    type="number"
                    min="5000"
                    max="500000"
                    step="1000"
                    placeholder="e.g. 35000"
                    value={monthlyIncomeInput}
                    onChange={(e) => setMonthlyIncomeInput(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                  <span className="text-[9px] text-slate-400">Available take-home</span>
                </div>

                {/* 2. Monthly Savings Target */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
                    Savings Target (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100000"
                    step="500"
                    placeholder="e.g. 5000"
                    value={savingsTargetInput}
                    onChange={(e) => setSavingsTargetInput(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                  <span className="text-[9px] text-slate-400">Monthly goal</span>
                </div>

                {/* 3. Emergency Buffer */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block">
                    Emergency Buffer (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="1000000"
                    step="5000"
                    placeholder="e.g. 50000"
                    value={emergencyBufferInput}
                    onChange={(e) => setEmergencyBufferInput(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                  />
                  <span className="text-[9px] text-slate-400">Total liquid reserve</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>{profile.monthlyIncome ? '✓ Income customized' : '• Using standard baseline benchmark'}</span>
              <button
                type="button"
                onClick={() => {
                  setMonthlyIncomeInput('')
                  setSavingsTargetInput('')
                  setEmergencyBufferInput('')
                }}
                className="text-[11px] text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
              >
                Clear Profile
              </button>
            </div>
          </div>
        </div>

        {/* =========================================================================
            4. MIDDLE ROW: COST BREAKDOWN (CARD 3) & FINANCIAL RESILIENCE (CARD 4)
           ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* CARD 3: True Monthly Cost Breakdown */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  True Monthly Cost Breakdown
                </h3>
                <InfoTooltip
                  title="True Monthly Cost"
                  content="True Cost combines base sticker rent with realistic verified monthly living expenditures: electricity, food/mess, internet, and commute travel."
                />
              </div>
              <span className="text-sm font-black text-teal-700 dark:text-teal-300">
                {formatCurrency(resilience.trueMonthlyCost)}/mo
              </span>
            </div>

            {/* Stacked Percentage Visual Bar */}
            <div className="space-y-1.5">
              <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 flex overflow-hidden">
                {resilience.breakdown.map((item, idx) => {
                  const colors = ['bg-teal-500', 'bg-amber-500', 'bg-sky-500', 'bg-indigo-500', 'bg-emerald-500']
                  return (
                    <div
                      key={idx}
                      style={{ width: `${item.percentage}%` }}
                      className={`${colors[idx % colors.length]} h-full transition-all`}
                      title={`${item.label}: ${formatCurrency(item.amount)} (${item.percentage}%)`}
                    />
                  )
                })}
              </div>
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>Sticker Lease ({resilience.breakdown[0]?.percentage}%)</span>
                <span>Recurring Living Expenses ({Number((100 - (resilience.breakdown[0]?.percentage || 0)).toFixed(1))}%)</span>
              </div>
            </div>

            {/* Itemized Grid */}
            <div className="space-y-2 text-xs">
              {resilience.breakdown.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-850/70 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between"
                >
                  <div className="space-y-0.5">
                    <span className="font-bold text-slate-900 dark:text-slate-100 block">
                      {item.label}
                    </span>
                    <span className="text-[10px] text-slate-400 block">{item.description}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-black text-slate-900 dark:text-slate-100 block">
                      {item.amount === 0 ? 'Included' : formatCurrency(item.amount)}
                    </span>
                    <span className="text-[10px] font-semibold text-teal-600 dark:text-teal-400 block">
                      {item.percentage}% of total
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CARD 4: Financial Resilience & Sustainability */}
          <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md p-6 space-y-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Financial Resilience Metrics
                  </h3>
                  <InfoTooltip
                    title="Financial Resilience"
                    content="A deterministic sustainability index based on your affordability ratio, remaining surplus buffer, and cost stability. This is separate from the AI Match Score."
                  />
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-extrabold uppercase text-slate-400">Resilience:</span>
                  <span className="text-base font-black text-teal-600 dark:text-teal-400">
                    {resilience.resilienceScore} / 100
                  </span>
                </div>
              </div>

              {/* Metric Highlights Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-4">
                {/* 1. Affordability Ratio */}
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/70 dark:border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Affordability</span>
                  <span className="text-base font-extrabold text-slate-900 dark:text-white block mt-0.5">
                    {resilience.affordabilityRatio ? `${resilience.affordabilityRatio}%` : 'Standard'}
                  </span>
                  <span className="text-[9px] font-bold text-teal-600 dark:text-teal-400 block">
                    {resilience.riskLabel}
                  </span>
                </div>

                {/* 2. Remaining Monthly Budget */}
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/70 dark:border-slate-800">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Surplus Reserve</span>
                  <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400 block mt-0.5">
                    {resilience.remainingBudget !== undefined
                      ? formatCurrency(resilience.remainingBudget)
                      : 'N/A'}
                  </span>
                  <span className="text-[9px] text-slate-400 block">Remaining / month</span>
                </div>

                {/* 3. Emergency Buffer Coverage */}
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200/70 dark:border-slate-800 col-span-2 sm:col-span-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Safety Cushion</span>
                  <span className="text-base font-extrabold text-teal-600 dark:text-teal-400 block mt-0.5">
                    {resilience.bufferCoverageMonths ? `${resilience.bufferCoverageMonths} mos` : 'Baseline'}
                  </span>
                  <span className="text-[9px] text-slate-400 block">Rental coverage</span>
                </div>
              </div>

              {/* Explicit Deterministic Drivers */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                  Resilience Score Drivers:
                </span>
                <div className="space-y-1 text-xs">
                  {resilience.scoreDrivers.map((driver, idx) => (
                    <div
                      key={idx}
                      className={`p-2 rounded-xl flex items-center gap-2 ${
                        driver.type === 'positive'
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-500/20'
                          : driver.type === 'warning'
                          ? 'bg-amber-50/70 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-500/20'
                          : 'bg-slate-50 dark:bg-slate-850 text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-slate-800'
                      }`}
                    >
                      <span className="font-bold">
                        {driver.type === 'positive' ? '✓' : driver.type === 'warning' ? '⚠' : '•'}
                      </span>
                      <span className="font-medium text-[11px]">{driver.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {resilience.bufferCoverageNarrative && (
              <p className="text-[11px] text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800 italic">
                {resilience.bufferCoverageNarrative}
              </p>
            )}
          </div>
        </div>

        {/* =========================================================================
            5. CARD 5: REALISTIC STRESS TESTING
           ========================================================================= */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-amber-500" />
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Realistic Living Cost Stress Testing
                </h3>
                <InfoTooltip
                  title="Stress Testing"
                  content="Simulate realistic financial changes without altering your chosen rental. Test how resilient your budget is to rent escalations, fuel/fare surges, or seasonal air conditioning spikes."
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Toggle scenarios below to evaluate the impact on your monthly commitment without leaving this property.
              </p>
            </div>

            {/* Current vs Stressed Badges */}
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Stressed Monthly Cost</span>
                <span className="text-base sm:text-lg font-black text-amber-600 dark:text-amber-400">
                  {formatCurrency(resilience.activeStressedTotal)}/mo
                </span>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 font-extrabold text-xs border border-amber-500/30">
                +{formatCurrency(resilience.activeStressDelta)}/mo
              </span>
            </div>
          </div>

          {/* Interactive Stress Scenarios Toggle Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {resilience.stressScenarios.map((sc) => (
              <button
                key={sc.scenarioId}
                type="button"
                onClick={() => toggleStressScenario(sc.scenarioId)}
                className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  sc.active
                    ? 'bg-amber-50/60 dark:bg-amber-950/40 border-amber-500/60 text-slate-900 dark:text-white shadow-xs ring-1 ring-amber-500/30'
                    : 'bg-slate-50/80 dark:bg-slate-850/60 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold block">{sc.label}</span>
                    <span
                      className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-black ${
                        sc.active ? 'bg-amber-500 text-slate-950' : 'bg-slate-200 dark:bg-slate-700 text-slate-500'
                      }`}
                    >
                      {sc.active ? '✓' : ''}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">{sc.description}</p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                    +{formatCurrency(sc.deltaMonthly)}/mo
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {formatCurrency(sc.stressedTotalCost)}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* =========================================================================
            6. CARD 6: BEST CASE / BASE CASE / STRESS CASE (SCENARIO COMPARISON)
           ========================================================================= */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-teal-600 dark:text-teal-400" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Best Case vs. Base Case vs. Stressed Case
              </h3>
              <InfoTooltip
                title="Three Scenarios"
                content="Transparent financial outlook comparing disciplined living against standard costs and conservative stress escalation."
              />
            </div>
            <button
              type="button"
              onClick={() => setShowAdvancedAssumptions(!showAdvancedAssumptions)}
              className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{showAdvancedAssumptions ? 'Hide Details' : 'View Assumption Breakdown'}</span>
              {showAdvancedAssumptions ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* BEST CASE */}
            <div className="p-5 rounded-3xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Best Case
                </span>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded-full">
                  Savings Outlook
                </span>
              </div>
              <p className="text-2xl font-black text-slate-900 dark:text-white">
                {formatCurrency(resilience.scenarioComparison.bestCase.total)}/mo
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Saves ~{formatCurrency(resilience.trueMonthlyCost - resilience.scenarioComparison.bestCase.total)}/month vs base
              </p>

              {showAdvancedAssumptions && (
                <ul className="pt-3 border-t border-emerald-500/20 space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300 animate-in fade-in">
                  {resilience.scenarioComparison.bestCase.assumptions.map((asm, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-emerald-500 font-bold">•</span>
                      <span>{asm}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* BASE CASE */}
            <div className="p-5 rounded-3xl bg-teal-50/50 dark:bg-teal-950/30 border-2 border-teal-500/60 space-y-3 relative">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-teal-700 dark:text-teal-300">
                  Base Case (Current)
                </span>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-teal-500 text-slate-950">
                  Active
                </span>
              </div>
              <p className="text-2xl font-black text-slate-900 dark:text-white">
                {formatCurrency(resilience.scenarioComparison.baseCase.total)}/mo
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Standard verified True Cost for #{resilience.listingId}
              </p>

              {showAdvancedAssumptions && (
                <ul className="pt-3 border-t border-teal-500/20 space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300 animate-in fade-in">
                  {resilience.scenarioComparison.baseCase.assumptions.map((asm, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-teal-500 font-bold">•</span>
                      <span>{asm}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* STRESS CASE */}
            <div className="p-5 rounded-3xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  Stress Case
                </span>
                <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/60 px-2 py-0.5 rounded-full">
                  Cost Spike
                </span>
              </div>
              <p className="text-2xl font-black text-slate-900 dark:text-white">
                {formatCurrency(resilience.scenarioComparison.stressCase.total)}/mo
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Adds +{formatCurrency(resilience.scenarioComparison.stressCase.total - resilience.trueMonthlyCost)}/month burden
              </p>

              {showAdvancedAssumptions && (
                <ul className="pt-3 border-t border-amber-500/20 space-y-1.5 text-[11px] text-slate-600 dark:text-slate-300 animate-in fade-in">
                  {resilience.scenarioComparison.stressCase.assumptions.map((asm, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-amber-500 font-bold">•</span>
                      <span>{asm}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* =========================================================================
            7. CARD 7 (BREAK-EVEN) & CARD 8 (WHAT DRIVES YOUR COST)
           ========================================================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* CARD 7: Break-Even / Decision Insight */}
          {resilience.breakEven && resilience.breakEven.hasComparison && (
            <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-1.5">
                  <TrendingDown className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    Break-Even Decision Insight
                  </h3>
                  <InfoTooltip
                    title="Break-Even Analysis"
                    content="Compares actual listings in our database where a higher rent property saves money on transportation, or vice versa."
                  />
                </div>
                <span className="text-[10px] font-bold text-slate-400 uppercase">
                  Real Inventory Comp
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-teal-50/60 dark:bg-teal-950/40 border border-teal-500/30 space-y-2">
                <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                  {resilience.breakEven.narrative}
                </p>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-teal-500/20 text-center">
                  <div>
                    <span className="text-[9px] uppercase text-slate-400 block">Rent Diff</span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {resilience.breakEven.rentDifference >= 0 ? '+' : ''}{formatCurrency(resilience.breakEven.rentDifference)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase text-slate-400 block">Transit Diff</span>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {resilience.breakEven.transportDifference >= 0 ? '+' : ''}{formatCurrency(resilience.breakEven.transportDifference)}
                    </span>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase text-teal-600 dark:text-teal-400 font-bold block">Net Impact</span>
                    <span className="text-xs font-black text-teal-700 dark:text-teal-300">
                      {resilience.breakEven.netMonthlyDifference >= 0 ? '+' : ''}{formatCurrency(resilience.breakEven.netMonthlyDifference)}/mo
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CARD 8: What Drives Your Cost? */}
          <div className={`${resilience.breakEven?.hasComparison ? 'lg:col-span-6' : 'lg:col-span-12'} bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-md p-6 space-y-4`}>
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-indigo-500" />
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                  What Drives Your Living Cost?
                </h3>
                <InfoTooltip
                  title="Expense Drivers"
                  content="Ranks your recurring monthly costs from largest to smallest to highlight where cost optimization has the highest impact."
                />
              </div>
              <span className="text-xs font-bold text-slate-400">
                Ranked by Expense
              </span>
            </div>

            <div className="space-y-2">
              {resilience.topDrivers.slice(0, 4).map((d, i) => (
                <div key={i} className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 dark:bg-slate-850">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-black text-[10px]">
                      #{i + 1}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">{d.label}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(d.amount)}/mo</span>
                    <span className="text-[10px] text-slate-400 ml-1.5">({d.percentage}%)</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-500/20 text-xs text-indigo-950 dark:text-indigo-200">
              <strong>Actionable Takeaway:</strong> {resilience.keyDriverTakeaway}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
