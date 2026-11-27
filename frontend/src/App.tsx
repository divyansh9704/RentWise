import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import ListingDetailPage from './pages/ListingDetailPage'
import AIMatchPage from './pages/AIMatchPage'
import SimulatorPage from './pages/SimulatorPage'
import ComparePage from './pages/ComparePage'
import SavedPage from './pages/SavedPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import PreferencesPage from './pages/PreferencesPage'
import { AdminLoginPage } from './pages/admin/AdminLoginPage'
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage'
import { PartnerLoginPage } from './pages/partner/PartnerLoginPage'
import { PartnerRegisterPage } from './pages/partner/PartnerRegisterPage'
import { PartnerDashboardPage } from './pages/partner/PartnerDashboardPage'
import { EmployeeLoginPage } from './pages/employee/EmployeeLoginPage'
import { EmployeeDashboardPage } from './pages/employee/EmployeeDashboardPage'
import MySupportTicketsPage from './pages/renter/MySupportTicketsPage'
import MyEnquiriesPage from './pages/renter/MyEnquiriesPage'
import MyVisitsPage from './pages/renter/MyVisitsPage'
import AboutRentWisePage from './pages/about/AboutRentWisePage'
import { useAuthStore } from './store/authStore'
import { useThemeStore } from './store/themeStore'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
})

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated())
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  const { theme, setTheme } = useThemeStore()

  React.useEffect(() => {
    // Ensure active theme is applied across all portal routes immediately
    setTheme(theme)
  }, [theme, setTheme])

  React.useEffect(() => {
    // Drop all per-user cached data when the session ends
    const unsubscribe = useAuthStore.subscribe((state, previous) => {
      if (previous.token && !state.token) {
        queryClient.clear()
      }
    })
    return unsubscribe
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Independent Admin Portal Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin/*" element={<AdminDashboardPage />} />

          {/* Independent Property Partner Portal Routes */}
          <Route path="/partner/login" element={<PartnerLoginPage />} />
          <Route path="/partner/register" element={<PartnerRegisterPage />} />
          <Route path="/partner" element={<PartnerDashboardPage />} />
          <Route path="/partner/*" element={<PartnerDashboardPage />} />

          {/* Independent Employee & Operations Portal Routes */}
          <Route path="/employee/login" element={<EmployeeLoginPage />} />
          <Route path="/employee" element={<EmployeeDashboardPage />} />
          <Route path="/employee/*" element={<EmployeeDashboardPage />} />

          {/* Public redirect for legacy evaluation lab */}
          <Route path="/evaluation-lab" element={<Navigate to="/" replace />} />

          {/* Dedicated Immersive About RentWise Experience */}
          <Route path="/about" element={<AboutRentWisePage />} />

          {/* Renter Portal (Preserved Layout) */}
          <Route element={<Layout />}>
            <Route index element={<HomePage />} />
            <Route path="/listings/:id" element={<ListingDetailPage />} />
            <Route path="/match" element={<AIMatchPage />} />
            <Route path="/simulator" element={<SimulatorPage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/saved"
              element={
                <ProtectedRoute>
                  <SavedPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/preferences"
              element={
                <ProtectedRoute>
                  <PreferencesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/support"
              element={
                <ProtectedRoute>
                  <MySupportTicketsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/enquiries"
              element={
                <ProtectedRoute>
                  <MyEnquiriesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/visits"
              element={
                <ProtectedRoute>
                  <MyVisitsPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
