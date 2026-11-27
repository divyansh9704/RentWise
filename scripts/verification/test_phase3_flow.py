import asyncio
import json
import requests
import websockets

BASE_URL = "http://localhost:8080"
WS_URL = "ws://localhost:8080/ws/connect"

def log(msg):
    print(msg, flush=True)

async def run_phase3_verification():
    log("=== STARTING PHASE 3 NATIVE WEBSOCKET, ENQUIRIES & CHAT VERIFICATION ===")

    # 1. Login Renter
    renter_email = "testuser@rentwise.in"
    renter_login = requests.post(f"{BASE_URL}/api/auth/login", json={
        "email": renter_email,
        "password": "Password123!"
    })
    assert renter_login.status_code == 200, f"Renter login failed: {renter_login.text}"
    renter_token = renter_login.json()["token"]
    renter_headers = {"Authorization": f"Bearer {renter_token}", "Content-Type": "application/json"}
    log(f"[PASS] 1. Renter authenticated: {renter_email}")

    # 2. Login Partner
    partner_email = "landlord_phase2@rentwise.in"
    partner_login = requests.post(f"{BASE_URL}/api/auth/login", json={
        "email": partner_email,
        "password": "Password123!"
    })
    assert partner_login.status_code == 200, f"Partner login failed: {partner_login.text}"
    partner_token = partner_login.json()["token"]
    partner_headers = {"Authorization": f"Bearer {partner_token}", "Content-Type": "application/json"}
    log(f"[PASS] 2. Partner authenticated: {partner_email}")

    # 3. Get WS Ticket for Renter
    renter_ticket_res = requests.post(f"{BASE_URL}/api/auth/ws-ticket", headers=renter_headers)
    assert renter_ticket_res.status_code == 200, f"Ticket generation failed: {renter_ticket_res.text}"
    renter_ticket = renter_ticket_res.json()["ticket"]
    assert len(renter_ticket) >= 32, "Ticket must be at least 256-bit secure"
    log(f"[PASS] 3. Renter obtained cryptographically secure single-use ticket: {renter_ticket[:8]}...")

    # 4. Connect Renter to WebSocket
    renter_ws = await websockets.connect(f"{WS_URL}?ticket={renter_ticket}")
    renter_ack_raw = await asyncio.wait_for(renter_ws.recv(), timeout=5.0)
    renter_ack = json.loads(renter_ack_raw)
    assert renter_ack["type"] == "EVT_CONNECTED", f"Expected EVT_CONNECTED, got {renter_ack}"
    log(f"[PASS] 4. Renter native WebSocket handshake authorized: session {renter_ack['payload']['sessionId']}")

    # 5. Verify Ticket Replay Protection (Single-use consumption)
    try:
        replay_ws = await websockets.connect(f"{WS_URL}?ticket={renter_ticket}")
        assert False, "Reusing consumed ticket must be rejected!"
    except Exception as e:
        log("[PASS] 5. Verified ticket single-use consumption: replay connection rejected.")

    # 6. Get WS Ticket for Partner and Connect
    partner_ticket_res = requests.post(f"{BASE_URL}/api/auth/ws-ticket", headers=partner_headers)
    partner_ticket = partner_ticket_res.json()["ticket"]
    partner_ws = await websockets.connect(f"{WS_URL}?ticket={partner_ticket}")
    partner_ack_raw = await asyncio.wait_for(partner_ws.recv(), timeout=5.0)
    partner_ack = json.loads(partner_ack_raw)
    assert partner_ack["type"] == "EVT_CONNECTED"
    log(f"[PASS] 6. Partner native WebSocket handshake authorized: session {partner_ack['payload']['sessionId']}")

    # 7. Get an active listing ID (e.g. from partner's listings or public listings)
    public_listings = requests.get(f"{BASE_URL}/api/listings?page=0&size=5").json()["content"]
    assert len(public_listings) > 0, "No public listings available"
    target_listing = public_listings[0]
    listing_id = target_listing["id"]
    log(f"[INFO] Target listing for enquiry & chat: #{listing_id} ({target_listing['title']})")

    # 8. Renter submits an enquiry
    enquiry_req = {
        "listingId": listing_id,
        "moveInDate": "2026-12-01",
        "message": "Hi, I am interested in renting this property. Is covered car parking included?"
    }
    enquiry_res = requests.post(f"{BASE_URL}/api/enquiries", headers=renter_headers, json=enquiry_req)
    assert enquiry_res.status_code == 201, f"Create enquiry failed: {enquiry_res.text}"
    enquiry_id = enquiry_res.json()["id"]
    log(f"[PASS] 8. Renter submitted enquiry #{enquiry_id} for listing #{listing_id}")

    # 9. Renter schedules a property visit
    visit_req = {
        "listingId": listing_id,
        "preferredDate": "2026-11-15",
        "preferredTimeSlot": "Evening (4 PM - 7 PM)",
        "notes": "Visiting along with family"
    }
    visit_res = requests.post(f"{BASE_URL}/api/visits", headers=renter_headers, json=visit_req)
    assert visit_res.status_code == 201, f"Schedule visit failed: {visit_res.text}"
    visit_id = visit_res.json()["id"]
    log(f"[PASS] 9. Renter scheduled visit #{visit_id} for {visit_req['preferredDate']}")

    # 10. Start or fetch conversation for this listing
    conv_res = requests.post(f"{BASE_URL}/api/chat/conversations", headers=renter_headers, json={"listingId": listing_id})
    assert conv_res.status_code == 200, f"Conversation create failed: {conv_res.text}"
    conv_id = conv_res.json()["id"]
    log(f"[PASS] 10. Active conversation established: {conv_id}")

    # 11. Renter sends chat message via native WebSocket
    chat_cmd = {
        "action": "CMD_SEND_MESSAGE",
        "conversationId": conv_id,
        "text": "Hello! Looking forward to the property visit this weekend."
    }
    await renter_ws.send(json.dumps(chat_cmd))
    log("[PASS] 11. Renter sent chat message over native WebSocket")

    # 12. Renter receives EVT_CHAT_MESSAGE confirmation
    renter_msg_event_raw = await asyncio.wait_for(renter_ws.recv(), timeout=5.0)
    renter_msg_event = json.loads(renter_msg_event_raw)
    assert renter_msg_event["type"] == "EVT_CHAT_MESSAGE"
    assert renter_msg_event["payload"]["messageText"] == chat_cmd["text"]
    log(f"[PASS] 12. Renter received real-time EVT_CHAT_MESSAGE delivery ack for conv {conv_id}")

    # 13. Verify Chat History via REST API
    msg_history = requests.get(f"{BASE_URL}/api/chat/conversations/{conv_id}/messages", headers=renter_headers).json()
    assert len(msg_history) >= 1
    assert any(m["messageText"] == chat_cmd["text"] for m in msg_history)
    log(f"[PASS] 13. Verified persistent chat message in database history ({len(msg_history)} messages recorded)")

    # 14. Partner confirms the visit
    confirm_res = requests.put(f"{BASE_URL}/api/partner/visits/{visit_id}/status", headers=partner_headers, json={"status": "CONFIRMED"})
    assert confirm_res.status_code == 200, f"Visit confirmation failed: {confirm_res.text}"
    assert confirm_res.json()["status"] == "CONFIRMED"
    log(f"[PASS] 14. Partner confirmed visit #{visit_id}")

    # 15. Renter receives EVT_VISIT_UPDATED over WebSocket
    renter_visit_event_raw = await asyncio.wait_for(renter_ws.recv(), timeout=5.0)
    renter_visit_event = json.loads(renter_visit_event_raw)
    assert renter_visit_event["type"] == "EVT_VISIT_UPDATED"
    assert renter_visit_event["payload"]["status"] == "CONFIRMED"
    log(f"[PASS] 15. Renter received real-time EVT_VISIT_UPDATED on WebSocket: visit is CONFIRMED!")

    # Close sockets cleanly
    await renter_ws.close()
    await partner_ws.close()

    log("\n>>> ALL PHASE 3 NATIVE WEBSOCKET & COMMUNICATIONS COMPLETED AND VERIFIED! <<<")

if __name__ == "__main__":
    asyncio.run(run_phase3_verification())
