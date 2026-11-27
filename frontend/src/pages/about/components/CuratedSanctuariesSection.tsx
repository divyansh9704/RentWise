import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  MapPin,
  ShieldCheck,
  Zap,
  Coffee,
  Wifi,
  Compass,
  ArrowRight,
  Building,
  CheckCircle2,
  X,
  Bed,
  Train,
  Check,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import TiltCard from './TiltCard'

interface Sanctuary {
  id: number
  city: string
  name: string
  location: string
  stickerRent: string
  stickerRentNum: number
  trueCost: string
  trueCostNum: number
  tag: string
  image: string
  amenities: string[]
  safetyRating: string
  commuteHighlight: string
  electricityEst: string
  foodEst: string
  wifiEst: string
  depositMonths: string
  fullDescription: string
}

export default function CuratedSanctuariesSection() {
  const navigate = useNavigate()
  const [selectedCity, setSelectedCity] = useState<string>('Noida')
  const [previewProperty, setPreviewProperty] = useState<Sanctuary | null>(null)

  const sanctuaries: Sanctuary[] = [
    {
      id: 1,
      city: 'Noida',
      name: 'Stanza Living Tokyo House',
      location: 'Sector 128, Noida Expressway',
      stickerRent: '₹14,000',
      stickerRentNum: 14000,
      trueCost: '₹15,800',
      trueCostNum: 15800,
      tag: 'Co-Living Sanctuary',
      image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
      amenities: ['450m to Metro Hub', '100% Power Backup', 'Daily Chef Meals', 'High-Speed Wi-Fi'],
      safetyRating: '4.8/5 Safety',
      commuteHighlight: '8 mins to Sector 132 Tech Corridor',
      electricityEst: '₹1,200/mo (AC submeter)',
      foodEst: 'Included in monthly pack',
      wifiEst: '300 Mbps unlimited included',
      depositMonths: '1.5 Months (Instant refund guarantee)',
      fullDescription:
        'A prime managed sanctuary on the Noida Expressway. Features soundproof study pods, biometric gate access, an on-site cafe, and direct shuttle connectivity to Tech Boulevard & Candor TechSpace.',
    },
    {
      id: 2,
      city: 'Noida',
      name: 'Stanza Living Boston House',
      location: 'Sector 62, Near JIIT Campus',
      stickerRent: '₹13,500',
      stickerRentNum: 13500,
      trueCost: '₹15,200',
      trueCostNum: 15200,
      tag: 'Campus & Tech Hub',
      image: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=800&q=80',
      amenities: ['Walk to Electronic City Metro', '24/7 Power Backup', 'Three Meals Included', 'Study Rooms'],
      safetyRating: '4.7/5 Safety',
      commuteHighlight: '5 mins to Stellar IT Park & JIIT',
      electricityEst: '₹1,100/mo (Submeter billing)',
      foodEst: '3 fresh meals included daily',
      wifiEst: 'High-speed dual-band fiber',
      depositMonths: '1 Month security deposit',
      fullDescription:
        'Ideally situated 450 meters from the Noida Electronic City Metro Station (Blue Line). Perfect for software engineers and university scholars seeking zero-hassle living with round-the-clock power backup.',
    },
    {
      id: 3,
      city: 'Bengaluru',
      name: 'Koramangala Living Hub',
      location: '4th Block, Koramangala',
      stickerRent: '₹18,000',
      stickerRentNum: 18000,
      trueCost: '₹20,500',
      trueCostNum: 20500,
      tag: 'Startup Corridor',
      image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80',
      amenities: ['Fiber 300 Mbps', 'Biometric Security', 'Rooftop Lounge', 'Weekly Housekeeping'],
      safetyRating: '4.9/5 Safety',
      commuteHighlight: '10 mins to Embassy Golf Links & Sony Signal',
      electricityEst: '₹1,500/mo',
      foodEst: 'Optional gourmet meal subscription',
      wifiEst: 'Dedicated gigabit fiber connection',
      depositMonths: '2 Months deposit',
      fullDescription:
        'Nestled in the beating heart of Bengaluru’s startup ecosystem. Walk to cafes, co-working spaces, and top tier venture capitals with verified street safety and zero waterlogging history.',
    },
    {
      id: 4,
      city: 'Pune',
      name: 'Hinjewadi Tech Suites',
      location: 'Phase 1, Hinjewadi IT Park',
      stickerRent: '₹11,500',
      stickerRentNum: 11500,
      trueCost: '₹13,400',
      trueCostNum: 13400,
      tag: 'Engineer Enclave',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
      amenities: ['Full AC Suites', 'Shuttle to Tech Park', 'Zero Maintenance Markup', 'Fitness Center'],
      safetyRating: '4.8/5 Safety',
      commuteHighlight: '4 mins to Quadron Business Park',
      electricityEst: '₹1,100/mo',
      foodEst: 'Breakfast and dinner pack included',
      wifiEst: 'Enterprise mesh Wi-Fi',
      depositMonths: '1.5 Months',
      fullDescription:
        'Designed specifically for IT professionals working at Infosys, Wipro, and TCS campuses. Avoid Hinjewadi peak traffic with an exclusive private morning shuttle service and all-inclusive maintenance.',
    },
    {
      id: 5,
      city: 'Mumbai',
      name: 'Powai Skyline Residences',
      location: 'Near Hiranandani & IIT Bombay',
      stickerRent: '₹22,000',
      stickerRentNum: 22000,
      trueCost: '₹25,100',
      trueCostNum: 25100,
      tag: 'Urban Studio Suite',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
      amenities: ['Lake View Balcony', 'Dedicated Study Desk', 'Metro Line 6 Access', '24/7 Security'],
      safetyRating: '4.9/5 Safety',
      commuteHighlight: '7 mins to Supreme Business Park',
      electricityEst: '₹1,800/mo (Inverter AC)',
      foodEst: 'Cook-on-call or self kitchen',
      wifiEst: 'High-speed fiber included',
      depositMonths: '2 Months standard deposit',
      fullDescription:
        'Modern urban living overlooking Powai Lake. Quiet residential tranquility meets immediate proximity to Hiranandani business towers, top-tier dining, and the upcoming Metro Line 6.',
    },
    {
      id: 6,
      city: 'Hyderabad',
      name: 'Gachibowli Cyber Suites',
      location: 'Financial District, Gachibowli',
      stickerRent: '₹15,000',
      stickerRentNum: 15000,
      trueCost: '₹17,200',
      trueCostNum: 17200,
      tag: 'Executive Co-Living',
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
      amenities: ['Zero Deposit Lock-in', '100% Solar Power Backup', 'Gourmet Kitchen', 'Coworking Lounge'],
      safetyRating: '4.8/5 Safety',
      commuteHighlight: '6 mins to Microsoft & Amazon Campuses',
      electricityEst: '₹1,200/mo',
      foodEst: 'All three meals chef-prepared',
      wifiEst: '300 Mbps unlimited',
      depositMonths: '1 Month deposit',
      fullDescription:
        'An executive-grade co-living residence within Hyderabad’s Financial District. Ultra-reliable solar power backup with 100% AC operation during grid outages, zero hidden water charges, and expansive coworking lounges.',
    },
  ]

  const cities = ['All', 'Noida', 'Bengaluru', 'Pune', 'Mumbai', 'Hyderabad']

  const filtered =
    selectedCity === 'All'
      ? sanctuaries
      : sanctuaries.filter((s) => s.city.toLowerCase() === selectedCity.toLowerCase())

  return (
    <section
      id="about-section-6"
      className="relative min-h-[92vh] flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-24 bg-slate-50 dark:bg-slate-950 transition-colors"
    >
      <div className="max-w-6xl mx-auto w-full">
        {/* Apple-Style Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-3 h-3 text-emerald-500" />
            <span>CURATED LIVING SANCTUARIES</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Homes vetted for real life.
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            No random landlord photos. Every property on RentWise is physically audited, floor-plan
            verified, and measured for honest living costs across India's top hubs.
          </p>
        </div>

        {/* City Filter Pills with Smooth Gliding Indicator */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-12">
          {cities.map((city) => {
            const isSelected = selectedCity === city
            return (
              <button
                key={city}
                type="button"
                onClick={() => setSelectedCity(city)}
                className={`relative px-4 sm:px-5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  isSelected
                    ? 'text-white dark:text-slate-950'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="activeSanctuaryCityPill"
                    className="absolute inset-0 rounded-full bg-slate-900 dark:bg-white shadow-md"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{city}</span>
              </button>
            )
          })}
        </div>

        {/* Property Grid with Apple-Grade 3D Tilt Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          <AnimatePresence mode="popLayout">
            {filtered.map((property) => (
              <motion.div
                key={property.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <TiltCard
                  className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl hover:border-emerald-500/50 transition-colors h-full flex flex-col justify-between cursor-pointer group"
                  onClick={() => setPreviewProperty(property)}
                  tiltMax={6}
                  scaleOnHover={1.02}
                >
                  <div>
                    {/* Photo with Overlay Badge */}
                    <div className="relative h-48 sm:h-52 overflow-hidden rounded-t-3xl">
                      <img
                        src={property.image}
                        alt={property.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
                      <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-950/70 backdrop-blur-md text-[11px] font-semibold text-white border border-white/20">
                        {property.tag}
                      </div>
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold shadow-md">
                        {property.safetyRating}
                      </div>
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <span className="text-[11px] font-medium text-emerald-300 flex items-center gap-1 mb-0.5">
                          <MapPin className="w-3 h-3 text-emerald-400" />
                          {property.location}
                        </span>
                        <h3 className="text-base sm:text-lg font-black drop-shadow-md">
                          {property.name}
                        </h3>
                      </div>
                    </div>

                    {/* Body Content */}
                    <div className="p-5 sm:p-6 space-y-4">
                      {/* Commute Highlight */}
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                        <Compass className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span className="font-medium">{property.commuteHighlight}</span>
                      </div>

                      {/* Amenities Badges */}
                      <div className="grid grid-cols-2 gap-2">
                        {property.amenities.map((amenity, i) => (
                          <div
                            key={i}
                            className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-400"
                          >
                            <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                            <span className="truncate">{amenity}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Pricing Footer */}
                  <div className="px-5 sm:px-6 py-4 bg-slate-50/80 dark:bg-slate-850/80 border-t border-slate-100 dark:border-slate-800 rounded-b-3xl flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
                        Sticker Rent
                      </span>
                      <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        {property.stickerRent}
                        <span className="text-xs text-slate-400 font-normal">/mo</span>
                      </span>
                    </div>

                    <div className="text-right flex items-center gap-3">
                      <div>
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold uppercase tracking-wider block">
                          True Living Cost
                        </span>
                        <span className="text-base font-black text-emerald-600 dark:text-emerald-400">
                          {property.trueCost}
                          <span className="text-xs font-normal">/mo</span>
                        </span>
                      </div>
                      <div className="w-7 h-7 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Bottom Callout */}
        <div className="mt-14 text-center">
          <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Covering 178 properties across{' '}
            <strong className="text-slate-800 dark:text-slate-200">
              Noida, Bengaluru, Pune, Mumbai, and Hyderabad
            </strong>
            . Click any sanctuary for verified breakdown.
          </span>
        </div>
      </div>

      {/* Interactive Property Preview Drawer / Modal */}
      <AnimatePresence>
        {previewProperty && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/70 backdrop-blur-md"
            onClick={() => setPreviewProperty(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Header Image */}
              <div className="relative h-56 sm:h-64 shrink-0">
                <img
                  src={previewProperty.image}
                  alt={previewProperty.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent" />
                <button
                  type="button"
                  onClick={() => setPreviewProperty(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-slate-950/60 backdrop-blur-md text-white hover:bg-slate-900 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-4 left-6 right-6 text-white">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-3 py-0.5 rounded-full bg-emerald-500 text-[10px] font-bold">
                      {previewProperty.tag}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-semibold">
                      {previewProperty.safetyRating}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black">{previewProperty.name}</h3>
                  <span className="text-xs text-emerald-300 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" />
                    {previewProperty.location}
                  </span>
                </div>
              </div>

              {/* Scrollable Specs Body */}
              <div className="p-6 sm:p-8 space-y-6 overflow-y-auto">
                {/* Description */}
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                  {previewProperty.fullDescription}
                </p>

                {/* True Cost vs Sticker Rent Comparison Box */}
                <div className="p-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wide">
                      Audited Cost Transparency
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      Verified Data
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                      <span className="text-[10px] text-slate-400 block">Sticker Rent</span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {previewProperty.stickerRent}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                      <span className="text-[10px] text-slate-400 block">Power / AC</span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        {previewProperty.electricityEst}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700">
                      <span className="text-[10px] text-slate-400 block">Meals Included</span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate block">
                        {previewProperty.foodEst}
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-600 text-white shadow-md">
                      <span className="text-[10px] text-emerald-100 block font-semibold">True Living Cost</span>
                      <span className="text-xs font-black">{previewProperty.trueCost}/mo</span>
                    </div>
                  </div>
                </div>

                {/* Verified Amenities Grid */}
                <div className="space-y-2.5">
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Verified Specifications & Amenities
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {previewProperty.amenities.map((item, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/60 dark:border-slate-800 flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300"
                      >
                        <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>{item}</span>
                      </div>
                    ))}
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/60 dark:border-slate-800 flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                      <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Security: {previewProperty.depositMonths}</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200/60 dark:border-slate-800 flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                      <Wifi className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>{previewProperty.wifiEst}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Modal Footer */}
              <div className="p-4 sm:p-6 bg-slate-50 dark:bg-slate-850 border-t border-slate-200 dark:border-slate-800 shrink-0 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase">Calculated Outlay</span>
                  <span className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                    {previewProperty.trueCost}
                    <span className="text-xs text-slate-400 font-normal"> / month</span>
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setPreviewProperty(null)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md flex items-center gap-2 transition-all cursor-pointer"
                  >
                    <span>View in RentWise</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
