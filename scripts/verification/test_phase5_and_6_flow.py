import urllib.request
import json

def api_call(url, data=None, headers=None, method=None):
    if headers is None:
        headers = {}
    if data is not None and isinstance(data, (dict, list)):
        data = json.dumps(data).encode('utf-8')
        headers['Content-Type'] = 'application/json'
    elif data is None and method in ("POST", "PUT"):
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

print("1. Admin Login...")
status, res = api_call("http://localhost:8080/api/auth/login", {"email": "admin@rentwise.in", "password": "Password123!"})
assert status == 200, f"Login failed: {res}"
admin_token = res["token"]
print("   Admin authenticated.")

print("2. Testing Employee / Verifier Listing Review Queue...")
status, queue_res = api_call("http://localhost:8080/api/admin/listings/review-queue", headers={"Authorization": f"Bearer {admin_token}"})
assert status == 200
print(f"   Review queue count: {len(queue_res.get('content', []))}")

print("3. Testing Employee Operations Partner Applications...")
status, partners = api_call("http://localhost:8080/api/admin/partners/pending", headers={"Authorization": f"Bearer {admin_token}"})
assert status == 200
print(f"   Pending partner orgs: {len(partners)}")

print("4. Testing Admin User Registry...")
status, users = api_call("http://localhost:8080/api/admin/users", headers={"Authorization": f"Bearer {admin_token}"})
assert status == 200
assert len(users) > 0
print(f"   Total registered users fetched: {len(users)}")

test_user = next((u for u in users if u["email"] == "testuser@rentwise.in"), None)
assert test_user is not None, "testuser@rentwise.in not found in user registry"
target_user_id = test_user["id"]
print(f"   Target user ID: {target_user_id}, Current roles: {test_user['roles']}")

print("5. Admin provisioning roles: adding ROLE_SUPPORT_AGENT and ROLE_PROPERTY_VERIFIER...")
new_roles = ["ROLE_RENTER", "ROLE_SUPPORT_AGENT", "ROLE_PROPERTY_VERIFIER"]
status, updated_user = api_call(f"http://localhost:8080/api/admin/users/{target_user_id}/roles", {"roles": new_roles}, {"Authorization": f"Bearer {admin_token}"}, method="PUT")
assert status == 200
print(f"   Updated roles for user: {updated_user['roles']}")
assert "ROLE_SUPPORT_AGENT" in updated_user["roles"]
assert "ROLE_PROPERTY_VERIFIER" in updated_user["roles"]

print("6. Testing Platform KPIs Analytics...")
status, kpis = api_call("http://localhost:8080/api/admin/analytics/kpis", headers={"Authorization": f"Bearer {admin_token}"})
assert status == 200
print(f"   KPIs: Total Listings: {kpis['totalListings']}, Active: {kpis['activeListings']}, Users: {kpis['totalUsers']}")

print("7. Testing Immutable Audit Log Explorer...")
status, audit_res = api_call("http://localhost:8080/api/admin/audit-logs", headers={"Authorization": f"Bearer {admin_token}"})
assert status == 200
logs = audit_res.get("content", [])
print(f"   Audit logs count: {len(logs)}")
role_log = next((l for l in logs if l.get("action") == "USER_ROLE_PROVISION"), None)
assert role_log is not None, "USER_ROLE_PROVISION audit log not found!"
print(f"   Verified Audit Log Entry: action={role_log['action']} entity={role_log['entityType']}#{role_log['entityId']} actor={role_log['actorEmail']}")

print("SUCCESS: Phase 5 and Phase 6 flows completely verified!")
