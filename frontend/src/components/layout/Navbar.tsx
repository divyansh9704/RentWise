import React, { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '../../store/authStore'
import { useComparisonStore } from '../../store/comparisonStore'
import { useSavedListings } from '../../hooks/useSavedListings'
import ThemeToggle from '../common/ThemeToggle'
import BrandLogo from '../common/BrandLogo'
import {
  Sparkles,
  Scale,
  Heart,
  Compass,
  LogOut,
  Menu,
  X,
  Bot,
  ChevronDown,
  ShieldCheck,
  Building2,
  Calendar,
  MessageSquare,
  Headphones,
  Settings,
} from 'lucide-react'

interface NavbarProps {
  onOpenCopilot?: () => void
}

export default function Navbar({ onOpenCopilot }: NavbarProps) {
  const { user, logout, isAuthenticated, isAdmin, isPartner, isEmployee } = useAuthStore()
  const { selectedListings } = useComparisonStore()
  const { data: savedListings } = useSavedListings()
  const navigate = useNavigate()
  const location = useLocation()
  const auth = isAuthenticated()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false)

  const handleLogout = () => {
    logout()
    setProfileDropdownOpen(false)
    navigate('/')
  }

  // Pure public product navigation — Evaluation Lab is intentionally removed
  const navLinks = [
    { name: 'Explore', path: '/', icon: Compass },
    { name: 'AI Match', path: '/match', icon: Sparkles, isAi: true },
    { name: 'Financial Resilience', path: '/simulator', icon: ShieldCheck },
    { name: 'Compare', path: '/compare', icon: Scale, count: selectedListings.length },
    { name: 'About RentWise', path: '/about', icon: Building2 },
    { name: 'Saved', path: '/saved', icon: Heart, count: savedListings?.length || 0, authRequired: true },
  ]

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true
    if (path !== '/' && location.pathname.startsWith(path)) return true
    return false
  }

  const userHasPrivilegedRole = isAdmin() || isPartner() || isEmployee()

  return (
    <motion.header
      initial={{ y: -25, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="sticky top-0 z-40 px-4 sm:px-6 lg:px-8 pt-3 pb-2 transition-all"
    >
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-2xl border border-slate-200/80 dark:border-slate-800/90 rounded-2xl shadow-subtle-card px-4 sm:px-6 h-16 flex items-center justify-between transition-all specular-border">
          {/* LEFT: Brand Logo */}
          <div className="flex items-center">
            <BrandLogo size="md" showTagline={false} />
          </div>

          {/* CENTER: Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 dark:bg-slate-800/70 p-1 rounded-xl border border-slate-200/60 dark:border-slate-750 backdrop-blur-md">
            {navLinks.map((link) => {
              if (link.authRequired && !auth) return null
              const Icon = link.icon
              const active = isActive(link.path)
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`relative flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
                    active
                      ? 'bg-white dark:bg-slate-700 text-teal-700 dark:text-teal-300 shadow-xs ring-1 ring-teal-500/20'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:white hover:bg-white/60 dark:hover:bg-slate-700/60'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 ${
                      active
                        ? 'text-teal-600 dark:text-teal-400'
                        : 'text-slate-400 dark:text-slate-400'
                    }`}
                  />
                  <span>{link.name}</span>
                  {link.isAi && (
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse shadow-glow-sm" />
                  )}
                  {link.count != null && link.count > 0 && (
                    <span className="w-4 h-4 rounded-full bg-teal-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                      {link.count}
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>

          {/* RIGHT: Actions & User Dropdown */}
          <div className="hidden md:flex items-center gap-3">
            {/* RentWise Copilot Trigger */}
            <button
              onClick={onOpenCopilot}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-teal-500/15 via-emerald-500/10 to-teal-500/15 dark:from-teal-950/60 dark:to-emerald-950/40 border border-teal-400/50 dark:border-teal-600/50 hover:border-teal-400 text-teal-800 dark:text-teal-200 text-xs font-bold transition-all duration-200 hover:scale-105 active:scale-95 shadow-glow-sm group cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 group-hover:rotate-12 transition-transform duration-300" />
              <span>Rental Copilot</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
            </button>

            {/* Theme Toggle */}
            <ThemeToggle />

            {auth ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-1 pr-2.5 bg-slate-100/80 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-750 rounded-xl border border-slate-200/60 dark:border-slate-700 transition-all cursor-pointer"
                  aria-expanded={profileDropdownOpen}
                >
                  <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-teal-600 to-emerald-500 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 max-w-[90px] truncate">
                    {user?.name}
                  </span>
                  <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${profileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200/80 dark:border-slate-800 p-2 z-50 animate-in fade-in slide-in-from-top-2">
                    {/* User Header */}
                    <div className="px-3 py-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl mb-1.5 border border-slate-100 dark:border-slate-750">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                        {user?.name}
                      </p>
                      <p className="text-[11px] text-slate-400 dark:text-slate-400 truncate">{user?.email}</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {(user?.roles || ['ROLE_RENTER']).map((r) => (
                          <span
                            key={r}
                            className="inline-block text-[9px] font-semibold px-1.5 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/80 text-teal-700 dark:text-teal-300 border border-teal-200/50 dark:border-teal-800/50"
                          >
                            {r.replace('ROLE_', '')}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* RENTER WORKSPACE ITEMS */}
                    <div className="space-y-0.5 py-1">
                      <div className="px-2 py-1 text-[10px] font-extrabold tracking-wider uppercase text-slate-400 dark:text-slate-500">
                        Renter Workspace
                      </div>

                      <Link
                        to="/saved"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Heart className="w-3.5 h-3.5 text-rose-500" />
                        <span>Saved Properties</span>
                        {savedListings?.length ? (
                          <span className="ml-auto text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                            {savedListings.length}
                          </span>
                        ) : null}
                      </Link>

                      <Link
                        to="/compare"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Scale className="w-3.5 h-3.5 text-teal-500" />
                        <span>Compare Matrix</span>
                      </Link>

                      <Link
                        to="/enquiries"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-blue-500" />
                        <span>My Enquiries</span>
                      </Link>

                      <Link
                        to="/visits"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Calendar className="w-3.5 h-3.5 text-amber-500" />
                        <span>My Visits</span>
                      </Link>

                      <Link
                        to="/support"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Headphones className="w-3.5 h-3.5 text-emerald-500" />
                        <span>My Support Tickets</span>
                      </Link>

                      <button
                        onClick={() => {
                          setProfileDropdownOpen(false)
                          onOpenCopilot?.()
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                      >
                        <Bot className="w-3.5 h-3.5 text-teal-500" />
                        <span>Rental Copilot AI</span>
                      </button>

                      <Link
                        to="/preferences"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Settings className="w-3.5 h-3.5 text-slate-400" />
                        <span>Account Preferences</span>
                      </Link>
                    </div>

                    {/* ROLE-GATED PORTAL WORKSPACES (Shown ONLY to authorized accounts) */}
                    {userHasPrivilegedRole && (
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-0.5">
                        <div className="px-2 py-1 text-[10px] font-extrabold tracking-wider uppercase text-slate-400 dark:text-slate-500">
                          Authorized Portals
                        </div>

                        {isPartner() && (
                          <Link
                            to="/partner"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <Building2 className="w-3.5 h-3.5 text-blue-500" />
                              <span>Property Partner Portal</span>
                            </div>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 font-bold">
                              Partner
                            </span>
                          </Link>
                        )}

                        {isEmployee() && (
                          <Link
                            to="/employee"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/50 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <ShieldCheck className="w-3.5 h-3.5 text-purple-500" />
                              <span>Employee & Support Desk</span>
                            </div>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200 font-bold">
                              Staff
                            </span>
                          </Link>
                        )}

                        {isAdmin() && (
                          <Link
                            to="/admin"
                            onClick={() => setProfileDropdownOpen(false)}
                            className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                          >
                            <div className="flex items-center gap-2">
                              <ShieldCheck className="w-3.5 h-3.5 text-rose-500" />
                              <span>Admin Control Center</span>
                            </div>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-100 dark:bg-rose-900/60 text-rose-800 dark:text-rose-200 font-bold">
                              Admin
                            </span>
                          </Link>
                        )}
                      </div>
                    )}

                    {/* Log out */}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors border-t border-slate-100 dark:border-slate-800 mt-1 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-teal-600 hover:bg-teal-700 dark:hover:bg-teal-500 text-white text-xs font-bold shadow-xs transition-all"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-2xl border border-slate-200/80 dark:border-slate-800 p-3 space-y-1 animate-in fade-in slide-in-from-top-2 shadow-xl">
            {navLinks.map((link) => {
              if (link.authRequired && !auth) return null
              const Icon = link.icon
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold ${
                    isActive(link.path)
                      ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                    <span>{link.name}</span>
                  </div>
                  {link.count != null && link.count > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-teal-600 text-white text-[10px] font-bold">
                      {link.count}
                    </span>
                  )}
                </Link>
              )
            })}

            {auth && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
                <Link
                  to="/enquiries"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  <MessageSquare className="w-4 h-4 text-blue-500" />
                  <span>My Enquiries</span>
                </Link>
                <Link
                  to="/visits"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  <Calendar className="w-4 h-4 text-amber-500" />
                  <span>My Scheduled Visits</span>
                </Link>
                <Link
                  to="/support"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300"
                >
                  <Headphones className="w-4 h-4 text-emerald-500" />
                  <span>My Support Tickets</span>
                </Link>

                {isPartner() && (
                  <Link
                    to="/partner"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-blue-600 dark:text-blue-400"
                  >
                    <Building2 className="w-4 h-4" />
                    <span>Partner Portal</span>
                  </Link>
                )}
                {isEmployee() && (
                  <Link
                    to="/employee"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-purple-600 dark:text-purple-400"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Employee Desk</span>
                  </Link>
                )}
                {isAdmin() && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin Control Center</span>
                  </Link>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex gap-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false)
                  onOpenCopilot?.()
                }}
                className="flex-1 py-2 rounded-xl bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-300 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>Open Copilot</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </motion.header>
  )
}
