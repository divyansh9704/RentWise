# RentWise Platform — Evaluation & Demonstration Credentials

This document provides independent, verified credentials for evaluating the four RentWise portal ecosystems.

---

## 1. Portal Demonstrations Summary

| Portal | Role | Email | Password | Primary Capabilities |
|---|---|---|---|---|
| **Admin Control Center** | Administrator (`ROLE_ADMIN`, `ROLE_SUPER_ADMIN`) | `admin@rentwise.in` | `Admin@RentWise2026!` | Platform KPIs, Renter/Employee/Partner Governance, Role Provisioning, Moderation, Support Oversight, Audit Logs |
| **Renter Portal** | Genuine Tenant (`ROLE_RENTER`) | `shubhankar244001@gmail.com` | `Renter@Shubhankar2026!` | Property Exploration, AI Match, Financial Resilience, Compare Matrix, Saved Listings, AI Copilot, My Enquiries, My Visits, My Support Tickets & 2-Way Live Chat |
| **Support Specialist** | Support Agent (`ROLE_SUPPORT_AGENT`) | `agent@rentwise.in` | `Agent@RentWise2026!` | Live RED Incoming Support Alerts, Atomic Ticket Pickup, 2-Way Live Chat with Renters, Internal Notes, Ticket Escalation |
| **Support Supervisor** | Supervisor (`ROLE_SUPPORT_SUPERVISOR`, `ROLE_OPERATIONS`) | `supervisor@rentwise.in` | `Supervisor@RentWise2026!` | Red Alerts, Ticket Reassignment, Escalation Review & Resolution, Queue Monitoring |
| **Property Verifier** | Verifier (`ROLE_PROPERTY_VERIFIER`) | `verifier@rentwise.in` | `Verifier@RentWise2026!` | Partner Listing Moderation Queue, Listing Verification Checklist, Approval/Rejection with Feedback |
| **Property Partner** | Partner (`ROLE_PROPERTY_PARTNER`) | `partner_p1_test@rentwise.in` | `Partner@RentWise2026!` | Organization Dashboard, Listing Management, Direct Tenant Enquiries, Visit Scheduling & Confirmation, Partner Conversations |

---

## 2. Recommended Demonstration Workflows

### Flow A: Renter Exploration & AI Copilot Human Handoff (Red Alert Flow)
1. Sign in as Renter (`shubhankar244001@gmail.com`).
2. Explore listings, view Price Fairness Badges, Commute Times, and AI Recommendations.
3. Open **RentWise Copilot** (bottom right or top nav).
4. Ask a question or click **Connect to Human Agent**.
5. Submit the support request. Notice the status is set to `WAITING_FOR_AGENT` and the AI transcript is preserved.
6. In a second browser window / incognito tab, sign in to the **Employee Portal** (`agent@rentwise.in`).
7. Observe the **Prominent RED Incoming Alert** flashing with the real-time pending counter.
8. Click **Claim Ticket**. Notice that the first agent claims it atomically.
9. Open the live conversation: the renter and agent can now exchange live messages in real time!
10. If needed, the agent can click **Escalate to Supervisor**.

### Flow B: Partner Listing Submission & Admin/Verifier Moderation
1. Sign in as Property Partner (`partner_p1_test@rentwise.in`).
2. Navigate to `/partner` -> Create a new draft listing in Bengaluru or Mumbai.
3. Submit the listing for verification.
4. Sign in as Property Verifier (`verifier@rentwise.in`) or Administrator (`admin@rentwise.in`).
5. Open the **Property Moderation** queue.
6. Inspect the property details, complete the verification checklist, and click **Approve Listing**.
7. The listing is immediately published to active public listings!

### Flow C: Admin Governance & Secure Role Provisioning
1. Sign in as Administrator (`admin@rentwise.in`).
2. Open `/admin`.
3. Check the **Platform Dashboard** with real database-backed metrics.
4. Open **Renter Management**: search renters, view their enquiry/visit/support history, suspend or reactivate an account.
5. Open **Employee Management**: click **Provision New Employee** or click **Manage Roles** on an existing staff member.
6. Modify permissions: observe immediate persistence, authority invalidation, and immutable audit logging.
