import React from 'react'
import { Link } from 'react-router-dom'
import { ShieldCheck, Bot, Heart, Compass, Scale, Headphones, Calendar, MessageSquare } from 'lucide-react'
import BrandLogo from '../common/BrandLogo'
import FuturePlatformSection from './FuturePlatformSection'

interface FooterProps {
  onOpenCopilot?: () => void
}

export default function Footer({ onOpenCopilot }: FooterProps) {
  return (
    <footer className="bg-slate-900 dark:bg-slate-950 text-slate-400 border-t border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        {/* Dedicated Ecosystem Experiences Section */}
        <FuturePlatformSection />

        {/* SaaS Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand & Platform Summary (Span 2 on lg) */}
          <div className="lg:col-span-2 space-y-4 pr-0 lg:pr-6">
            <BrandLogo size="md" />
            <p className="text-xs text-slate-400 leading-relaxed">
              RentWise is an AI-powered rental decision platform engineered for Indian urban living. We eliminate hidden costs, calculate honest multi-modal transit distances, and provide deterministic recommendations backed by 178 verified properties.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <div className="inline-flex items-center gap-2 text-xs text-teal-400 font-semibold">
                <ShieldCheck className="w-4 h-4 text-teal-400" />
                <span>178 Curated Indian Properties</span>
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                Bengaluru • Mumbai • Pune • Delhi NCR • Hyderabad
              </div>
              <div className="inline-flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>All Platform Portals & Services Operational</span>
              </div>
            </div>
          </div>

          {/* 1. DISCOVERY & SEARCH */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <span>Renter Tools</span>
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/" className="hover:text-teal-400 transition-colors flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-slate-500" />
                  <span>Explore Listings</span>
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-teal-400 transition-colors flex items-center gap-1.5 font-semibold text-emerald-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>About RentWise (Story & Architecture)</span>
                </Link>
              </li>
              <li>
                <Link to="/match" className="hover:text-teal-400 transition-colors flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                  <span>AI Match Recommendation</span>
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-teal-400 transition-colors flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-slate-500" />
                  <span>Compare Matrix</span>
                </Link>
              </li>
              <li>
                <Link to="/saved" className="hover:text-teal-400 transition-colors flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-400" />
                  <span>Saved Shortlist</span>
                </Link>
              </li>
              <li>
                <Link to="/simulator" className="hover:text-teal-400 transition-colors flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
                  <span>Financial Resilience Simulator</span>
                </Link>
              </li>
              {onOpenCopilot && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenCopilot}
                    className="hover:text-teal-400 transition-colors flex items-center gap-1.5 text-left cursor-pointer"
                  >
                    <Bot className="w-3.5 h-3.5 text-teal-400" />
                    <span>Rental Copilot AI</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* 2. TENANT SERVICES */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <span>My Activity</span>
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/enquiries" className="hover:text-teal-400 transition-colors flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
                  <span>My Enquiries</span>
                </Link>
              </li>
              <li>
                <Link to="/visits" className="hover:text-teal-400 transition-colors flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-400" />
                  <span>Scheduled Visits</span>
                </Link>
              </li>
              <li>
                <Link to="/support" className="hover:text-teal-400 transition-colors flex items-center gap-1.5">
                  <Headphones className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Customer Support Desk</span>
                </Link>
              </li>
              <li>
                <Link to="/preferences" className="hover:text-teal-400 transition-colors">
                  Account Preferences
                </Link>
              </li>
            </ul>
          </div>

          {/* 3. AUTHORIZED PORTALS */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">
              Authorized Portals
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link to="/partner/login" className="hover:text-blue-400 transition-colors">
                  Property Partner Portal
                </Link>
              </li>
              <li>
                <Link to="/employee/login" className="hover:text-purple-400 transition-colors">
                  Employee Operations Desk
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-rose-400 transition-colors">
                  Admin Control Center
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} RentWise Technologies India. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Deterministic Ranking</span>
            <span>•</span>
            <span>Multi-Criteria TOPSIS</span>
            <span>•</span>
            <span>Zero Synthetic Clutter</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
