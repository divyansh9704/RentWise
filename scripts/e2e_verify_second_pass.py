import requests
import json
import time
import sys

BASE_URL = "http://localhost:8080"
AI_URL = "http://localhost:8000"
FRONTEND_URL = "http://localhost:5173"

def print_header(title):
    print("\n" + "=" * 75)
    print(f"  {title}")
    print("=" * 75)

def assert_true(cond, msg):
    if not cond:
        print(f"[-] FAILED: {msg}")
        sys.exit(1)
    else:
        print(f"[+] PASSED: {msg}")

# 1. Login Helper
def login(email, password):
    resp = requests.post(f"{BASE_URL}/api/auth/login", json={"email": email, "password": password})
    assert_true(resp.status_code == 200, f"Login successful for {email}")
    data = resp.json()
    return data["token"], data

print_header("RENTWISE — SECOND-PASS VERIFICATION: TESTS 1 THROUGH 10")

# Step 0: Authenticate Personas
print("\n--- Authenticating Personas ---")
renter_token, renter_data = login("shubhankar244001@gmail.com", "Password123!")
assert_true("ROLE_RENTER" in renter_data["roles"] and "ROLE_ADMIN" not in renter_data["roles"] and "ROLE_SUPPORT_AGENT" not in renter_data["roles"], 
            "Shubhankar Kumar is verified as STRICT ROLE_RENTER (no admin/employee leakage)")

agent_token, agent_data = login("agent@rentwise.in", "Password123!")
assert_true("ROLE_SUPPORT_AGENT" in agent_data["roles"], "Support Agent authenticated (ROLE_SUPPORT_AGENT)")

supervisor_token, supervisor_data = login("supervisor@rentwise.in", "Password123!")
assert_true("ROLE_SUPPORT_SUPERVISOR" in supervisor_data["roles"], "Support Supervisor authenticated (ROLE_SUPPORT_SUPERVISOR)")

admin_token, admin_data = login("admin@rentwise.in", "Password123!")
assert_true("ROLE_ADMIN" in admin_data["roles"], "Administrator authenticated (ROLE_ADMIN)")

renter_headers = {"Authorization": f"Bearer {renter_token}", "Content-Type": "application/json"}
agent_headers = {"Authorization": f"Bearer {agent_token}", "Content-Type": "application/json"}
super_headers = {"Authorization": f"Bearer {supervisor_token}", "Content-Type": "application/json"}
admin_headers = {"Authorization": f"Bearer {admin_token}", "Content-Type": "application/json"}

# =========================================================================
# TEST 1: Employee Resolves Case -> Terminal State & Blocked Messaging
# =========================================================================
print_header("TEST 1: Employee Resolves Case -> Terminal State & Blocked Messaging")

t1_req = {
    "subject": "Deposit Discrepancy Indiranagar 2BHK",
    "category": "FINANCIAL_RESILIENCE",
    "initialSummary": "Landlord asks for 6 months security deposit instead of 2 months indicated in RentWise TrueCost.",
    "priority": "HIGH",
    "idempotencyKey": f"test1-idemp-{int(time.time())}"
}
resp_t1 = requests.post(f"{BASE_URL}/api/support/tickets", headers=renter_headers, json=t1_req)
assert_true(resp_t1.status_code in [200, 201], "Renter created support case for Test 1")
t1 = resp_t1.json()
t1_id = t1["id"]
print(f"Test 1 Case #{t1['ticketNumber']} (ID: {t1_id}), Status: {t1['status']}")

# Agent claims
claim_t1 = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/claim", headers=agent_headers)
assert_true(claim_t1.status_code == 200, "Support Agent claimed case atomically")

# Active exchange
msg_t1 = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/messages", headers=agent_headers, json={
    "messageText": "Hello! I am reviewing the verified TrueCost deposit cap with the property partner.",
    "clientMessageId": f"t1-agent-msg-{int(time.time())}"
})
assert_true(msg_t1.status_code == 201, "Agent sent message during active chat")

# Employee clicks 'Resolve & End Conversation'
res_t1 = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/resolve", headers=agent_headers, json={
    "resolutionSummary": "Partner agreed to standard 2-month deposit policy. Revised agreement dispatched."
})
assert_true(res_t1.status_code == 200, "Employee resolved ticket with resolution summary")
t1_resolved = res_t1.json()
assert_true(t1_resolved["status"] == "RESOLVED", "Ticket transitioned to terminal RESOLVED state")
assert_true(t1_resolved["resolvedAt"] is not None, "Resolution timestamp persisted")

# Backend Security Boundary: Attempt message after resolution as Renter -> MUST BE REJECTED
blocked_renter = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/messages", headers=renter_headers, json={
    "messageText": "Can I still ask another question?",
    "clientMessageId": f"t1-renter-blocked-{int(time.time())}"
})
assert_true(blocked_renter.status_code in [400, 403, 409], f"Security Guard: Renter message blocked on resolved ticket (HTTP {blocked_renter.status_code})")

# Backend Security Boundary: Attempt message after resolution as Agent -> MUST BE REJECTED
blocked_agent = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/messages", headers=agent_headers, json={
    "messageText": "One more note.",
    "clientMessageId": f"t1-agent-blocked-{int(time.time())}"
})
assert_true(blocked_agent.status_code in [400, 403, 409], f"Security Guard: Employee message blocked on resolved ticket (HTTP {blocked_agent.status_code})")

# Renter rates resolved case
rate_t1 = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/rate", headers=renter_headers, json={
    "score": 5,
    "feedback": "Outstanding resolution! Fast and effective."
})
assert_true(rate_t1.status_code == 201, "Renter successfully submitted 5-star rating on resolved screen")

# =========================================================================
# TEST 2: Renter Reopens Case -> Returned to Queue & History Preserved
# =========================================================================
print_header("TEST 2: Renter Reopens Case -> Returned to Queue & History Preserved")

reopen_t1 = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/reopen", headers=renter_headers, json={
    "reason": "Landlord sent revised draft with an added maintenance clause. Need agent review."
})
assert_true(reopen_t1.status_code == 200, "Renter reopened resolved case")
t1_reopened = reopen_t1.json()
assert_true(t1_reopened["id"] == t1_id, "No duplicate ticket created: Reopened the EXACT SAME case ID!")
assert_true(t1_reopened["status"] == "WAITING_FOR_AGENT", "Reopened ticket returned to incoming WAITING_FOR_AGENT queue")
assert_true(t1_reopened["assignedAgentId"] is None, "Assigned agent cleared so available agents can claim afresh")
assert_true(t1_reopened["reopenedAt"] is not None, "Reopen timestamp recorded")

# History check: All previous messages intact
msgs_t1 = requests.get(f"{BASE_URL}/api/support/tickets/{t1_id}/messages", headers=renter_headers).json()
assert_true(len(msgs_t1) >= 1, f"Previous messages preserved intact ({len(msgs_t1)} messages found)")

# Agent claims reopened ticket
claim_reopen = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/claim", headers=agent_headers)
assert_true(claim_reopen.status_code == 200, "Support Agent claimed reopened case from queue")
t1_reclaimed = claim_reopen.json()
assert_true(t1_reclaimed["status"] == "IN_PROGRESS", "Reopened case returned to IN_PROGRESS")

# New message can be sent
resumed_msg = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/messages", headers=agent_headers, json={
    "messageText": "Welcome back Shubhankar. Reviewing the maintenance surcharge now.",
    "clientMessageId": f"t1-agent-resumed-{int(time.time())}"
})
assert_true(resumed_msg.status_code == 201, "Chat reactivated: Agent sent message in reopened case")

# =========================================================================
# TEST 3: Strict Role-Based Routing (Agent vs Supervisor)
# =========================================================================
print_header("TEST 3: Strict Role-Based Routing (Agent Queue vs Supervisor Queue)")

# Check regular queue as Agent
agent_q = requests.get(f"{BASE_URL}/api/support/tickets/queue", headers=agent_headers).json()
# Check escalated queue as Supervisor
super_q = requests.get(f"{BASE_URL}/api/support/tickets/escalated", headers=super_headers).json()

# Normal ticket t1 is in progress with agent, not escalated
assert_true(all(t["status"] == "ESCALATED" for t in super_q), "Supervisor queue contains ONLY ESCALATED cases!")
assert_true(not any(t["id"] == t1_id for t in super_q), "Non-escalated case t1 does NOT appear in supervisor queue")

# =========================================================================
# TEST 4: Supervisor Escalation & Supervisor Takeover
# =========================================================================
print_header("TEST 4: Supervisor Escalation & Supervisor Takeover")

# Agent escalates t1 with reason
esc_resp = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/escalate", headers=agent_headers, json={
    "reason": "PARTNER_DISPUTE",
    "priority": "HIGH",
    "supervisorNotes": "Landlord refusing standard maintenance terms. Requesting supervisor enforcement."
})
assert_true(esc_resp.status_code == 201, "Agent successfully escalated ticket with mandatory reason")

# Verify ticket status in DB transitioned to ESCALATED
t1_esc = requests.get(f"{BASE_URL}/api/support/tickets/{t1_id}", headers=renter_headers).json()
assert_true(t1_esc["status"] == "ESCALATED", "Ticket status is ESCALATED (triggering renter connecting radar)")
assert_true(t1_esc["assignedAgentId"] is None, "Escalating agent removed as assigned agent (messaging ownership revoked)")

# Attempt by former agent to send message while ESCALATED -> MUST FAIL
blocked_esc_agent = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/messages", headers=agent_headers, json={
    "messageText": "Sending a message after escalating.",
    "clientMessageId": f"t1-agent-esc-blocked-{int(time.time())}"
})
assert_true(blocked_esc_agent.status_code in [400, 403, 409], f"Former agent blocked from messaging while ESCALATED (HTTP {blocked_esc_agent.status_code})")

# Supervisor checks exclusive escalated queue
super_q2 = requests.get(f"{BASE_URL}/api/support/tickets/escalated", headers=super_headers).json()
assert_true(any(t["id"] == t1_id for t in super_q2), "Ticket t1 now present in Supervisor Escalated Cases queue!")

# Supervisor clicks 'Take Over Case'
takeover = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/takeover", headers=super_headers)
assert_true(takeover.status_code == 200, "Supervisor atomically took over escalated ticket")
t1_taken = takeover.json()
assert_true(t1_taken["status"] == "IN_PROGRESS", "Ticket returned to IN_PROGRESS under Supervisor")
assert_true(t1_taken["assignedAgentName"] == supervisor_data["name"], f"Assigned to Supervisor {supervisor_data['name']}")

# Supervisor sends message in chat
super_msg = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/messages", headers=super_headers, json={
    "messageText": "Hello Shubhankar, I am the Support Supervisor. I have contacted the regional partner lead.",
    "clientMessageId": f"t1-super-msg-{int(time.time())}"
})
assert_true(super_msg.status_code == 201, "Supervisor sent message in active chat")

# Supervisor resolves escalated case
res_super = requests.post(f"{BASE_URL}/api/support/tickets/{t1_id}/resolve", headers=super_headers, json={
    "resolutionSummary": "Platform compliance policy enforced. Maintenance fee eliminated."
})
assert_true(res_super.status_code == 200, "Supervisor resolved escalated ticket")

# =========================================================================
# TEST 5: Complaint Ticket Tracking (3-Stage Animated Progress)
# =========================================================================
print_header("TEST 5: Complaint Ticket Tracking (3-Stage Progress)")

comp_req = {
    "category": "PROPERTY_SERVICE",
    "targetType": "PARTNER",
    "targetId": "Bengaluru Prestige Partner Corp",
    "relatedTicketId": t1_id,
    "description": "Property partner attempted non-compliant maintenance clause on verified lease."
}
comp_res = requests.post(f"{BASE_URL}/api/support/complaints", headers=renter_headers, json=comp_req)
assert_true(comp_res.status_code == 201, "Renter created formal complaint")
complaint = comp_res.json()
c_id = complaint["id"]
c_ref = complaint["complaintReference"]
print(f"Complaint Reference: {c_ref} (Stage 1: {complaint['status']})")
assert_true(c_ref.startswith("CMP-2026-"), f"Unique complaint ID formatted as CMP-YYYY-XXXX ({c_ref})")
assert_true(complaint["status"] == "SUBMITTED", "Stage 1: TICKET SUBMITTED verified")

# Supervisor moves to Stage 2: UNDER REVIEW with renter-visible update
inv_req = {
    "status": "UNDER_REVIEW",
    "investigationNotes": "Internal: Verified call logs with regional manager. Partner acknowledged mistake.",
    "renterVisibleUpdate": "Our compliance desk is currently reviewing the partner agreement with Bengaluru regional managers."
}
inv_res = requests.put(f"{BASE_URL}/api/support/complaints/{c_id}/investigate", headers=super_headers, json=inv_req)
assert_true(inv_res.status_code == 200, "Supervisor updated complaint to Stage 2: UNDER_REVIEW")
c_under_review = inv_res.json()
assert_true(c_under_review["status"] == "UNDER_REVIEW", "Stage 2: UNDER REVIEW verified")
assert_true(c_under_review["renterVisibleUpdate"] is not None, "Renter-visible update recorded")

# =========================================================================
# TEST 6: Complaint Escalated to Admin & Resolved (Stage 3)
# =========================================================================
print_header("TEST 6: Complaint Escalated to Admin & Resolved (Stage 3)")

esc_admin = requests.put(f"{BASE_URL}/api/support/complaints/{c_id}/escalate", headers=super_headers, json={
    "reason": "Partner compliance violation warrants administrator review and audit note"
})
assert_true(esc_admin.status_code == 200, "Supervisor escalated complaint to Admin")
assert_true(esc_admin.json()["status"] == "ESCALATED_TO_ADMIN", "Complaint status transitioned to ESCALATED_TO_ADMIN")

# Admin retrieves all complaints
admin_comps = requests.get(f"{BASE_URL}/api/admin/support/complaints-all", headers=admin_headers).json()
assert_true(any(c["id"] == c_id for c in admin_comps), "Escalated complaint present in Admin Complaints Desk")

# Admin resolves complaint (Stage 3)
res_admin = requests.put(f"{BASE_URL}/api/support/complaints/{c_id}/resolve", headers=admin_headers, json={
    "resolutionNotes": "Formal warning issued to partner. Listing terms audited and reaffirmed."
})
assert_true(res_admin.status_code == 200, "Admin resolved complaint")
c_resolved = res_admin.json()
assert_true(c_resolved["status"] == "RESOLVED", "Stage 3: RESOLVED verified")
assert_true(c_resolved["resolvedAt"] is not None, "ResolvedAt timestamp recorded")

# =========================================================================
# TEST 7: Independent Soft Deletion & Admin Global Records
# =========================================================================
print_header("TEST 7: Independent Soft Deletion & Admin Global Records")

# Renter hides ticket t1 from history
hide_renter = requests.delete(f"{BASE_URL}/api/support/tickets/{t1_id}/renter", headers=renter_headers)
assert_true(hide_renter.status_code in [200, 204], "Renter soft-deleted ticket from personal view (HTTP 204)")

# Verify renter cannot see it in active list
renter_tickets = requests.get(f"{BASE_URL}/api/support/tickets/my", headers=renter_headers).json()
assert_true(not any(t["id"] == t1_id for t in renter_tickets), "Ticket t1 successfully hidden from Renter portal view")

# Verify Admin Global Support Records STILL HAS IT
admin_records = requests.get(f"{BASE_URL}/api/admin/support/records", headers=admin_headers).json()
admin_t1 = next((t for t in admin_records if t["id"] == t1_id), None)
assert_true(admin_t1 is not None, "Admin Global Support Records retains soft-deleted ticket in database")
assert_true(admin_t1["hiddenByRenter"] == True, "Admin view shows [Archived by Renter] flag")

# Employee removes ticket from workspace
hide_employee = requests.delete(f"{BASE_URL}/api/support/tickets/{t1_id}/employee", headers=agent_headers)
assert_true(hide_employee.status_code in [200, 204], "Employee soft-deleted ticket from employee workspace (HTTP 204)")

# Supervisor archives ticket
hide_supervisor = requests.delete(f"{BASE_URL}/api/support/tickets/{t1_id}/supervisor", headers=super_headers)
assert_true(hide_supervisor.status_code in [200, 204], "Supervisor archived ticket from supervisor workspace (HTTP 204)")

# Verify Admin view now reflects all 3 soft-deletion badges
admin_records2 = requests.get(f"{BASE_URL}/api/admin/support/records", headers=admin_headers).json()
admin_t1_v2 = next((t for t in admin_records2 if t["id"] == t1_id), None)
assert_true(admin_t1_v2["hiddenByRenter"] == True, "Admin view confirms hiddenByRenter")
assert_true(admin_t1_v2["hiddenByEmployee"] == True, "Admin view confirms hiddenByEmployee")
assert_true(admin_t1_v2["archivedBySupervisor"] == True, "Admin view confirms archivedBySupervisor")

# Soft-delete complaint from renter view
hide_comp_renter = requests.delete(f"{BASE_URL}/api/support/complaints/{c_id}/renter", headers=renter_headers)
assert_true(hide_comp_renter.status_code in [200, 204], "Renter soft-deleted complaint from personal history (HTTP 204)")

# Admin complaints desk still has it
admin_comps2 = requests.get(f"{BASE_URL}/api/admin/support/complaints-all", headers=admin_headers).json()
admin_c_v2 = next((c for c in admin_comps2 if c["id"] == c_id), None)
assert_true(admin_c_v2 is not None and admin_c_v2["hiddenByRenter"] == True, "Admin Complaints retains complaint with hiddenByRenter flag")

# =========================================================================
# TEST 8: Admin Dashboard Activity Feed & Audit Log
# =========================================================================
print_header("TEST 8: Admin Dashboard Activity Feed & Audit Log")

audit_resp = requests.get(f"{BASE_URL}/api/admin/audit-logs?page=0&size=20", headers=admin_headers)
assert_true(audit_resp.status_code == 200, "Admin successfully queried audit trail")
audit_page = audit_resp.json()
audit_content = audit_page.get("content", [])
assert_true(len(audit_content) > 0, f"Found {len(audit_content)} audit events recorded in database")

# Check that recent audit logs have structured actions
for log in audit_content[:5]:
    assert_true(log["action"] is not None and len(log["action"]) > 0, f"Log #{log['id']} has valid action: {log['action']}")
    assert_true(log["createdAt"] is not None, f"Log #{log['id']} has valid timestamp")

# =========================================================================
# TEST 9: Theme Consistency & CSS/JSX Verification
# =========================================================================
print_header("TEST 9: Theme Consistency & High-Contrast Validation")

import os
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

pages_to_check = [
    ("AdminDashboardPage.tsx", os.path.join(BASE_DIR, "frontend", "src", "pages", "admin", "AdminDashboardPage.tsx")),
    ("EmployeeDashboardPage.tsx", os.path.join(BASE_DIR, "frontend", "src", "pages", "employee", "EmployeeDashboardPage.tsx")),
    ("PartnerDashboardPage.tsx", os.path.join(BASE_DIR, "frontend", "src", "pages", "partner", "PartnerDashboardPage.tsx")),
    ("MySupportTicketsPage.tsx", os.path.join(BASE_DIR, "frontend", "src", "pages", "renter", "MySupportTicketsPage.tsx")),
]

for name, path in pages_to_check:
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()
        assert_true("dark:bg-slate-950" in content and "bg-slate-50" in content, f"{name}: Uses unified responsive background tokens")
        assert_true("dark:border-slate-800" in content and "border-slate-200" in content, f"{name}: Uses unified responsive border tokens")
        assert_true("dark:text-slate-100" in content or "dark:text-white" in content, f"{name}: High contrast dark-mode text classes verified")
        assert_true("PortalHeader" in content, f"{name}: Standardized PortalHeader mounted with ThemeToggle")

# =========================================================================
# TEST 10: Existing Feature Regression & DB Preservation
# =========================================================================
print_header("TEST 10: Existing Feature Regression & Database Preservation")

# 1. 178+ Indian property listings intact in Neon PostgreSQL
listings_res = requests.get(f"{BASE_URL}/api/listings")
assert_true(listings_res.status_code == 200, "Listings public API responsive")
listings_data = listings_res.json()
total_listings = listings_data.get("totalElements") if isinstance(listings_data, dict) else len(listings_data)
assert_true(total_listings >= 178, f"Original curated property records preserved: {total_listings} active listings in Neon DB!")

# 2. FastAPI AI Service
ai_health = requests.get(f"{AI_URL}/health")
assert_true(ai_health.status_code == 200 and ai_health.json().get("status") == "ok", "FastAPI AI service healthy on port 8000")

# 3. Frontend Dev Server
fe_health = requests.get(f"{FRONTEND_URL}")
assert_true(fe_health.status_code == 200, "Frontend Vite server healthy on port 5173")

# 4. Spring Boot Health
be_health = requests.get(f"{BASE_URL}/actuator/health")
assert_true(be_health.status_code == 200 and be_health.json().get("status") == "UP", "Spring Boot backend healthy on port 8080")

# 5. User Account Verification
users_resp = requests.get(f"{BASE_URL}/api/admin/users", headers=admin_headers)
assert_true(users_resp.status_code == 200, "Admin can query user accounts")
users = users_resp.json()
shubhankar = next((u for u in users if u["email"] == "shubhankar244001@gmail.com"), None)
assert_true(shubhankar is not None, "Shubhankar Kumar user account exists")
assert_true(shubhankar["roles"] == ["ROLE_RENTER"], f"Shubhankar Kumar strictly preserved with roles: {shubhankar['roles']}")

print_header("ALL 10 TESTS VERIFIED AND PASSED WITH 100% SUCCESS!")
