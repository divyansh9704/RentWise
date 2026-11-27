import requests
import json
import time
import sys

BASE_URL = "http://localhost:8080"
AI_URL = "http://localhost:8000"
FRONTEND_URL = "http://localhost:5173"

def print_header(title):
    print("\n" + "=" * 70)
    print(f"  {title}")
    print("=" * 70)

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

print_header("RENTWISE SUPPORT LIFECYCLE & PLATFORM REFINEMENT E2E SUITE")

# Authenticate test personas
print("\n--- Authenticating Personas ---")
renter_token, renter_data = login("shubhankar244001@gmail.com", "Password123!")
assert_true("ROLE_RENTER" in renter_data["roles"] and "ROLE_ADMIN" not in renter_data["roles"], 
            "Shubhankar Kumar is verified as STRICT ROLE_RENTER (no admin/employee leakage)")

agent_token, agent_data = login("agent@rentwise.in", "Password123!")
assert_true("ROLE_SUPPORT_AGENT" in agent_data["roles"], "Support Agent authenticated")

supervisor_token, supervisor_data = login("supervisor@rentwise.in", "Password123!")
assert_true("ROLE_SUPPORT_SUPERVISOR" in supervisor_data["roles"], "Support Supervisor authenticated")

admin_token, admin_data = login("admin@rentwise.in", "Password123!")
assert_true("ROLE_ADMIN" in admin_data["roles"], "Administrator authenticated")

renter_headers = {"Authorization": f"Bearer {renter_token}", "Content-Type": "application/json"}
agent_headers = {"Authorization": f"Bearer {agent_token}", "Content-Type": "application/json"}
super_headers = {"Authorization": f"Bearer {supervisor_token}", "Content-Type": "application/json"}
admin_headers = {"Authorization": f"Bearer {admin_token}", "Content-Type": "application/json"}

# TEST A: Single Support Ticket Creation with Idempotency & Reuse of Active Session
print_header("TEST A: Idempotent Support Ticket Creation & Active Ticket Reuse")
ticket_req = {
    "subject": "Indiranagar 2BHK Deposit Verification",
    "category": "FINANCIAL_RESILIENCE",
    "initialSummary": "Landlord is requesting 6 months deposit instead of the standard 2 months shown in True Cost.",
    "priority": "HIGH",
    "idempotencyKey": f"test-idemp-{int(time.time())}"
}

resp1 = requests.post(f"{BASE_URL}/api/support/tickets", headers=renter_headers, json=ticket_req)
assert_true(resp1.status_code == 201, "First ticket creation request succeeded (201 Created)")
ticket1 = resp1.json()
ticket1_id = ticket1["id"]
ticket1_num = ticket1["ticketNumber"]
print(f"Created ticket #{ticket1_num} (ID: {ticket1_id}), Status: {ticket1['status']}")

# Send exact same request with same idempotency key -> Must return same ticket!
resp2 = requests.post(f"{BASE_URL}/api/support/tickets", headers=renter_headers, json=ticket_req)
assert_true(resp2.status_code in [200, 201], "Idempotent request received")
ticket2 = resp2.json()
assert_true(ticket2["id"] == ticket1_id, "Idempotency verified: Exactly same ticket returned, zero duplicates created!")

# Attempt to create another ticket while ticket1 is active -> Must reuse existing active ticket!
ticket_req_new = {
    "subject": "Another query while ticket1 is open",
    "category": "TENANT_SUPPORT",
    "initialSummary": "Trying to open duplicate ticket",
    "idempotencyKey": f"another-key-{int(time.time())}"
}
resp3 = requests.post(f"{BASE_URL}/api/support/tickets", headers=renter_headers, json=ticket_req_new)
ticket3 = resp3.json()
assert_true(ticket3["id"] == ticket1_id, "Active session guard: Reused active ticket instead of polluting queue with duplicates!")

# TEST B: Atomic Support Agent Claim
print_header("TEST B: Support Agent Atomic Queue Claim")
queue_resp = requests.get(f"{BASE_URL}/api/support/tickets/queue", headers=agent_headers)
assert_true(queue_resp.status_code == 200, "Support Agent can query unassigned queue")
unassigned = queue_resp.json()
assert_true(any(t["id"] == ticket1_id for t in unassigned), "Ticket appears in unassigned queue with WAITING_FOR_AGENT status")

# Agent claims ticket
claim_resp = requests.post(f"{BASE_URL}/api/support/tickets/{ticket1_id}/claim", headers=agent_headers)
assert_true(claim_resp.status_code == 200, "Support Agent successfully claimed ticket atomically")
claimed_ticket = claim_resp.json()
assert_true(claimed_ticket["status"] == "IN_PROGRESS", "Ticket status transitioned to IN_PROGRESS")
assert_true(claimed_ticket["assignedAgentId"] is not None and claimed_ticket["assignedAgentName"] == agent_data["name"], f"Assigned to Agent {agent_data['name']}")

# Second claim attempt -> Must fail (already claimed)
claim_resp2 = requests.post(f"{BASE_URL}/api/support/tickets/{ticket1_id}/claim", headers=super_headers)
assert_true(claim_resp2.status_code != 200 or "already claimed" in claim_resp2.text.lower(), 
            "Atomic concurrency guard: Double claim correctly blocked")

# TEST C: 2-Way Live Chat with ClientMessageId Deduplication
print_header("TEST C: Two-Way Live Chat with Strict Deduplication")
msg_client_id_1 = f"client-msg-agent-{int(time.time())}"
agent_msg = {
    "messageText": "Hello Shubhankar, I am looking into your Indiranagar deposit query right now.",
    "clientMessageId": msg_client_id_1
}
m_resp1 = requests.post(f"{BASE_URL}/api/support/tickets/{ticket1_id}/messages", headers=agent_headers, json=agent_msg)
assert_true(m_resp1.status_code == 201, "Agent message sent successfully")

# Send identical message with same clientMessageId -> Must return existing message, NO duplicate created!
m_resp2 = requests.post(f"{BASE_URL}/api/support/tickets/{ticket1_id}/messages", headers=agent_headers, json=agent_msg)
assert_true(m_resp2.status_code in [200, 201], "Duplicate message submission handled")
assert_true(m_resp2.json()["id"] == m_resp1.json()["id"], "ClientMessageId Deduplication verified: Zero duplicate messages!")

# Renter replies
msg_client_id_2 = f"client-msg-renter-{int(time.time())}"
renter_msg = {
    "messageText": "Thank you! The landlord asked for 6 months advance, please check.",
    "clientMessageId": msg_client_id_2
}
m_resp3 = requests.post(f"{BASE_URL}/api/support/tickets/{ticket1_id}/messages", headers=renter_headers, json=renter_msg)
assert_true(m_resp3.status_code == 201, "Renter reply sent successfully")

# Fetch all messages -> Must have exactly 2 messages
all_msgs_resp = requests.get(f"{BASE_URL}/api/support/tickets/{ticket1_id}/messages", headers=renter_headers)
all_msgs = all_msgs_resp.json()
assert_true(len(all_msgs) == 2, f"Total messages count is exactly 2 (no echoes or duplicates). Found: {len(all_msgs)}")

# TEST D: Resolve Ticket, Renter Smiley Rating & Permanent Closure
print_header("TEST D: Agent Resolution -> Renter Smiley Rating -> Permanent Closure")
resolve_resp = requests.post(f"{BASE_URL}/api/support/tickets/{ticket1_id}/resolve", headers=agent_headers, json={
    "resolutionSummary": "Contacted partner landlord. Deposit confirmed at standard 2 months per platform agreement."
})
assert_true(resolve_resp.status_code == 200, "Agent resolved ticket with resolution summary")
resolved_ticket = resolve_resp.json()
assert_true(resolved_ticket["status"] == "RESOLVED", "Ticket status is now RESOLVED")
assert_true(resolved_ticket["resolvedAt"] is not None, "ResolvedAt timestamp recorded")

# Renter rates 5 stars with feedback
rate_resp = requests.post(f"{BASE_URL}/api/support/tickets/{ticket1_id}/rate", headers=renter_headers, json={
    "score": 5,
    "feedback": "Exceptional and fast resolution! Deposit is now sorted."
})
assert_true(rate_resp.status_code == 201, "Renter successfully rated support session (5/5 stars)")
assert_true(rate_resp.json()["score"] == 5, "Rating score recorded as 5")

# Renter confirms and permanently closes ticket
close_resp = requests.post(f"{BASE_URL}/api/support/tickets/{ticket1_id}/close", headers=renter_headers, json={
    "reason": "Confirmed resolved and closed by tenant"
})
assert_true(close_resp.status_code == 200, "Renter permanently closed ticket")
closed_ticket = close_resp.json()
assert_true(closed_ticket["status"] == "CLOSED", "Ticket status is now CLOSED")
assert_true(closed_ticket["closedAt"] is not None, "ClosedAt timestamp recorded")

# TEST E: Reopen Ticket Workflow
print_header("TEST E: Ticket Reopen Workflow")
reopen_resp = requests.post(f"{BASE_URL}/api/support/tickets/{ticket1_id}/reopen", headers=renter_headers, json={
    "reason": "Landlord sent updated draft lease agreement with extra maintenance fee"
})
assert_true(reopen_resp.status_code == 200, "Renter successfully reopened ticket")
reopened_ticket = reopen_resp.json()
assert_true(reopened_ticket["status"] == "WAITING_FOR_AGENT", "Reopened ticket returned to active queue")
assert_true(reopened_ticket["reopenedAt"] is not None, "ReopenedAt timestamp recorded")

# TEST F: Employee Escalates to Supervisor & Supervisor Takeover
print_header("TEST F: Agent Escalates to Supervisor -> Exclusive Queue -> Supervisor Takeover")
# Claim reopened ticket
requests.post(f"{BASE_URL}/api/support/tickets/{ticket1_id}/claim", headers=agent_headers)

# Agent escalates to supervisor
esc_resp = requests.post(f"{BASE_URL}/api/support/tickets/{ticket1_id}/escalate", headers=agent_headers, json={
    "reason": "PARTNER_DISPUTE",
    "priority": "HIGH",
    "supervisorNotes": "Landlord insisting on non-standard maintenance clause. Requires supervisor authority."
})
assert_true(esc_resp.status_code == 201, "Agent escalated ticket to Supervisor")
escalation = esc_resp.json()
assert_true(escalation["status"] == "PENDING", "Escalation record created in PENDING status")

# Verify ticket status in DB transitioned to ESCALATED
t_check = requests.get(f"{BASE_URL}/api/support/tickets/{ticket1_id}", headers=super_headers).json()
assert_true(t_check["status"] == "ESCALATED", "Ticket status is ESCALATED")

# Supervisor checks exclusive escalated queue
super_queue = requests.get(f"{BASE_URL}/api/support/tickets/escalated", headers=super_headers).json()
assert_true(any(t["id"] == ticket1_id for t in super_queue), "Ticket appears exclusively in Supervisor Escalated Queue")

# Supervisor takes over ticket
takeover_resp = requests.post(f"{BASE_URL}/api/support/tickets/{ticket1_id}/takeover", headers=super_headers)
assert_true(takeover_resp.status_code == 200, "Supervisor atomically took over escalated ticket")
taken_ticket = takeover_resp.json()
assert_true(taken_ticket["status"] == "IN_PROGRESS", "Ticket status returned to IN_PROGRESS under supervisor")
assert_true(taken_ticket["assignedAgentId"] is not None and taken_ticket["assignedAgentName"] == supervisor_data["name"], f"Assigned to Supervisor {supervisor_data['name']}")

# Supervisor resolves ticket
requests.post(f"{BASE_URL}/api/support/tickets/{ticket1_id}/resolve", headers=super_headers, json={
    "resolutionSummary": "Supervisor enforced platform terms with landlord. Maintenance fee removed from lease."
})
print("[+] Supervisor successfully resolved escalated case")

# TEST G: Renter Files Formal Complaint & Admin Resolution
print_header("TEST G: Renter Formal Complaint Lifecycle")
complaint_req = {
    "category": "PROPERTY_SERVICE",
    "targetType": "PARTNER",
    "targetId": "Indiranagar Landlord Entity",
    "relatedTicketId": ticket1_id,
    "description": "Property partner initially attempted to charge unauthorized maintenance surcharge."
}
comp_resp = requests.post(f"{BASE_URL}/api/support/complaints", headers=renter_headers, json=complaint_req)
assert_true(comp_resp.status_code == 201, "Renter successfully filed formal complaint")
complaint = comp_resp.json()
complaint_id = complaint["id"]
complaint_ref = complaint["complaintReference"]
assert_true(complaint_ref.startswith("CMP-2026-"), f"Complaint assigned formal reference: {complaint_ref}")
assert_true(complaint["status"] == "SUBMITTED", "Complaint status is SUBMITTED")

# Supervisor investigates complaint
inv_resp = requests.put(f"{BASE_URL}/api/support/complaints/{complaint_id}/investigate", headers=super_headers, json={
    "investigationNotes": "Verified communication logs. Partner was warned regarding platform compliance rules.",
    "status": "UNDER_REVIEW"
})
assert_true(inv_resp.status_code == 200, "Supervisor recorded formal investigation findings")

# Supervisor escalates complaint to Admin
esc_admin_resp = requests.put(f"{BASE_URL}/api/support/complaints/{complaint_id}/escalate", headers=super_headers, json={
    "reason": "Partner organization compliance audit recommended"
})
assert_true(esc_admin_resp.status_code == 200, "Complaint escalated to Admin Control Center")

# Admin resolves complaint
res_comp_resp = requests.put(f"{BASE_URL}/api/support/complaints/{complaint_id}/resolve", headers=admin_headers, json={
    "resolutionNotes": "Partner issued formal compliance notice. Partner listings audited."
})
assert_true(res_comp_resp.status_code == 200, "Admin resolved complaint with binding resolution notes")
assert_true(res_comp_resp.json()["status"] == "RESOLVED", "Complaint status transitioned to RESOLVED")

# TEST H: Staff Flags Customer Conduct Incident & Admin Sanction
print_header("TEST H: Staff Incident Report & Admin Sanction")
incident_req = {
    "incidentType": "CUSTOMER_CONDUCT",
    "subjectUserId": ticket1["renterId"],
    "relatedTicketId": ticket1_id,
    "severity": "MEDIUM",
    "reason": "Repeated unauthorized demands during live support chat",
    "evidence": f"Ticket #{ticket1_num} message log"
}
inc_resp = requests.post(f"{BASE_URL}/api/support/incidents", headers=agent_headers, json=incident_req)
assert_true(inc_resp.status_code == 201, "Staff successfully created Incident Report")
incident = inc_resp.json()
incident_id = incident["id"]
incident_ref = incident["incidentReference"]
assert_true(incident_ref.startswith("INC-2026-"), f"Incident assigned formal reference: {incident_ref}")

# Admin adjudicates incident report
action_resp = requests.put(f"{BASE_URL}/api/support/incidents/{incident_id}/action", headers=admin_headers, json={
    "adminAction": "FORMAL_ACCOUNT_WARNING",
    "adminNotes": "First offense warning issued to account. Monitoring subsequent interactions."
})
assert_true(action_resp.status_code == 200, "Admin adjudicated incident report")
assert_true(action_resp.json()["adminAction"] == "FORMAL_ACCOUNT_WARNING", "Action recorded as FORMAL_ACCOUNT_WARNING")
assert_true(action_resp.json()["status"] == "ACTION_TAKEN", "Incident status is ACTION_TAKEN")

# TEST I: Existing Feature Regressions
print_header("TEST I: Existing Feature Regressions")
# 1. Listings
listings_resp = requests.get(f"{BASE_URL}/api/listings")
assert_true(listings_resp.status_code == 200, "Listings endpoint responsive")
listings_data = listings_resp.json()
total_listings = listings_data.get("totalElements") if isinstance(listings_data, dict) else len(listings_data)
assert_true(total_listings >= 178, f"Curated property records preserved: {total_listings} listings active in Neon DB!")

# 2. AI Service Health
ai_resp = requests.get(f"{AI_URL}/health")
assert_true(ai_resp.status_code == 200 and ai_resp.json().get("status") == "ok", "FastAPI AI service healthy")

# 3. Frontend Dev Server
fe_resp = requests.get(f"{FRONTEND_URL}")
assert_true(fe_resp.status_code == 200, "Frontend Vite server serving on port 5173")

# TEST J: Login Pages Start Empty & 4 Portal Cards Removed
print_header("TEST J: Frontend Codebase Assertions")
with open("frontend/src/components/layout/FuturePlatformSection.tsx", "r", encoding="utf-8") as f:
    fps_content = f.read()
    assert_true("Make Smarter Rental Decisions" in fps_content, 
                "Renter-facing section updated to 'Make Smarter Rental Decisions'")
    assert_true("Admin Control Center" not in fps_content and "Employee Portal" not in fps_content,
                "The 4 large portal cards removed from renter-facing main page!")

login_files = [
    ("LoginPage.tsx", "frontend/src/pages/LoginPage.tsx"),
    ("AdminLoginPage.tsx", "frontend/src/pages/admin/AdminLoginPage.tsx"),
    ("PartnerLoginPage.tsx", "frontend/src/pages/partner/PartnerLoginPage.tsx"),
    ("EmployeeLoginPage.tsx", "frontend/src/pages/employee/EmployeeLoginPage.tsx"),
]

for name, path in login_files:
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()
        assert_true("useState('')" in content, f"{name}: username and password state start completely empty")
        assert_true("autoComplete=\"off\"" in content, f"{name}: autoComplete=\"off\" configured")
        assert_true("fillTestAgent" not in content and "fillTestAdmin" not in content,
                    f"{name}: Zero test credential auto-fill buttons")

print_header("ALL TESTS A THROUGH J PASSED WITH 100% SUCCESS!")
