import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Building2, ShieldCheck, ArrowRight, AlertCircle, ArrowLeft } from 'lucide-react'
import { register as apiRegister, login as apiLogin } from '../../api/auth'
import { registerPartnerOrg } from '../../api/partner'
import { useAuthStore } from '../../store/authStore'
import ThemeToggle from '../../components/common/ThemeToggle'

export const PartnerRegisterPage: React.FC = () => {
  const navigate = useNavigate()
  const { user, login: storeLogin, isAuthenticated } = useAuthStore()

  // User credentials (if not already logged in)
  const [userName, setUserName] = useState('')
  const [userEmail, setUserEmail] = useState('')
  const [password, setPassword] = useState('')

  // Organization fields
  const [orgName, setOrgName] = useState('')
  const [businessType, setBusinessType] = useState('INDIVIDUAL')
  const [gstPan, setGstPan] = useState('')
  const [operatingCities, setOperatingCities] = useState('Bengaluru, Indiranagar, Whitefield')
  const [contactPhone, setContactPhone] = useState('')
  const [contactEmail] = useState('')
  const [authorityDeclared, setAuthorityDeclared] = useState(false)

  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!authorityDeclared) {
      setError('Please certify that you hold the lawful authority to lease properties.')
      return
    }

    setLoading(true)

    try {
      // 1. If not authenticated, register the user account first
      if (!isAuthenticated()) {
        try {
          const authData = await apiRegister(userName, userEmail, password)
          storeLogin(authData.token, { email: authData.email, name: authData.name, roles: authData.roles })
        } catch {
          // If already exists, attempt login
          const loginData = await apiLogin(userEmail, password)
          storeLogin(loginData.token, { email: loginData.email, name: loginData.name, roles: loginData.roles })
        }
      }

      // 2. Register Organization
      await registerPartnerOrg({
        name: orgName.trim(),
        businessType: businessType.toUpperCase(),
        gstPan: gstPan.trim().toUpperCase(),
        operatingCities: operatingCities.trim(),
        contactPhone: contactPhone.trim(),
        contactEmail: contactEmail.trim() || user?.email || userEmail,
      })

      navigate('/partner/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.message || 'Partner registration failed. Please verify your details.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-200 relative">
      {/* Top Floating Controls: Back to Home + Theme Toggle */}
      <div className="max-w-2xl mx-auto flex items-center justify-between mb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-cyan-600 dark:hover:text-cyan-400 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 shadow-xs transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to RentWise</span>
        </Link>
        <ThemeToggle />
      </div>

      <div className="max-w-2xl mx-auto space-y-8">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-cyan-500/10 dark:bg-cyan-500/20 border border-cyan-500/30 text-cyan-600 dark:text-cyan-400 mb-3 shadow-lg shadow-cyan-500/10">
            <Building2 className="w-7 h-7" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Register Property Partner Organization
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Join the RentWise verified partner network to list properties and manage rental enquiries.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl dark:shadow-2xl">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-200 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Account Credentials Section (if guest) */}
            {!isAuthenticated() && (
              <div className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
                  <span>1. Partner Account Credentials</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1.5 font-bold">Your Full Name</label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      required
                      placeholder="Vikram Malhotra"
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1.5 font-bold">Business / Login Email</label>
                    <input
                      type="email"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      required
                      placeholder="vikram@malhotraestates.in"
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1.5 font-bold">Account Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••••••"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Organization Information */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <span>{isAuthenticated() ? '1.' : '2.'} Organization & Business Information</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1.5 font-bold">
                    Entity / Landlord Name
                  </label>
                  <input
                    type="text"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    required
                    placeholder="Malhotra Realty & Property Management"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1.5 font-bold">Business Structure</label>
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500 transition-colors"
                  >
                    <option value="INDIVIDUAL">Individual Landlord / Property Owner</option>
                    <option value="AGENCY">Real Estate Brokerage / Agency</option>
                    <option value="BUILDER">Builder / Co-living Operator</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1.5 font-bold">
                    GSTIN or Permanent Account Number (PAN)
                  </label>
                  <input
                    type="text"
                    value={gstPan}
                    onChange={(e) => setGstPan(e.target.value.toUpperCase())}
                    placeholder="29ABCDE1234F1Z5 or ABCDE1234F"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 uppercase font-mono transition-colors"
                  />
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">Encrypted at rest with AES-256 for basic verification.</p>
                </div>

                <div>
                  <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1.5 font-bold">
                    Contact Phone Number
                  </label>
                  <input
                    type="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    required
                    placeholder="+91 98765 43210"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-400 mb-1.5 font-bold">
                  Operating Cities / Micro-Markets
                </label>
                <input
                  type="text"
                  value={operatingCities}
                  onChange={(e) => setOperatingCities(e.target.value)}
                  required
                  placeholder="e.g., Bengaluru (Indiranagar, Whitefield, HSR Layout), Pune (Kharadi)"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>
            </div>

            {/* Legal Declaration */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={authorityDeclared}
                  onChange={(e) => setAuthorityDeclared(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 dark:border-slate-700 text-cyan-600 focus:ring-cyan-500 bg-white dark:bg-slate-900"
                />
                <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                  I certify that I hold lawful authority to lease and manage the residential properties submitted through this partner organization, and agree to adhere to RentWise property listing standards.
                </span>
              </label>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800/80 pt-2 flex items-center gap-1.5 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                <span>Basic business identity verification is required prior to listing publication.</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Submit Partner Application</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 text-center">
            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
              Already have a partner account?{' '}
              <Link to="/partner/login" className="text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 font-bold underline underline-offset-2">
                Sign in to Partner Portal
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
export default PartnerRegisterPage
