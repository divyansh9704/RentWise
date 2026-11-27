import urllib.request
import json

def api_call(url, data=None, headers=None, method=None):
    if headers is None: headers = {}
    if data is not None and isinstance(data, (dict, list)):
        data = json.dumps(data).encode('utf-8')
        headers['Content-Type'] = 'application/json'
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            body = resp.read().decode('utf-8')
            return resp.status, json.loads(body) if body else {}
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8')
        return e.code, json.loads(body) if body else {}

# 1. Login as admin
_, admin_res = api_call("http://localhost:8080/api/auth/login", {"email": "admin@rentwise.in", "password": "Password123!"})
admin_token = admin_res["token"]

# 2. Register agent@rentwise.in if not exists
status, reg_res = api_call("http://localhost:8080/api/auth/register", {
    "name": "Pooja Sharma (Support Specialist)",
    "email": "agent@rentwise.in",
    "password": "Password123!"
})
print("Register agent status:", status)

# 3. Get user id for agent@rentwise.in
_, users = api_call("http://localhost:8080/api/admin/users", headers={"Authorization": f"Bearer {admin_token}"})
agent_user = next((u for u in users if u["email"] == "agent@rentwise.in"), None)

if agent_user:
    agent_id = agent_user["id"]
    # 4. Provision ROLE_SUPPORT_AGENT, ROLE_SUPPORT_SUPERVISOR
    roles_status, updated = api_call(
        f"http://localhost:8080/api/admin/users/{agent_id}/roles",
        {"roles": ["ROLE_SUPPORT_AGENT", "ROLE_SUPPORT_SUPERVISOR", "ROLE_RENTER"]},
        headers={"Authorization": f"Bearer {admin_token}"},
        method="PUT"
    )
    print("Provisioned agent roles:", roles_status, updated.get("roles"))
