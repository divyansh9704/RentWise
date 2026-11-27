import React, { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import CompareFloatingDrawer from '../common/CompareFloatingDrawer'
import RentWiseCopilot from '../ai/RentWiseCopilot'
import AuthGateModal from '../auth/AuthGateModal'
import ToastContainer from '../common/ToastContainer'
import FullScreenFuturePortalExperience from '../modals/FullScreenFuturePortalExperience'
import { useThemeStore } from '../../store/themeStore'
import { Bot } from 'lucide-react'

export default function Layout() {
  const [copilotOpen, setCopilotOpen] = useState(false)
  const { theme, setTheme } = useThemeStore()

  // Re-apply the persisted theme whenever it changes
  useEffect(() => {
    setTheme(theme)
  }, [theme, setTheme])

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 selection:bg-teal-500 selection:text-white font-sans transition-colors duration-200 antialiased">
      {/* Top Navbar */}
      <Navbar onOpenCopilot={() => setCopilotOpen(true)} />

      {/* Main Content View */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Persistent Bottom Comparison Drawer */}
      <CompareFloatingDrawer />

      {/* Global Authentication Gate Modal for Guest Protected Actions */}
      <AuthGateModal />

      {/* Global Toast Feedback Container */}
      <ToastContainer />

      {/* Full-Screen Two-Stage Future Portal Experience */}
      <FullScreenFuturePortalExperience />

      {/* Floating Copilot AI Button */}
      <button
        onClick={() => setCopilotOpen(true)}
        className="fixed bottom-6 left-6 z-40 bg-gradient-to-r from-teal-600 via-teal-500 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 text-white p-3.5 sm:px-5 sm:py-3.5 rounded-full shadow-2xl shadow-teal-600/30 flex items-center gap-2.5 transition-all transform hover:scale-105 active:scale-95 group border border-white/20 cursor-pointer"
        title="Ask RentWise Copilot"
        aria-label="Open RentWise Copilot AI assistant"
      >
        <Bot className="w-5 h-5 group-hover:rotate-12 transition-transform text-white" />
        <span className="hidden sm:inline font-bold text-xs tracking-wide">RentWise Copilot</span>
        <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping hidden sm:inline" />
      </button>

      {/* Slide-over Copilot Modal */}
      {copilotOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-2xl max-h-[90vh]">
            <RentWiseCopilot isModal={true} onClose={() => setCopilotOpen(false)} />
          </div>
        </div>
      )}

      {/* Footer */}
      <Footer onOpenCopilot={() => setCopilotOpen(true)} />
    </div>
  )
}
