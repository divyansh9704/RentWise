export type ListingType = 'RENTAL' | 'SALE'

export interface Listing {
  id: number
  title: string
  description: string
  address: string
  neighbourhood: string
  price: number
  bedrooms: number
  bathrooms: number
  sqft: number
  type: ListingType
  latitude: number
  longitude: number
  source: string
  imageUrl?: string
  createdAt: string
  city?: string
  noticePeriodDays?: number
  // RentWise True Cost & Lifestyle extensions
  deposit?: number
  depositAmount?: number
  publicationStatus?: 'DRAFT' | 'IN_REVIEW' | 'ACTIVE' | 'REJECTED' | 'ARCHIVED'
  rejectionReason?: string
  partnerOrgId?: number
  partnerOrgName?: string
  electricityAvg?: number
  foodAvg?: number
  internetAvg?: number
  safetyScore?: number
  amenities?: string[]
  roomType?: string
  foodIncluded?: boolean
  internetIncluded?: boolean
  distanceKm?: number
  distance_km?: number
  true_cost?: number
  ai_reasons?: string[]
  commuteTimeMin?: number
  matchScore?: number
  priceFairness?: {
    diffAmount: number
    isBelowAverage: boolean
    explanation: string
  }
}

export interface TrueCostBreakdown {
  rent: number
  electricity: number
  food: number
  internet: number
  transport: number
  total: number
  transportMode: string
  distanceKm: number
  foodIncluded: boolean
  internetIncluded: boolean
}

export interface SuitabilityResult {
  listingId: number
  score: number
  breakdown: Record<string, number>
  explanation: string
  trueCost: TrueCostBreakdown
}

export interface ReviewItem {
  id: number
  author: string
  date: string
  rating: number
  comment: string
  tag: string
}

export interface ReviewSummary {
  summary: string
  sentiment: 'Positive' | 'Neutral' | 'Mixed'
  foodRating: number
  wifiRating: number
  safetyRating: number
  pros: string[]
  cons: string[]
  reviewsList?: ReviewItem[]
}

export interface SearchProfile {
  id?: number
  name?: string
  budget: number
  destination: string
  collegeAddress?: string
  collegeLat?: number
  collegeLng?: number
  maxDistanceKm: number
  foodPreference: string
  amenities: string[]
  roomType: string
  transportMode: string
  safetyPriority?: number
}

export interface Page<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

export interface AuthResponse {
  token: string
  email: string
  name: string
  roles?: string[]
}

export interface PartnerOrgRegisterRequest {
  name: string
  businessType: string
  gstPan?: string
  operatingCities: string
  contactPhone?: string
  contactEmail?: string
}

export interface PartnerOrgResponse {
  id: number
  name: string
  businessType: string
  gstPanMasked: string
  operatingCities: string
  contactPhone?: string
  contactEmail?: string
  verificationStatus: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'SUSPENDED'
  adminNotes?: string
  createdAt: string
  memberRole: string
}

export interface PartnerListingCreateRequest {
  title: string
  description?: string
  address: string
  neighbourhood: string
  price: number
  depositAmount?: number
  bedrooms: number
  bathrooms?: number
  sqft?: number
  type?: ListingType
  latitude?: number
  longitude?: number
  imageUrl?: string
  roomType?: string
  foodIncluded?: boolean
  internetIncluded?: boolean
  amenities?: string
}

export interface PageResponse<T> {
  content: T[]
  totalPages: number
  totalElements: number
  size: number
  number: number
}

export interface Enquiry {
  id: number
  listingId: number
  listingTitle?: string
  renterId: number
  renterName: string
  renterEmail: string
  renterPhone?: string
  partnerOrgId: number
  moveInDate?: string
  message: string
  status: 'PENDING' | 'RESPONDED' | 'CLOSED'
  createdAt: string
}

export interface VisitRequest {
  id: number
  listingId: number
  listingTitle?: string
  renterId: number
  renterName: string
  renterEmail: string
  renterPhone?: string
  partnerOrgId: number
  preferredDate: string
  preferredTimeSlot: string
  notes?: string
  status: 'REQUESTED' | 'CONFIRMED' | 'RESCHEDULED' | 'CANCELLED' | 'COMPLETED'
  createdAt: string
}

export interface ConversationDto {
  id: string
  listingId?: number
  listingTitle?: string
  renterId: number
  renterName: string
  partnerOrgId?: number
  partnerOrgName?: string
  lastMessageAt?: string
  createdAt: string
}

export interface ChatMessage {
  id?: number
  conversationId: string
  senderId: number
  senderName?: string
  senderEmail?: string
  senderRole: string
  messageText: string
  message?: string
  isRead?: boolean
  createdAt?: string
  timestamp?: string
}

export interface SupportTicket {
  id: number
  ticketNumber: string
  renterId: number
  renterEmail: string
  subject: string
  initialSummary: string
  category: string
  status: 'OPEN' | 'WAITING_FOR_AGENT' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'
  assignedAgentId?: number
  assignedAgentEmail?: string
  escalatedToSupervisor: boolean
  createdAt: string
  updatedAt: string
}

export interface SavedListingDto {
  id: number
  listing: Listing
  savedAt: string
  notes?: string
}

export interface SearchParams {
  neighbourhood?: string
  lat?: number
  lng?: number
  radius?: number
  type?: ListingType | ''
  minPrice?: number
  maxPrice?: number
  minBedrooms?: number
  roomType?: string
  foodIncluded?: boolean
  safetyMin?: number
  sortBy?: 'recommended' | 'lowest-true-cost' | 'lowest-rent' | 'closest' | 'highest-rated'
  page?: number
  size?: number
}

export interface AskResponse {
  answer: string
  listings: Listing[]
  query_time_ms?: number
  suggested_followups?: string[]
}

export const METRO_CITIES = [
  { name: 'Pune', state: 'Maharashtra', count: '18+ Properties', tag: 'IT & Student Hub' },
  { name: 'Bengaluru', state: 'Karnataka', count: '14+ Properties', tag: 'Tech Capital' },
  { name: 'Noida', state: 'Uttar Pradesh', count: '10+ Properties', tag: 'Expressway & Universities' },
  { name: 'Delhi', state: 'Delhi NCR', count: '8+ Properties', tag: 'Capital & University Enclave' },
  { name: 'Mumbai', state: 'Maharashtra', count: '6+ Properties', tag: 'Coastal & Financial Hub' },
  { name: 'Hyderabad', state: 'Telangana', count: '4+ Properties', tag: 'Hitech City & Gachibowli' },
] as const

export const AMENITIES_LIST = [
  'Wi-Fi',
  'Food Included',
  'AC',
  'Laundry',
  '24/7 Security',
  'Power Backup',
  'Attached Bath',
  'Housekeeping',
  'Parking',
  'Gym',
] as const

export const ROOM_TYPES = [
  { value: 'all', label: 'All Room Types' },
  { value: 'single', label: 'Single Room', desc: 'Private personal space' },
  { value: 'double', label: 'Double Sharing', desc: 'Budget friendly with 1 roommate' },
  { value: 'triple', label: 'Triple Sharing', desc: 'Maximum student savings' },
  { value: 'flat', label: 'Full Flat', desc: '1BHK / 2BHK / 3BHK for group or family' },
] as const

export const TRANSPORT_MODES = [
  { value: 'walk', label: 'Walking', icon: '🚶', costPerKm: 0, avgMonthly: 0 },
  { value: 'metro', label: 'Metro', icon: '🚇', costPerKm: 3, avgMonthly: 1200 },
  { value: 'bus', label: 'Bus', icon: '🚌', costPerKm: 2, avgMonthly: 800 },
  { value: 'bike', label: 'Bike / Scooter', icon: '🛵', costPerKm: 4.5, avgMonthly: 2100 },
  { value: 'cab', label: 'Cab / Auto', icon: '🚕', costPerKm: 12, avgMonthly: 4500 },
] as const

export const FOOD_PREFERENCES = [
  { value: 'veg', label: 'Vegetarian' },
  { value: 'non-veg', label: 'Non-Vegetarian' },
  { value: 'mess-included', label: 'Mess Included in Rent' },
  { value: 'cook-own', label: 'Cook Own Food' },
] as const
