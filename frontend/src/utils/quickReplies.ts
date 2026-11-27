export interface QuickReply {
  id: string
  label: string
  text: string
  category: 'GREETING' | 'VERIFICATION' | 'CLOSING' | 'POLICY'
}

export const QUICK_REPLIES: QuickReply[] = [
  {
    id: 'greet_1',
    label: 'Greeting',
    text: 'Hello! Thank you for reaching out to RentWise Customer Support. My name is on your case, and I am reviewing your request right now.',
    category: 'GREETING',
  },
  {
    id: 'deposit_1',
    label: 'Deposit Clarification',
    text: 'According to our verified listing policy, security deposits must not exceed 2 to 3 months of standard rent. We will verify the landlord terms for this property.',
    category: 'POLICY',
  },
  {
    id: 'maintenance_1',
    label: 'Maintenance Query',
    text: 'All society maintenance charges are explicitly calculated in our True Cost index. Let me double-check the exact billing breakdown for your unit.',
    category: 'VERIFICATION',
  },
  {
    id: 'visit_1',
    label: 'Visit Follow-up',
    text: 'I can see your scheduled property visit. Our physical verifier has already validated this property. Would you like me to reschedule the timing or request partner confirmation?',
    category: 'VERIFICATION',
  },
  {
    id: 'closing_1',
    label: 'Resolve & Close',
    text: 'I have addressed your query and updated your case file. If everything looks good, I will mark this ticket as resolved. Please feel free to leave a quick rating!',
    category: 'CLOSING',
  },
]
