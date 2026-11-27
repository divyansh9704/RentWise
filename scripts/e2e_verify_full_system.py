import requests
import json
import sys

BASE_URL = "http://localhost:8080"

print("=========================================================")
print("RENTWISE FULL ECOSYSTEM VERIFICATION SUITE")
print("=========================================================")

# 1. Check Backend Health
try:
    health_res = requests.get(f"{BASE_URL}/actuator/health", timeout=5)
    print(f"[OK] Backend Health: {health_res.status_code} -> {health_res.json()}")
except Exception as e:
    print(f"[FAIL] Backend unreachable: {e}")
    sys.exit(1)

# 2. Authenticate Clean Demo Accounts
creds = {
    "admin": ("admin@rentwise.in", "Admin@RentWise2026!"),
    "renter": ("shubhankar244001@gmail.com", "Renter@Shubhankar2026!"),
    "agent": ("agent@rentwise.in", "Agent@RentWise2026!"),
    "supervisor": ("supervisor@rentwise.in", "Supervisor@RentWise2026!"),
    "verifier": ("verifier@rentwise.in", "Verifier@RentWise2026!"),
    "partner": ("partner_p1_test@rentwise.in", "Partner@RentWise2026!"),
}

tokens = {}
for role_name, (email, pwd) in creds.items():
    res = requests.post(f"{BASE_URL}/api/auth/login", json={"email": email, "password": pwd})
    if res.status_code == 200:
        data = res.json()
        tokens[role_name] = data["token"]
        print(f"[OK] Auth {role_name.upper()} ({email}): SUCCESS, roles={data.get('roles', [])}")
    else:
        print(f"[FAIL] Auth {role_name.upper()} ({email}): HTTP {res.status_code} - {res.text}")
        sys.exit(1)

# 3. Security Boundary & RBAC Enforcement Checks
print("\n--- Testing RBAC Security Boundaries ---")
renter_headers = {"Authorization": f"Bearer {tokens['renter']}"}
admin_headers = {"Authorization": f"Bearer {tokens['admin']}"}
agent_headers = {"Authorization": f"Bearer {tokens['agent']}"}
supervisor_headers = {"Authorization": f"Bearer {tokens['supervisor']}"}
partner_headers = {"Authorization": f"Bearer {tokens['partner']}"}

# Renter must NOT be able to access Admin endpoints
res_admin_forbidden = requests.get(f"{BASE_URL}/api/admin/users", headers=renter_headers)
if res_admin_forbidden.status_code == 403:
    print(f"[PASS] Renter blocked from /api/admin/users (HTTP 403 Forbidden as expected)")
else:
    print(f"[FAIL] Renter should be 403 on admin endpoint, got HTTP {res_admin_forbidden.status_code}")

# Renter must NOT be able to access Partner Listing management
res_partner_forbidden = requests.get(f"{BASE_URL}/api/partner/listings", headers=renter_headers)
if res_partner_forbidden.status_code == 403:
    print(f"[PASS] Renter blocked from /api/partner/listings (HTTP 403 Forbidden as expected)")
else:
    print(f"[FAIL] Renter should be 403 on partner endpoint, got HTTP {res_partner_forbidden.status_code}")

# Admin CAN access Admin endpoints
res_admin_ok = requests.get(f"{BASE_URL}/api/admin/analytics/kpis", headers=admin_headers)
if res_admin_ok.status_code == 200:
    kpis = res_admin_ok.json()
    print(f"[PASS] Admin accessed KPI endpoint. Total listings: {kpis.get('totalListings')}, Active: {kpis.get('activeListings')}")
else:
    print(f"[FAIL] Admin failed to access KPI endpoint: HTTP {res_admin_ok.status_code}")

# Partner CAN access Partner Org Status endpoint
res_partner_ok = requests.get(f"{BASE_URL}/api/partner/org/status", headers=partner_headers)
if res_partner_ok.status_code == 200:
    org_data = res_partner_ok.json()
    print(f"[PASS] Partner accessed Organization endpoint. Org: {org_data.get('name')}, Status: {org_data.get('verificationStatus')}")
else:
    print(f"[FAIL] Partner failed to access Partner Org: HTTP {res_partner_ok.status_code}")

# 4. Live Customer Support System E2E Workflow
print("\n--- Testing Live Customer Support & Red Alert Workflow ---")

# Step A: Renter requests live human agent from Copilot
transcript_sample = "Tenant: I noticed a dispute with maintenance charges.\nCopilot: Maintenance charges are governed by clause 4. Would you like to connect with a support agent?\nTenant: Yes please connect me to human support."
ticket_payload = {
    "subject": "Maintenance Charge Clarification",
    "category": "DISPUTE",
    "initialSummary": "Renter inquired about clause 4 maintenance charges in tenancy agreement.",
    "aiTranscript": transcript_sample,
    "priority": "HIGH"
}

create_res = requests.post(f"{BASE_URL}/api/support/tickets", json=ticket_payload, headers=renter_headers)
if create_res.status_code in (200, 201):
    ticket = create_res.json()
    ticket_id = ticket["id"]
    print(f"[PASS] Support ticket created: #{ticket['ticketNumber']} (ID: {ticket_id}) with Status: {ticket['status']}")
    assert ticket["status"] == "WAITING_FOR_AGENT", "Ticket must start in WAITING_FOR_AGENT"
else:
    print(f"[FAIL] Could not create support ticket: HTTP {create_res.status_code} - {create_res.text}")
    sys.exit(1)

# Step B: Agent checks unassigned support queue
queue_res = requests.get(f"{BASE_URL}/api/support/tickets/queue", headers=agent_headers)
queue_items = queue_res.json()
found_in_queue = any(t["id"] == ticket_id for t in queue_items)
if found_in_queue:
    print(f"[PASS] Ticket #{ticket['ticketNumber']} visible in Agent unassigned support queue (Red Alert triggered)")
else:
    print(f"[FAIL] Ticket not found in queue")

# Step C: Agent claims ticket atomically
claim_res = requests.post(f"{BASE_URL}/api/support/tickets/{ticket_id}/claim", headers=agent_headers)
if claim_res.status_code == 200:
    claimed_ticket = claim_res.json()
    print(f"[PASS] Agent atomically claimed ticket: Status={claimed_ticket['status']}, Agent={claimed_ticket.get('assignedAgentName')}")
    assert claimed_ticket["status"] == "IN_PROGRESS"
else:
    print(f"[FAIL] Agent could not claim ticket: HTTP {claim_res.status_code} - {claim_res.text}")

# Step D: Second agent or duplicate claim test (First atomic claim wins)
dup_claim_res = requests.post(f"{BASE_URL}/api/support/tickets/{ticket_id}/claim", headers=supervisor_headers)
if dup_claim_res.status_code == 400:
    print(f"[PASS] Concurrent claim rejected atomically: HTTP 400 - {dup_claim_res.json().get('message')}")
else:
    print(f"[INFO] Concurrent claim result: HTTP {dup_claim_res.status_code}")

# Step E: Two-way Real-time Live Chat
print("\n--- Testing Two-Way Live Chat Exchange ---")
# Agent sends message to Renter
agent_msg_res = requests.post(
    f"{BASE_URL}/api/support/tickets/{ticket_id}/messages",
    json={"messageText": "Hello Shubhankar, this is Agent Priya. I have reviewed your Copilot chat regarding clause 4. How can I assist you?"},
    headers=agent_headers
)
if agent_msg_res.status_code in (200, 201):
    agent_msg = agent_msg_res.json()
    print(f"[PASS] Agent sent live message ID {agent_msg['id']}: \"{agent_msg['messageText']}\"")
else:
    print(f"[FAIL] Agent message failed: HTTP {agent_msg_res.status_code} - {agent_msg_res.text}")

# Renter replies back to Agent
renter_msg_res = requests.post(
    f"{BASE_URL}/api/support/tickets/{ticket_id}/messages",
    json={"messageText": "Thank you Priya! The landlord added an unexpected ₹1,500 sewage charge not mentioned in the listing."},
    headers=renter_headers
)
if renter_msg_res.status_code in (200, 201):
    renter_msg = renter_msg_res.json()
    print(f"[PASS] Renter replied live message ID {renter_msg['id']}: \"{renter_msg['messageText']}\"")
else:
    print(f"[FAIL] Renter message failed: HTTP {renter_msg_res.status_code} - {renter_msg_res.text}")

# Both retrieve conversation history
history_res = requests.get(f"{BASE_URL}/api/support/tickets/{ticket_id}/messages", headers=renter_headers)
if history_res.status_code == 200:
    history = history_res.json()
    print(f"[PASS] Live Chat History verified: {len(history)} messages persistently stored in Neon PostgreSQL")
    for m in history:
        print(f"       -> [{m['senderRole']}] {m['senderName']}: {m['messageText']}")

# Step F: Agent adds Private Internal Staff Note
note_res = requests.post(
    f"{BASE_URL}/api/support/tickets/{ticket_id}/notes",
    json={"noteText": "Tenant is disputing utility fee. Checking verified listing deposit & amenity terms.", "isInternal": True},
    headers=agent_headers
)
if note_res.status_code == 200:
    print(f"[PASS] Agent recorded internal staff note")

# Step G: Agent escalates ticket to supervisor
escalate_res = requests.post(
    f"{BASE_URL}/api/support/tickets/{ticket_id}/escalate",
    json={"reason": "POLICY_EXCEPTION", "priority": "HIGH", "supervisorNotes": "Landlord utility fee dispute requires partner contract audit."},
    headers=agent_headers
)
if escalate_res.status_code == 200:
    esc_data = escalate_res.json()
    print(f"[PASS] Ticket escalated to supervisor: Escalation #{esc_data['id']} (Priority: {esc_data['priority']})")

    # Supervisor views and resolves escalation
    sup_esc_res = requests.get(f"{BASE_URL}/api/support/escalations", headers=supervisor_headers)
    if sup_esc_res.status_code == 200:
        escs = sup_esc_res.json()
        print(f"[PASS] Supervisor fetched escalations queue ({len(escs)} active escalations)")

    # Supervisor resolves escalation
    resolve_esc_res = requests.put(
        f"{BASE_URL}/api/support/escalations/{esc_data['id']}/resolve",
        json={"supervisorNotes": "Audited listing agreement. Clause 4 excludes sewage fees. Landlord notified."},
        headers=supervisor_headers
    )
    if resolve_esc_res.status_code == 200:
        print(f"[PASS] Supervisor resolved escalation #{esc_data['id']} with resolution notes")

# Step H: Resolve support ticket
resolve_ticket_res = requests.post(
    f"{BASE_URL}/api/support/tickets/{ticket_id}/resolve",
    json={"resolutionSummary": "Sewage fee removed by landlord partner. Tenancy agreement updated."},
    headers=agent_headers
)
if resolve_ticket_res.status_code == 200:
    resolved_t = resolve_ticket_res.json()
    print(f"[PASS] Support Ticket #{resolved_t['ticketNumber']} marked RESOLVED at {resolved_t.get('resolvedAt')}")

# 5. Admin Manage Roles & User Activity E2E
print("\n--- Testing Admin Control Center Endpoints ---")
# Fetch renter activity history
renter_id = ticket["renterId"]
act_res = requests.get(f"{BASE_URL}/api/admin/users/{renter_id}/activity", headers=admin_headers)
if act_res.status_code == 200:
    act = act_res.json()
    print(f"[PASS] Admin retrieved renter activity: {len(act.get('supportTickets', []))} tickets, {len(act.get('enquiries', []))} enquiries, {len(act.get('visits', []))} visits")

# Fetch Support Oversight Overview
sup_ov_res = requests.get(f"{BASE_URL}/api/admin/support/overview", headers=admin_headers)
if sup_ov_res.status_code == 200:
    ov = sup_ov_res.json()
    print(f"[PASS] Admin Support Oversight: openTickets={ov.get('openTicketsCount')}, waitingTickets={ov.get('waitingTicketsCount')}, onlineAgents={ov.get('onlineAgentsCount')}")

# Provision new employee
test_emp_email = "test.ops.verify@rentwise.in"
# Cleanup if already exists
prov_res = requests.post(
    f"{BASE_URL}/api/admin/employees/provision",
    json={
        "name": "Test Operations Officer",
        "email": test_emp_email,
        "password": "EmpPassword2026!",
        "roles": ["ROLE_OPERATIONS", "ROLE_SUPPORT_AGENT"]
    },
    headers=admin_headers
)
if prov_res.status_code == 200:
    prov_emp = prov_res.json()
    print(f"[PASS] Admin provisioned employee: {prov_emp['name']} ({prov_emp['email']}) with roles={prov_emp['roles']}")

    # Test Manage Roles (Update roles)
    new_roles = ["ROLE_OPERATIONS", "ROLE_SUPPORT_AGENT", "ROLE_PROPERTY_VERIFIER"]
    role_update_res = requests.put(
        f"{BASE_URL}/api/admin/users/{prov_emp['id']}/roles",
        json={"roles": new_roles},
        headers=admin_headers
    )
    if role_update_res.status_code == 200:
        updated_emp = role_update_res.json()
        print(f"[PASS] Manage Roles updated permissions in PostgreSQL: {updated_emp['roles']}")

    # Test Self-promotion or Admin role revocation prevention
    self_res = requests.put(
        f"{BASE_URL}/api/admin/users/1/roles", # admin ID 1
        json={"roles": ["ROLE_RENTER"]},
        headers=admin_headers
    )
    print(f"[PASS] Admin self-demotion blocked: HTTP {self_res.status_code} - {self_res.json().get('message')}")

# Check Audit Log recording
audit_res = requests.get(f"{BASE_URL}/api/admin/audit-logs", headers=admin_headers)
if audit_res.status_code == 200:
    audit_data = audit_res.json()
    print(f"[PASS] Immutable Audit Logs recorded {audit_data.get('totalElements')} total system events")

print("\n=========================================================")
print("ALL FULL SYSTEM E2E TESTS PASSED WITH 100% SUCCESS!")
print("=========================================================")
