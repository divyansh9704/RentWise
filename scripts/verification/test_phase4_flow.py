import urllib.request
import json

def api_call(url, data=None, headers=None, method=None):
    if headers is None:
        headers = {}
    if data is not None and isinstance(data, dict):
        data = json.dumps(data).encode('utf-8')
        headers['Content-Type'] = 'application/json'
    elif data is None and method == "POST":
        data = b""
        headers['Content-Type'] = 'application/json'
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            body = resp.read().decode('utf-8')
            return resp.status, json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8')
        return e.code, json.loads(body) if body else {}

print("1. Authenticating as renter (testuser@rentwise.in)...")
status, res = api_call("http://localhost:8080/api/auth/login", {"email": "testuser@rentwise.in", "password": "Password123!"})
assert status == 200, f"Login failed: {res}"
renter_token = res["token"]
print("   Renter logged in successfully.")

print("2. Authenticating as admin/supervisor (admin@rentwise.in)...")
status, res = api_call("http://localhost:8080/api/auth/login", {"email": "admin@rentwise.in", "password": "Password123!"})
assert status == 200, f"Admin login failed: {res}"
admin_token = res["token"]
print("   Admin logged in successfully.")

print("3. Renter creating support ticket from Copilot...")
create_payload = {
    "subject": "Dispute over security deposit deduction clause",
    "category": "DISPUTE",
    "initialSummary": "Copilot analysis flagged non-refundable clause in lease agreement draft. Requesting human legal/support advisor assistance."
}
status, ticket = api_call("http://localhost:8080/api/support/tickets", create_payload, {"Authorization": f"Bearer {renter_token}"}, method="POST")
print(f"   Status: {status}, Ticket: {ticket.get('ticketNumber')}, Status: {ticket.get('status')}")
assert status in (200, 201)
assert ticket["status"] == "WAITING_FOR_AGENT"
assert "TICK-2026-" in ticket["ticketNumber"]
ticket_id = ticket["id"]

print("4. Admin fetching support queue...")
status, queue = api_call("http://localhost:8080/api/support/tickets/queue", headers={"Authorization": f"Bearer {admin_token}"})
assert status == 200
found = any(t["id"] == ticket_id for t in queue)
print(f"   Queue size: {len(queue)}, Target ticket in queue: {found}")
assert found

print("5. Admin claiming ticket atomically...")
status, claimed = api_call(f"http://localhost:8080/api/support/tickets/{ticket_id}/claim", headers={"Authorization": f"Bearer {admin_token}"}, method="POST")
print(f"   Claim status: {status}, Ticket status: {claimed.get('status')}, Agent: {claimed.get('assignedAgentName')}")
assert status == 200
assert claimed["status"] == "IN_PROGRESS"

print("6. Simulating second agent trying to claim the same ticket (atomic conflict test)...")
# Attempting claim again should return 409 Conflict
status, conflict_res = api_call(f"http://localhost:8080/api/support/tickets/{ticket_id}/claim", headers={"Authorization": f"Bearer {admin_token}"}, method="POST")
print(f"   Second claim status: {status} (Expected 409 Conflict)")
assert status == 409

print("7. Adding internal support note...")
note_payload = {
    "noteText": "Contacted partner representative regarding deposit clause compliance with Model Tenancy Act.",
    "isInternal": True
}
status, note = api_call(f"http://localhost:8080/api/support/tickets/{ticket_id}/notes", note_payload, {"Authorization": f"Bearer {admin_token}"}, method="POST")
print(f"   Note status: {status}, Note: {note.get('noteText')}")
assert status in (200, 201)

print("8. Fetching notes for ticket...")
status, notes = api_call(f"http://localhost:8080/api/support/tickets/{ticket_id}/notes", headers={"Authorization": f"Bearer {admin_token}"})
assert status == 200
assert len(notes) >= 1
print(f"   Notes count: {len(notes)}")

print("9. Resolving ticket...")
status, resolved = api_call(f"http://localhost:8080/api/support/tickets/{ticket_id}/resolve", headers={"Authorization": f"Bearer {admin_token}"}, method="POST")
print(f"   Resolve status: {status}, Final ticket status: {resolved.get('status')}")
assert status == 200
assert resolved["status"] == "RESOLVED"

print("SUCCESS: Phase 4 backend verified flawlessly!")
