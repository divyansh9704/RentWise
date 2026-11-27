import requests
import json
import sys

def log(msg):
    print(msg, flush=True)

BASE_URL = "http://localhost:8080"

def run_phase2_verification():
    log("=== STARTING PHASE 2 END-TO-END VERIFICATION ===")

    # 1. Admin login
    admin_login = requests.post(f"{BASE_URL}/api/auth/login", json={
        "email": "admin@rentwise.in",
        "password": "Password123!"
    })
    assert admin_login.status_code == 200, f"Admin login failed: {admin_login.text}"
    admin_token = admin_login.json()["token"]
    admin_headers = {"Authorization": f"Bearer {admin_token}", "Content-Type": "application/json"}
    log("[PASS] 1. Admin authenticated successfully.")

    # 2. Register a verified partner user & org for test
    partner_email = "landlord_phase2@rentwise.in"
    reg_user = requests.post(f"{BASE_URL}/api/auth/register", json={
        "name": "Phase2 Landlord",
        "email": partner_email,
        "password": "Password123!"
    })
    # If already exists, login
    if reg_user.status_code != 200:
        login_partner = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": partner_email,
            "password": "Password123!"
        })
        partner_token = login_partner.json()["token"]
    else:
        partner_token = reg_user.json()["token"]

    partner_headers = {"Authorization": f"Bearer {partner_token}", "Content-Type": "application/json"}
    log(f"[PASS] 2. Partner user authenticated: {partner_email}")

    # 3. Check or create partner organization
    org_status = requests.get(f"{BASE_URL}/api/partner/org/status", headers=partner_headers)
    if org_status.status_code == 204 or org_status.text == "":
        reg_org = requests.post(f"{BASE_URL}/api/partner/register-org", headers=partner_headers, json={
            "name": "Bengaluru Prime Living",
            "businessType": "AGENCY",
            "gstPan": "29AAAAA0000A1Z5",
            "operatingCities": "Bengaluru, Pune",
            "contactPhone": "+91 98888 77777",
            "contactEmail": partner_email
        })
        assert reg_org.status_code == 201, f"Partner org registration failed: {reg_org.text}"
        org_id = reg_org.json()["id"]
        log(f"[PASS] 3. Partner organization registered with ID: {org_id} (PENDING_APPROVAL)")
    else:
        org_id = org_status.json()["id"]
        log(f"[INFO] Partner organization already exists with ID: {org_id}, status: {org_status.json().get('verificationStatus')}")

    # 4. Admin approves partner organization
    approve_org = requests.post(f"{BASE_URL}/api/admin/partners/{org_id}/approve", headers=admin_headers, json={
        "adminNotes": "Verified via Phase 2 automation"
    })
    assert approve_org.status_code == 200, f"Admin approve partner failed: {approve_org.text}"
    log(f"[PASS] 4. Admin approved partner organization {org_id}. Status: {approve_org.json().get('verificationStatus')}")

    # Refresh partner token by logging in again so user details reflect partner role
    login_partner = requests.post(f"{BASE_URL}/api/auth/login", json={
        "email": partner_email,
        "password": "Password123!"
    })
    partner_token = login_partner.json()["token"]
    partner_headers = {"Authorization": f"Bearer {partner_token}", "Content-Type": "application/json"}

    # 5. Get current public listing count
    pub_before = requests.get(f"{BASE_URL}/api/listings?page=0&size=10").json()
    total_public_before = pub_before["totalElements"]
    log(f"[INFO] Current active public listings count: {total_public_before}")

    # 6. Partner creates a DRAFT listing
    new_listing_payload = {
        "title": "Sunlit 2BHK Near Sony Signal Koramangala",
        "description": "High-speed optical fiber, power backup, covered parking, close to 100ft road restaurants.",
        "address": "80 Feet Rd, 4th Block, Koramangala",
        "neighbourhood": "Koramangala",
        "price": 32000,
        "depositAmount": 64000,
        "bedrooms": 2,
        "bathrooms": 2,
        "sqft": 950,
        "type": "RENTAL",
        "latitude": 12.9352,
        "longitude": 77.6245,
        "imageUrl": "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80",
        "roomType": "ENTIRE_APARTMENT",
        "foodIncluded": False,
        "internetIncluded": True,
        "amenities": "Power Backup, Lift, Security, Parking, Wi-Fi"
    }

    create_res = requests.post(f"{BASE_URL}/api/partner/listings", headers=partner_headers, json=new_listing_payload)
    if create_res.status_code != 201:
        log(f"[ERROR] Create listing returned {create_res.status_code}: {create_res.text}")
    assert create_res.status_code == 201, f"Create listing failed: {create_res.status_code} - {create_res.text}"
    listing_id = create_res.json()["id"]
    status_initial = create_res.json()["publicationStatus"]
    assert status_initial == "DRAFT", f"Expected DRAFT, got {status_initial}"
    log(f"[PASS] 6. Partner created listing #{listing_id} in DRAFT status.")

    # 7. Check public listings: DRAFT must NOT appear
    pub_after_draft = requests.get(f"{BASE_URL}/api/listings?page=0&size=10").json()
    assert pub_after_draft["totalElements"] == total_public_before, "DRAFT listing leaked into public search!"
    log("[PASS] 7. Verified DRAFT listing is not visible in public search.")

    # 8. Partner submits listing for review
    submit_res = requests.post(f"{BASE_URL}/api/partner/listings/{listing_id}/submit", headers=partner_headers)
    assert submit_res.status_code == 200, f"Submit for review failed: {submit_res.text}"
    assert submit_res.json()["publicationStatus"] == "IN_REVIEW"
    log(f"[PASS] 8. Partner submitted listing #{listing_id} for review (IN_REVIEW).")

    # 9. Verify public search: IN_REVIEW must NOT appear
    pub_after_submit = requests.get(f"{BASE_URL}/api/listings?page=0&size=10").json()
    assert pub_after_submit["totalElements"] == total_public_before, "IN_REVIEW listing leaked into public search!"
    log("[PASS] 9. Verified IN_REVIEW listing is not visible in public search.")

    # 10. Admin views review queue
    review_queue = requests.get(f"{BASE_URL}/api/admin/listings/review-queue", headers=admin_headers)
    assert review_queue.status_code == 200, f"Admin review queue failed: {review_queue.text}"
    in_queue = any(l["id"] == listing_id for l in review_queue.json()["content"])
    assert in_queue, f"Listing #{listing_id} not found in admin review queue"
    log(f"[PASS] 10. Admin verified listing #{listing_id} is present in review queue.")

    # 11. Admin approves the listing
    approve_res = requests.post(f"{BASE_URL}/api/admin/listings/{listing_id}/approve", headers=admin_headers)
    assert approve_res.status_code == 200, f"Admin approve listing failed: {approve_res.text}"
    assert approve_res.json()["publicationStatus"] == "ACTIVE"
    log(f"[PASS] 11. Admin approved listing #{listing_id}. Status is now ACTIVE.")

    # 12. Verify public search NOW shows the active listing
    pub_final = requests.get(f"{BASE_URL}/api/listings?page=0&size=10").json()
    assert pub_final["totalElements"] == total_public_before + 1, "Approved listing did not appear in public search!"
    log(f"[PASS] 12. Verified approved listing #{listing_id} is now ACTIVE in public search! (Count: {pub_final['totalElements']})")

    log("\n>>> ALL PHASE 2 REQUIREMENTS COMPLETED AND VERIFIED SUCCESSFULLY! <<<")

if __name__ == "__main__":
    run_phase2_verification()
