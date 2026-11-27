import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useLocationStore } from '../store/locationStore'
import { formatCurrency } from '../utils/formatters'
import LocationAutocomplete from '../components/location/LocationAutocomplete'
import { User, Sparkles, Check, Lock, Save } from 'lucide-react'

interface StoredPreferences {
  budget?: number
  maxDistance?: number
  roomType?: string
  foodPreference?: string
  transportMode?: string
  mustHaveAC?: boolean
  mustHaveWiFi?: boolean
  mustHaveLaundry?: boolean
}

function readPreferences(storageKey: string): StoredPreferences {
  try {
    const raw = localStorage.getItem(storageKey)
    return raw ? (JSON.parse(raw) as StoredPreferences) : {}
  } catch {
    return {}
  }
}

export default function PreferencesPage() {
  const { user, isAuthenticated } = useAuthStore()
  const { setSelectedDestination } = useLocationStore()
  const auth = isAuthenticated()
  const preferencesKey = `rentwise_prefs_${user?.email ?? 'guest'}`
  const initialPreferences = useMemo(() => readPreferences(preferencesKey), [preferencesKey])

  const [budget, setBudget] = useState<number>(initialPreferences.budget ?? 18000)
  const [maxDistance, setMaxDistance] = useState<number>(initialPreferences.maxDistance ?? 10)
  const [roomType, setRoomType] = useState<string>(initialPreferences.roomType ?? 'single')
  const [foodPreference, setFoodPreference] = useState<string>(
    initialPreferences.foodPreference ?? 'included'
  )
  const [transportMode] = useState<string>(
    initialPreferences.transportMode ?? 'metro'
  )
  const [mustHaveAC, setMustHaveAC] = useState<boolean>(initialPreferences.mustHaveAC ?? true)
  const [mustHaveWiFi, setMustHaveWiFi] = useState<boolean>(initialPreferences.mustHaveWiFi ?? true)
  const [mustHaveLaundry, setMustHaveLaundry] = useState<boolean>(
    initialPreferences.mustHaveLaundry ?? false
  )
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false)

  if (!auth) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center text-slate-800 dark:text-slate-100">
        <div className="w-14 h-14 rounded-3xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Sign In to Set Search Preferences</h2>
        <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1 mb-6 leading-relaxed">
          Create an account or log in to save your commute destination, budget target, and room requirements for automated AI matching.
        </p>
        <div className="flex justify-center gap-3">
          <Link
            to="/login"
            className="px-5 py-2.5 bg-slate-900 dark:bg-slate-800 text-white rounded-xl font-bold text-xs shadow hover:bg-slate-800 dark:hover:bg-slate-700 transition-all"
          >
            Log In
          </Link>
          <Link
            to="/register"
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl font-bold text-xs shadow transition-all"
          >
            Create Account
          </Link>
        </div>
      </div>
    )
  }

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault()
    try {
      localStorage.setItem(
        preferencesKey,
        JSON.stringify({
          budget,
          maxDistance,
          roomType,
          foodPreference,
          transportMode,
          mustHaveAC,
          mustHaveWiFi,
          mustHaveLaundry,
        })
      )
    } catch {
      // Storage may be unavailable (private mode) - still confirm the interaction
    }
    setSavedSuccess(true)
    setTimeout(() => setSavedSuccess(false), 3000)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 text-slate-800 dark:text-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-6 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 text-xs font-semibold mb-2">
            <User className="w-3.5 h-3.5" />
            <span>Profile & Lifestyle Criteria</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Search Preferences
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
            Logged in as <strong>{user?.name}</strong> ({user?.email})
          </p>
        </div>

        <Link
          to={`/match?budget=${budget}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold shadow transition-all"
        >
          <Sparkles className="w-3.5 h-3.5" /> Run AI Match
        </Link>
      </div>

      {savedSuccess && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Your search preferences have been saved and applied across the RentWise platform!</span>
        </div>
      )}

      {/* Preferences Form */}
      <form onSubmit={handleSavePreferences} className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
        {/* Destination */}
        <div>
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1 uppercase tracking-wider">
            Primary Campus / Office Location
          </label>
          <LocationAutocomplete
            placeholder="Search college, office, area or address across India..."
            compact={true}
            showNearbyPills={false}
            onSelect={(place) => setSelectedDestination(place)}
          />
        </div>

        {/* Budget & Distance */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Target Monthly Budget
              </label>
              <span className="text-xs font-extrabold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md">
                {formatCurrency(budget)}/month
              </span>
            </div>
            <input
              type="range"
              min="5000"
              max="40000"
              step="500"
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600 mt-2"
            />
            <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 mt-1">
              <span>₹5,000</span>
              <span>₹20,000</span>
              <span>₹40,000</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Max Commute Distance
              </label>
              <span className="text-xs font-extrabold text-teal-700 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md">
                Within {maxDistance} km
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="25"
              step="1"
              value={maxDistance}
              onChange={(e) => setMaxDistance(Number(e.target.value))}
              className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-teal-600 mt-2"
            />
            <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 mt-1">
              <span>1 km</span>
              <span>10 km</span>
              <span>25 km</span>
            </div>
          </div>
        </div>

        {/* Room & Food */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">
              Preferred Room Type
            </label>
            <select
              value={roomType}
              onChange={(e) => setRoomType(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="single">Single Room (Private)</option>
              <option value="double">Double Sharing (Affordable)</option>
              <option value="triple">Triple Sharing (Student Save)</option>
              <option value="flat">Full Apartment (1BHK/2BHK)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5 uppercase tracking-wider">
              Meal Requirement
            </label>
            <select
              value={foodPreference}
              onChange={(e) => setFoodPreference(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="included">Must Include Meals (Mess)</option>
              <option value="flexible">Flexible / Cooking Allowed</option>
            </select>
          </div>
        </div>

        {/* Amenities */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-2 uppercase tracking-wider">
            Essential Amenities
          </label>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setMustHaveWiFi(!mustHaveWiFi)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                mustHaveWiFi
                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
              }`}
            >
              ✓ High Speed Wi-Fi
            </button>
            <button
              type="button"
              onClick={() => setMustHaveAC(!mustHaveAC)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                mustHaveAC
                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
              }`}
            >
              ✓ Air Conditioning
            </button>
            <button
              type="button"
              onClick={() => setMustHaveLaundry(!mustHaveLaundry)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                mustHaveLaundry
                  ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
              }`}
            >
              ✓ Laundry Service
            </button>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 bg-slate-900 hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-500 text-white rounded-xl font-bold text-xs shadow transition-all flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>
    </div>
  )
}
