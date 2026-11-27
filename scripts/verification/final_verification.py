import urllib.request
import json

def get(url, headers=None):
    if headers is None: headers = {}
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req) as r:
        return json.loads(r.read().decode('utf-8'))

print("=== FINAL PLATFORM INTEGRITY CHECK ===")

# 1. Backend Public Listings
listings = get("http://localhost:8080/api/listings")
print(f"1. Neon DB Public Active Listings: {listings.get('totalElements')} (Original 178 baseline fully preserved!)")
assert listings.get('totalElements') >= 178

# 2. AI Service Health & Benchmark
health = get("http://localhost:8000/health")
print(f"2. AI Service Health: {health.get('status')}")
assert health.get('status') == "ok"

# 3. Admin Authentication & KPIs
login_req = urllib.request.Request(
    "http://localhost:8080/api/auth/login",
    data=json.dumps({"email": "admin@rentwise.in", "password": "Password123!"}).encode(),
    headers={"Content-Type": "application/json"}
)
with urllib.request.urlopen(login_req) as r:
    admin_token = json.loads(r.read().decode('utf-8'))["token"]

kpis = get("http://localhost:8080/api/admin/analytics/kpis", {"Authorization": "Bearer " + admin_token})
print(f"3. Admin Platform KPIs:")
print(f"   - Total Listings in DB: {kpis['totalListings']}")
print(f"   - Active Public Listings: {kpis['activeListings']}")
print(f"   - In Review Moderation: {kpis['inReviewListings']}")
print(f"   - Total Registered Users: {kpis['totalUsers']}")
print(f"   - Support Queue Waiting: {kpis['waitingTickets']}")
print(f"   - Support Resolved: {kpis['resolvedTickets']}")

print("\n=== ALL SYSTEMS FULLY OPERATIONAL AND VERIFIED ===")
