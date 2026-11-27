import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Building2,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  MapPin,
  Phone,
  Mail,
  PlusCircle,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Calendar,
  MessageSquare,
  Edit,
  Trash2,
  Send,
  Eye,
  AlertCircle,
  X,
  Home,
  Layers,
  Inbox,
  User,
} from 'lucide-react'
import { getPartnerOrgStatus } from '../../api/partner'
import {
  getPartnerListings,
  createPartnerListing,
  updatePartnerListing,
  submitPartnerListing,
  withdrawPartnerListing,
  deletePartnerListing,
} from '../../api/partnerListings'
import {
  getPartnerEnquiries,
  updateEnquiryStatus,
  getPartnerVisits,
  updateVisitStatus,
  getOrCreateConversation,
} from '../../api/communications'
import { useAuthStore } from '../../store/authStore'
import { LiveChatDrawer } from '../../components/chat/LiveChatDrawer'
import type { ConversationDto, Enquiry, Listing, PartnerListingCreateRequest, PartnerOrgResponse, VisitRequest } from '../../types'
import PortalHeader from '../../components/common/PortalHeader'

export const PartnerDashboardPage: React.FC = () => {
  const navigate = useNavigate()
  const { logout, isAuthenticated } = useAuthStore()

  const [activeTab, setActiveTab] = useState<'listings' | 'enquiries' | 'visits'>('listings')

  const [org, setOrg] = useState<PartnerOrgResponse | null>(null)
  const [listings, setListings] = useState<Listing[]>([])
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [visits, setVisits] = useState<VisitRequest[]>([])

  const [loading, setLoading] = useState(true)
  const [tabLoading, setTabLoading] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Chat Drawer state
  const [chatOpen, setChatOpen] = useState(false)
  const [selectedConversation, setSelectedConversation] = useState<ConversationDto | null>(null)

  // Listing Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editingListingId, setEditingListingId] = useState<number | null>(null)
  const [submittingForm, setSubmittingForm] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Form Fields
  const [formData, setFormData] = useState<PartnerListingCreateRequest>({
    title: '',
    description: '',
    address: '',
    neighbourhood: '',
    price: 15000,
    depositAmount: 30000,
    bedrooms: 1,
    bathrooms: 1,
    sqft: 650,
    type: 'RENTAL',
    imageUrl: '',
    roomType: 'ENTIRE_APARTMENT',
    foodIncluded: false,
    internetIncluded: true,
    amenities: 'Power Backup, Lift, Security, Parking, Wi-Fi',
  })

  // Action states
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null)

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/partner/login')
      return
    }
    fetchOrgStatus()
    // Initial auth check and org fetch only; functions are recreated per render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (org && org.verificationStatus === 'APPROVED') {
      if (activeTab === 'listings') fetchListings()
      else if (activeTab === 'enquiries') fetchEnquiries()
      else if (activeTab === 'visits') fetchVisits()
    }
  }, [activeTab, org])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 4000)
  }

  const fetchOrgStatus = async () => {
    setLoading(true)
    try {
      const data = await getPartnerOrgStatus()
      if (!data) {
        navigate('/partner/register')
        return
      }
      setOrg(data)
    } catch (err) {
      console.error('Failed to load partner organization status:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchListings = async () => {
    setTabLoading(true)
    try {
      const res = await getPartnerListings(0, 50)
      setListings(res.content || [])
    } catch (err) {
      console.error('Failed to load partner listings:', err)
    } finally {
      setTabLoading(false)
    }
  }

  const fetchEnquiries = async () => {
    setTabLoading(true)
    try {
      const res = await getPartnerEnquiries(0, 50)
      setEnquiries(res.content || [])
    } catch (err) {
      console.error('Failed to load partner enquiries:', err)
    } finally {
      setTabLoading(false)
    }
  }

  const fetchVisits = async () => {
    setTabLoading(true)
    try {
      const res = await getPartnerVisits(0, 50)
      setVisits(res.content || [])
    } catch (err) {
      console.error('Failed to load partner visits:', err)
    } finally {
      setTabLoading(false)
    }
  }

  const openCreateModal = () => {
    setEditingListingId(null)
    setFormData({
      title: '',
      description: '',
      address: '',
      neighbourhood: org?.operatingCities ? org.operatingCities.split(',')[0].trim() : 'Koramangala, Bengaluru',
      price: 20000,
      depositAmount: 40000,
      bedrooms: 1,
      bathrooms: 1,
      sqft: 650,
      type: 'RENTAL',
      imageUrl: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80',
      roomType: 'ENTIRE_APARTMENT',
      foodIncluded: false,
      internetIncluded: true,
      amenities: 'Power Backup, Lift, Security, Parking, Wi-Fi',
    })
    setFormError(null)
    setModalOpen(true)
  }

  const openEditModal = (listing: Listing) => {
    setEditingListingId(listing.id)
    setFormData({
      title: listing.title,
      description: listing.description || '',
      address: listing.address,
      neighbourhood: listing.neighbourhood,
      price: listing.price,
      depositAmount: listing.depositAmount || listing.price * 2,
      bedrooms: listing.bedrooms,
      bathrooms: listing.bathrooms || 1,
      sqft: listing.sqft || 600,
      type: listing.type || 'RENTAL',
      imageUrl: listing.imageUrl || '',
      roomType: listing.roomType || 'ENTIRE_APARTMENT',
      foodIncluded: listing.foodIncluded || false,
      internetIncluded: listing.internetIncluded !== undefined ? listing.internetIncluded : true,
      amenities: Array.isArray(listing.amenities) ? listing.amenities.join(', ') : (listing.amenities || ''),
    })
    setFormError(null)
    setModalOpen(true)
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.address || !formData.neighbourhood || !formData.price || !formData.bedrooms) {
      setFormError('Please fill in all mandatory listing fields.')
      return
    }

    setSubmittingForm(true)
    setFormError(null)
    try {
      if (editingListingId) {
        await updatePartnerListing(editingListingId, formData)
        showToast('Listing updated successfully.')
      } else {
        await createPartnerListing(formData)
        showToast('Draft listing created successfully. You can now review and submit it for verification.')
      }
      setModalOpen(false)
      fetchListings()
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Operation failed'
      setFormError(msg)
    } finally {
      setSubmittingForm(false)
    }
  }

  const handleSubmitForReview = async (id: number) => {
    setActionLoadingId(id)
    try {
      await submitPartnerListing(id)
      showToast('Listing submitted to moderation queue for verification.')
      fetchListings()
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to submit listing for review.')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleWithdraw = async (id: number) => {
    setActionLoadingId(id)
    try {
      await withdrawPartnerListing(id)
      showToast('Listing withdrawn back to DRAFT state.')
      fetchListings()
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to withdraw listing.')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return
    setActionLoadingId(id)
    try {
      await deletePartnerListing(id)
      showToast('Listing deleted.')
      fetchListings()
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete listing.')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleUpdateVisitStatus = async (id: number, status: string) => {
    setActionLoadingId(id)
    try {
      await updateVisitStatus(id, status)
      showToast(`Visit status updated to ${status}.`)
      fetchVisits()
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to update visit status.')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleUpdateEnquiryStatus = async (id: number, status: string) => {
    setActionLoadingId(id)
    try {
      await updateEnquiryStatus(id, status)
      showToast(`Inquiry marked as ${status}.`)
      fetchEnquiries()
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to update inquiry status.')
    } finally {
      setActionLoadingId(null)
    }
  }

  const handleOpenChat = async (listingId: number) => {
    try {
      const conv = await getOrCreateConversation(listingId)
      setSelectedConversation(conv)
      setChatOpen(true)
    } catch {
      showToast('Failed to open chat conversation.')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 flex items-center justify-center transition-colors">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-400">Loading partner workspace...</p>
        </div>
      </div>
    )
  }

  if (!org) {
    return null
  }

  const isPending = org.verificationStatus === 'PENDING_APPROVAL'
  const isApproved = org.verificationStatus === 'APPROVED'
  const isRejected = org.verificationStatus === 'REJECTED'

  const activeCount = listings.filter((l) => l.publicationStatus === 'ACTIVE').length

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-white dark:bg-slate-900 border border-cyan-500/40 text-cyan-700 dark:text-cyan-200 px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-medium animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Standardized Portal Header */}
      <PortalHeader portalType="partner" portalName="Property Partner Portal" />

      {/* Organization Status Sub-Bar */}
      <div className="bg-white dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800/80 px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-teal-500/10 border border-teal-500/30 text-teal-400 flex items-center justify-center">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 dark:text-white text-sm">{org.name}</span>
              <span
                className={`text-[10px] font-semibold border px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  isApproved
                    ? 'bg-emerald-950 border-emerald-800 text-emerald-300'
                    : isRejected
                    ? 'bg-rose-950 border-rose-800 text-rose-300'
                    : 'bg-amber-950 border-amber-800 text-amber-300'
                }`}
              >
                {org.verificationStatus}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">{org.businessType} • Operating in: {org.operatingCities} • Role: {org.memberRole}</p>
          </div>
        </div>

        <button
          onClick={() => {
            fetchOrgStatus()
            if (isApproved) {
              if (activeTab === 'listings') fetchListings()
              else if (activeTab === 'enquiries') fetchEnquiries()
              else if (activeTab === 'visits') fetchVisits()
            }
          }}
          className="p-2 rounded-lg border border-slate-800 bg-slate-800/60 hover:bg-slate-700/60 text-slate-400 hover:text-white transition-colors cursor-pointer"
          title="Refresh Status"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Main Workspace Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-8 space-y-6">
        {/* Verification Status Alerts */}
        {isPending && (
          <div className="p-6 rounded-2xl bg-amber-950/40 border border-amber-800/60 shadow-xl space-y-3 animate-fade-in">
            <div className="flex items-start gap-3">
              <Clock className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-amber-200">Partner Organization Under Review</h2>
                <p className="text-xs text-amber-300/80 mt-1 leading-relaxed">
                  Your partner organization registration has been submitted and is currently in the Administrative Approval Queue. Listing creation unlocks immediately upon administrator approval.
                </p>
              </div>
            </div>
            <div className="text-[11px] text-amber-400/70 border-t border-amber-800/40 pt-2.5 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Administrative verification typically completes within 24 hours.</span>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="p-6 rounded-2xl bg-rose-950/40 border border-rose-800/60 shadow-xl space-y-3 animate-fade-in">
            <div className="flex items-start gap-3">
              <XCircle className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-base font-bold text-rose-200">Partner Application Feedback</h2>
                <p className="text-xs text-rose-300/80 mt-1 leading-relaxed">
                  Your partner application was reviewed and could not be approved at this time:
                </p>
                {org.adminNotes && (
                  <div className="mt-2 p-3 bg-rose-950/80 border border-rose-800 rounded-xl text-xs text-rose-200 font-medium">
                    {org.adminNotes}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Organization KPI & Action Banner */}
        {isApproved && (
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-xs uppercase font-semibold tracking-wider">Total Listings</span>
                <Layers className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white">{listings.length}</div>
              <div className="text-xs text-slate-500 mt-1">Properties in portfolio</div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-xs uppercase font-semibold tracking-wider">Active Public</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-emerald-400">{activeCount}</div>
              <div className="text-xs text-slate-500 mt-1">Live in renter search</div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-xs uppercase font-semibold tracking-wider">Tenant Enquiries</span>
                <MessageSquare className="w-4 h-4 text-teal-400" />
              </div>
              <div className="text-2xl font-bold text-teal-300">{enquiries.length}</div>
              <div className="text-xs text-slate-500 mt-1">Direct inquiries</div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm dark:shadow-lg">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-xs uppercase font-semibold tracking-wider">Scheduled Visits</span>
                <Calendar className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-bold text-indigo-300">{visits.length}</div>
              <div className="text-xs text-slate-500 mt-1">Property appointments</div>
            </div>
          </div>
        )}

        {/* Workspace Tab Switcher */}
        {isApproved && (
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <button
              onClick={() => setActiveTab('listings')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'listings'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-md shadow-cyan-950/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Managed Listings</span>
            </button>

            <button
              onClick={() => setActiveTab('enquiries')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'enquiries'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-md shadow-cyan-950/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span>Tenant Enquiries ({enquiries.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('visits')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'visits'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shadow-md shadow-cyan-950/30'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Scheduled Visits ({visits.length})</span>
            </button>
          </div>
        )}

        {/* TAB 1: LISTINGS MANAGEMENT */}
        {isApproved && activeTab === 'listings' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm dark:shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 flex-wrap gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-cyan-400" />
                  <span>Managed Property Listings</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Create, update and submit properties to the verified RentWise residential index.
                </p>
              </div>

              <button
                onClick={openCreateModal}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md shadow-cyan-950/50 transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create New Listing</span>
              </button>
            </div>

            {tabLoading ? (
              <div className="py-12 text-center text-xs text-slate-500">
                <div className="w-6 h-6 border-2 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin mx-auto mb-2" />
                Loading listings...
              </div>
            ) : listings.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-3">
                <Home className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">No properties registered yet</p>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Click the "Create New Listing" button above to publish your first property to verified tenants.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-3">Property</th>
                      <th className="py-3 px-3">Location</th>
                      <th className="py-3 px-3">Monthly Rent</th>
                      <th className="py-3 px-3">Deposit</th>
                      <th className="py-3 px-3">Config</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {listings.map((l) => (
                      <tr key={l.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-3">
                            {l.imageUrl ? (
                              <img
                                src={l.imageUrl}
                                alt={l.title}
                                className="w-12 h-10 object-cover rounded-lg border border-slate-700 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-10 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-500 shrink-0">
                                <Home className="w-5 h-5" />
                              </div>
                            )}
                            <div>
                              <div className="font-semibold text-slate-200 max-w-[200px] truncate" title={l.title}>
                                {l.title}
                              </div>
                              <div className="text-[11px] text-slate-500">{l.roomType || 'Entire Apt'}</div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-3">
                          <div className="text-slate-300 font-medium">{l.neighbourhood}</div>
                          <div className="text-[11px] text-slate-500 max-w-[160px] truncate" title={l.address}>
                            {l.address}
                          </div>
                        </td>

                        <td className="py-3 px-3 font-semibold text-slate-200">
                          ₹{Number(l.price).toLocaleString('en-IN')}/mo
                        </td>

                        <td className="py-3 px-3 text-slate-400">
                          ₹{Number(l.depositAmount || l.price * 2).toLocaleString('en-IN')}
                        </td>

                        <td className="py-3 px-3 text-slate-300">
                          {l.bedrooms} BHK • {l.sqft || 600} sqft
                        </td>

                        <td className="py-3 px-3">
                          <div className="space-y-1">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wider uppercase border ${
                                l.publicationStatus === 'ACTIVE'
                                  ? 'bg-emerald-950/80 border-emerald-700 text-emerald-300'
                                  : l.publicationStatus === 'IN_REVIEW'
                                  ? 'bg-amber-950/80 border-amber-700 text-amber-300'
                                  : l.publicationStatus === 'REJECTED'
                                  ? 'bg-rose-950/80 border-rose-700 text-rose-300'
                                  : 'bg-slate-800 border-slate-700 text-slate-300'
                              }`}
                            >
                              {l.publicationStatus || 'DRAFT'}
                            </span>
                            {l.publicationStatus === 'REJECTED' && l.rejectionReason && (
                              <div className="text-[10px] text-rose-400 max-w-[150px] truncate" title={l.rejectionReason}>
                                {l.rejectionReason}
                              </div>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Draft or Rejected: Edit, Submit, Delete */}
                            {(l.publicationStatus === 'DRAFT' || l.publicationStatus === 'REJECTED' || !l.publicationStatus) && (
                              <>
                                <button
                                  onClick={() => handleSubmitForReview(l.id)}
                                  disabled={actionLoadingId === l.id}
                                  className="px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                                  title="Submit for verification"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>Submit</span>
                                </button>
                                <button
                                  onClick={() => openEditModal(l)}
                                  className="p-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
                                  title="Edit Listing"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDelete(l.id)}
                                  disabled={actionLoadingId === l.id}
                                  className="p-1.5 rounded-lg border border-slate-800 bg-slate-800 hover:bg-rose-900/40 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                                  title="Delete Listing"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}

                            {/* In Review: Withdraw */}
                            {l.publicationStatus === 'IN_REVIEW' && (
                              <button
                                onClick={() => handleWithdraw(l.id)}
                                disabled={actionLoadingId === l.id}
                                className="px-2.5 py-1 rounded-lg border border-amber-800/80 bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 text-[11px] font-medium transition-colors cursor-pointer"
                                title="Withdraw submission to edit"
                              >
                                Withdraw
                              </button>
                            )}

                            {/* Active: View on Portal & Direct Chat */}
                            {l.publicationStatus === 'ACTIVE' && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => handleOpenChat(l.id)}
                                  className="px-2.5 py-1 rounded-lg border border-cyan-800/80 bg-cyan-950/60 hover:bg-cyan-900/60 text-cyan-300 text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer"
                                  title="Chat regarding this property"
                                >
                                  <MessageSquare className="w-3 h-3" />
                                  <span>Chat</span>
                                </button>
                                <Link
                                  to={`/listings/${l.id}`}
                                  target="_blank"
                                  className="px-2.5 py-1 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium flex items-center gap-1 transition-colors"
                                >
                                  <Eye className="w-3 h-3" />
                                  <span>View</span>
                                </Link>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: TENANT ENQUIRIES */}
        {isApproved && activeTab === 'enquiries' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm dark:shadow-xl space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <Inbox className="w-5 h-5 text-teal-400" />
                <span>Tenant Enquiries & Leads</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Incoming tenant questions submitted from public property listings.
              </p>
            </div>

            {tabLoading ? (
              <div className="py-12 text-center text-xs text-slate-500">
                <div className="w-6 h-6 border-2 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin mx-auto mb-2" />
                Loading enquiries...
              </div>
            ) : enquiries.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <Inbox className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">No tenant enquiries yet</p>
                <p className="text-xs text-slate-500">
                  When renters submit questions about your properties, they will appear here in real time.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {enquiries.map((enq) => (
                  <div key={enq.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-cyan-400" />
                        <span className="font-bold text-slate-900 dark:text-white text-xs">{enq.renterName}</span>
                        <span className="text-[11px] text-slate-500">• {enq.renterEmail}</span>
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                            enq.status === 'RESPONDED'
                              ? 'bg-emerald-100 dark:bg-emerald-950 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                              : 'bg-amber-100 dark:bg-amber-950 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {enq.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenChat(enq.listingId)}
                          className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Chat with Tenant</span>
                        </button>
                        {enq.status === 'PENDING' && (
                          <button
                            onClick={() => handleUpdateEnquiryStatus(enq.id, 'RESPONDED')}
                            className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium cursor-pointer"
                          >
                            Mark Responded
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="text-xs text-slate-700 dark:text-slate-300">
                      <strong>Property: </strong> {enq.listingTitle}
                      {enq.moveInDate && <span className="ml-3 text-slate-500 dark:text-slate-400">Target Move-In: {enq.moveInDate}</span>}
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800/60">
                      "{enq.message}"
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SCHEDULED VISITS */}
        {isApproved && activeTab === 'visits' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm dark:shadow-xl space-y-5">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-400" />
                <span>Scheduled Tenant Property Visits</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Physical property viewings requested by verified renters.
              </p>
            </div>

            {tabLoading ? (
              <div className="py-12 text-center text-xs text-slate-500">
                <div className="w-6 h-6 border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin mx-auto mb-2" />
                Loading visits...
              </div>
            ) : visits.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <Calendar className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">No scheduled visits yet</p>
                <p className="text-xs text-slate-500">
                  When tenants request a visit from your listings, their appointments will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {visits.map((v) => (
                  <div key={v.id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                        <span className="font-bold text-slate-900 dark:text-white text-xs">{v.preferredDate}</span>
                        <span className="text-[11px] text-slate-500 dark:text-slate-400">({v.preferredTimeSlot})</span>
                        <span
                          className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                            v.status === 'CONFIRMED'
                              ? 'bg-emerald-100 dark:bg-emerald-950 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                              : v.status === 'CANCELLED'
                              ? 'bg-rose-100 dark:bg-rose-950 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-300'
                              : 'bg-amber-100 dark:bg-amber-950 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                          }`}
                        >
                          {v.status}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenChat(v.listingId)}
                          className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-medium flex items-center gap-1 cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>Chat</span>
                        </button>
                        {v.status === 'REQUESTED' && (
                          <>
                            <button
                              onClick={() => handleUpdateVisitStatus(v.id, 'CONFIRMED')}
                              className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium cursor-pointer"
                            >
                              Confirm Visit
                            </button>
                            <button
                              onClick={() => handleUpdateVisitStatus(v.id, 'CANCELLED')}
                              className="px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-800 hover:bg-rose-50 dark:hover:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-medium cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="text-xs text-slate-700 dark:text-slate-300">
                      <strong>Tenant: </strong> {v.renterName} ({v.renterEmail}) • <strong>Property: </strong> {v.listingTitle}
                    </div>

                    {v.notes && (
                      <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800/60">
                        "{v.notes}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Organization Profile Details */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm dark:shadow-xl space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">Organization Profile</h3>
              <p className="text-xs text-slate-400 mt-0.5">Registered entity parameters</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-800 border border-slate-700 text-slate-300">
              {org.businessType}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-xs text-slate-300">
            <div className="space-y-1">
              <span className="text-slate-500 text-[11px] block uppercase font-semibold">Entity Name</span>
              <div className="font-semibold text-slate-900 dark:text-white text-sm">{org.name}</div>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 text-[11px] block uppercase font-semibold">Operating Cities</span>
              <div className="flex items-center gap-1.5 text-slate-200">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span>{org.operatingCities}</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 text-[11px] block uppercase font-semibold">GSTIN / PAN Status</span>
              <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200">
                <FileText className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400 shrink-0" />
                <code className="font-mono bg-slate-100 dark:bg-slate-950 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 text-cyan-700 dark:text-cyan-300">
                  {org.gstPanMasked}
                </code>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 text-[11px] block uppercase font-semibold">Contact Phone</span>
              <div className="flex items-center gap-1.5 text-slate-200">
                <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{org.contactPhone || 'Not provided'}</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 text-[11px] block uppercase font-semibold">Contact Email</span>
              <div className="flex items-center gap-1.5 text-slate-200">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{org.contactEmail}</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-slate-500 text-[11px] block uppercase font-semibold">Registration Date</span>
              <div className="text-slate-300">
                {new Date(org.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Live Chat Drawer */}
      <LiveChatDrawer
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        conversation={selectedConversation}
      />

      {/* Create / Edit Listing Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl p-6 space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {editingListingId ? 'Edit Property Listing' : 'Create New Property Listing'}
                </h3>
                <p className="text-xs text-slate-400">
                  {editingListingId
                    ? 'Update property details before submitting for moderation'
                    : 'Listings are created in DRAFT state and verified before publishing'}
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Listing Title <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Spacious 2BHK Near Tech Park, Koramangala"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Neighbourhood / Locality <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Koramangala or HSR Layout"
                    value={formData.neighbourhood}
                    onChange={(e) => setFormData({ ...formData, neighbourhood: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Full Address <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 14th Main Rd, 4th Block"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">
                    Monthly Rent (₹) <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Security Deposit (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.depositAmount}
                    onChange={(e) => setFormData({ ...formData, depositAmount: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Bedrooms (BHK)</label>
                  <select
                    value={formData.bedrooms}
                    onChange={(e) => setFormData({ ...formData, bedrooms: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500"
                  >
                    <option value={1}>1 BHK / 1 Room</option>
                    <option value={2}>2 BHK</option>
                    <option value={3}>3 BHK</option>
                    <option value={4}>4+ BHK</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Bathrooms</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.bathrooms}
                    onChange={(e) => setFormData({ ...formData, bathrooms: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Area (sqft)</label>
                  <input
                    type="number"
                    min={100}
                    value={formData.sqft}
                    onChange={(e) => setFormData({ ...formData, sqft: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Room Type</label>
                  <select
                    value={formData.roomType}
                    onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="ENTIRE_APARTMENT">Entire Apartment / Flat</option>
                    <option value="PRIVATE_ROOM">Private Room (Shared Flat)</option>
                    <option value="SHARED_ROOM">Shared Room / Coliving</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Cover Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={formData.imageUrl}
                  onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Amenities (Comma separated)</label>
                <input
                  type="text"
                  placeholder="Power Backup, Lift, Security, Parking, Wi-Fi, Gym"
                  value={formData.amenities}
                  onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Property Description</label>
                <textarea
                  rows={3}
                  placeholder="Key features, sunlight, ventilation, distance to transit hubs..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-800 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingForm}
                  className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {submittingForm
                    ? 'Saving...'
                    : editingListingId
                    ? 'Update Listing'
                    : 'Create Draft Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
