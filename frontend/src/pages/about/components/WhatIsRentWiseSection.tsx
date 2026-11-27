import React from 'react'
import { motion } from 'framer-motion'
import {
  Compass,
  Scale,
  Calculator,
  Navigation,
  Brain,
  ShieldCheck,
  Sparkles,
  MapPin,
  Building2,
  CheckCircle,
} from 'lucide-react'
import { CITY_IMAGES } from '../../../utils/imageUtils'
import TiltCard from './TiltCard'

export default function WhatIsRentWiseSection() {
  const pillars = [
    {
      icon: Compass,
      title: 'Discover Suitable Homes',
      desc: '178 hand-verified properties across major Indian tech and university clusters: Bengaluru, Noida, Mumbai, Pune, and Hyderabad.',
      stat: '178 Properties',
      image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=600&q=80',
    },
    {
      icon: Calculator,
      title: 'True Cost Transparency',
      desc: 'Calculate honest monthly living expenditures, factoring in electricity tariffs, daily meal plans, Wi-Fi, and security deposit locks.',
      stat: 'Zero Hidden Fees',
      image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=600&q=80',
    },
    {
      icon: Navigation,
      title: 'Locality & Transit Reality',
      desc: 'Objective evaluation of pedestrian access to metro stations, street safety lighting, and commute times to colleges or tech parks.',
      stat: 'Multi-Modal Data',
      image: 'https://images.unsplash.com/photo-1592635196078-9efc76799955?auto=format&fit=crop&w=600&q=80',
    },
    {
      icon: Scale,
      title: 'Meaningful Comparisons',
      desc: 'Side-by-side multi-attribute matrix balancing monthly budget, safety scores, amenities, and commute trade-offs.',
      stat: 'TOPSIS Method',
      image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80',
    },
    {
      icon: Brain,
      title: 'AI-Powered Guidance',
      desc: 'Rental Copilot conversational intelligence and AI Match recommendation engine tailored to your unique lifestyle priorities.',
      stat: 'Context Aware',
      image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80',
    },
    {
      icon: ShieldCheck,
      title: 'End-to-End Trust',
      desc: 'Direct partner enquiries, verified scheduled visits, formal complaint tracking, and supervisor resolution.',
      stat: 'Verified Portals',
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80',
    },
  ]

  return (
    <section
      id="about-section-3"
      className="relative min-h-[92vh] flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-24 overflow-hidden"
    >
      <div className="max-w-6xl mx-auto w-full">
        {/* Apple-Style Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/10 dark:bg-emerald-500/15 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-semibold tracking-wider uppercase">
            <Sparkles className="w-3 h-3 text-emerald-500" />
            <span>THE ARCHITECTURAL PROMISE</span>
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            What is RentWise?
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
            RentWise is an AI-powered rental decision and true cost of living platform engineered for
            students and working professionals navigating Indian cities.
          </p>
        </div>

        {/* Cinematic Bento Stage with City Hubs */}
        <div className="relative mb-16 p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-teal-950 text-white overflow-hidden shadow-2xl border border-slate-800">
          <div className="absolute inset-0 bg-radial from-emerald-500/15 via-transparent to-transparent pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Narrative Hub */}
            <div className="lg:col-span-6 space-y-5">
              <span className="text-xs font-semibold text-emerald-400 tracking-wider uppercase flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                The Connected Decision Engine
              </span>
              <h3 className="text-2xl sm:text-4xl font-black text-white leading-tight">
                Synthesizing rent, commute, and real living costs into one honest score.
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed font-normal">
                Traditional portals only index listings. RentWise actively connects your daily commute,
                actual grocery and electricity bills, safety standards, and deposit policies into a
                scientifically weighted recommendation.
              </p>
              <div className="flex flex-wrap gap-2.5 pt-2">
                {['Bengaluru', 'Delhi NCR / Noida', 'Pune', 'Mumbai', 'Hyderabad'].map((city) => (
                  <span
                    key={city}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-medium text-slate-200 border border-white/10"
                  >
                    <MapPin className="w-3 h-3 text-emerald-400" />
                    <span>{city}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Right City Skyline Bento Preview */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              <div className="relative h-44 rounded-2xl overflow-hidden border border-white/15 shadow-lg group">
                <img
                  src={CITY_IMAGES.Noida}
                  alt="Noida Tech Corridor"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider block">
                    Noida Expressway & Sec 62
                  </span>
                  <span className="text-xs font-bold">Stanza Tokyo & Boston House</span>
                </div>
              </div>

              <div className="relative h-44 rounded-2xl overflow-hidden border border-white/15 shadow-lg group">
                <img
                  src={CITY_IMAGES.Bengaluru}
                  alt="Bengaluru Tech Corridor"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <span className="text-[10px] font-semibold text-teal-400 uppercase tracking-wider block">
                    Koramangala & HSR
                  </span>
                  <span className="text-xs font-bold">Startup Hub Sanctuaries</span>
                </div>
              </div>

              <div className="col-span-2 p-4.5 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/15 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">178 Hand-Audited Properties</h4>
                    <span className="text-xs text-slate-300">
                      Standardized data, transparent power tariffs & meal plans
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-emerald-400">100% Verified</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 6 Core Functional Pillars Grid with 3D Tilt Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pillars.map((item, idx) => {
            const Icon = item.icon
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="h-full"
              >
                <TiltCard
                  className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:border-emerald-500/40 transition-colors h-full flex flex-col justify-between"
                  tiltMax={6}
                  scaleOnHover={1.02}
                >
                  <div>
                    <div className="relative h-36 rounded-2xl overflow-hidden mb-5 border border-slate-100 dark:border-slate-800">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                      <div className="absolute top-3 left-3 p-2 rounded-xl bg-white/85 dark:bg-slate-900/85 backdrop-blur-md text-emerald-600 dark:text-emerald-400 shadow-sm">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-slate-950/75 backdrop-blur-md text-[10px] font-semibold text-white">
                        {item.stat}
                      </div>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-normal">
                      {item.desc}
                    </p>
                  </div>
                </TiltCard>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
