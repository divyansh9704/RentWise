import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import BrandLogo from './BrandLogo'
import ThemeToggle from './ThemeToggle'
import { ArrowLeft, LogOut, ShieldCheck, Building2, Users, Headphones } from 'lucide-react'

export interface PortalHeaderProps {
  portalName: string
  portalType: 'admin' | 'partner' | 'employee' | 'renter'
  badgeLabel?: string
  children?: React.ReactNode
}

export const PortalHeader: React.FC<PortalHeaderProps> = ({
  portalName,
  portalType,
  badgeLabel,
  children,
}) => {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  // Accent styles according to specifications
  const getBadgeStyle = () => {
    switch (portalType) {
      case 'admin':
        return {
          border: 'border-rose-500/30 dark:border-rose-500/40',
          bg: 'bg-rose-50 dark:bg-rose-950/60',
          text: 'text-rose-700 dark:text-rose-300',
          icon: <ShieldCheck className="w-3.5 h-3.5 text-rose-500" />,
        }
      case 'employee':
        return {
          border: 'border-purple-500/30 dark:border-purple-500/40',
          bg: 'bg-purple-50 dark:bg-purple-950/60',
          text: 'text-purple-700 dark:text-purple-300',
          icon: <Users className="w-3.5 h-3.5 text-purple-500" />,
        }
      case 'partner':
        return {
          border: 'border-blue-500/30 dark:border-blue-500/40',
          bg: 'bg-blue-50 dark:bg-blue-950/60',
          text: 'text-blue-700 dark:text-blue-300',
          icon: <Building2 className="w-3.5 h-3.5 text-blue-500" />,
        }
      case 'renter':
      default:
        return {
          border: 'border-teal-500/30 dark:border-teal-500/40',
          bg: 'bg-teal-50 dark:bg-teal-950/60',
          text: 'text-teal-700 dark:text-teal-300',
          icon: <Headphones className="w-3.5 h-3.5 text-teal-500" />,
        }
    }
  }

  const badge = getBadgeStyle()

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          {/* LEFT: Brand + Portal Identity */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <Link to="/" className="shrink-0 group flex items-center">
              <BrandLogo size="sm" showTagline={false} />
            </Link>

            <span className="text-slate-300 dark:text-slate-700 font-light select-none">/</span>

            <div className="flex items-center gap-2 min-w-0">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border ${badge.border} ${badge.bg} text-xs font-bold ${badge.text} shrink-0 shadow-xs`}
              >
                {badge.icon}
                <span>{portalName}</span>
              </div>
              {badgeLabel && (
                <span className="hidden sm:inline-block text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                  {badgeLabel}
                </span>
              )}
            </div>
          </div>

          {/* CENTER: Custom Slot (e.g. Navigation Tabs) */}
          {children && (
            <div className="hidden md:flex items-center gap-1 min-w-0">
              {children}
            </div>
          )}

          {/* RIGHT: Actions & User Info */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* "Back to RentWise" Button */}
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all border border-slate-200/80 dark:border-slate-700 shadow-xs"
              title="Return to public RentWise explorer without signing out"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Back to RentWise</span>
              <span className="sm:hidden">Exit</span>
            </Link>

            <ThemeToggle />

            {/* Authenticated User Badge */}
            {user && (
              <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-750">
                <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-slate-700 to-slate-900 text-white font-bold text-[10px] flex items-center justify-center">
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="text-left text-[11px] leading-tight">
                  <p className="font-bold text-slate-800 dark:text-slate-200 truncate max-w-[120px]">{user.name}</p>
                  <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{user.email}</p>
                </div>
              </div>
            )}

            {/* Sign Out */}
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors border border-transparent hover:border-rose-200 dark:hover:border-rose-900 cursor-pointer"
              title="Sign out of RentWise"
            >
              <LogOut className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

export default PortalHeader
