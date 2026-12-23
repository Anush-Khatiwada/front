#!/usr/bin/env python3
"""End-to-end functional test for the Sahara frontend API surface (demo mode).

Covers: registration -> login -> token refresh -> onboarding -> slot lookup ->
booking -> payment initiate/confirm -> counselling session (meeting URL) ->
journal CRUD -> talk request -> profile update.
"""

import json
import sys
import urllib.request
import urllib.error
from datetime import datetime, timedelta

BASE = "http://localhost:3000/api/django"
EMAIL = "e2e.tester@example.com"
PASSWORD = "Test@12345"

passed, failed = 0, 0


def call(method, path, body=None, token=None, expect=200):
    """Single request; returns (status, json). Prints pass/fail vs expectation."""
    global passed, failed
    # mirror the frontend: it always strips trailing slashes (buildUrl in lib/api.ts)
    path = path.rstrip("/") or "/"
    url = BASE + path
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    if body is not None:
        req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    try:
        with urllib.request.urlopen(req) as res:
            status, raw = res.status, res.read().decode()
    except urllib.error.HTTPError as e:
        status, raw = e.code, e.read().decode()
    try:
        parsed = json.loads(raw) if raw else None
    except json.JSONDecodeError:
        parsed = raw
    ok = status == expect
    passed, failed = passed + ok, failed + (not ok)
    mark = "PASS" if ok else "FAIL"
    print(f"[{mark}] {method:6s} {path:55s} -> {status} (expected {expect})")
    if not ok:
        print(f"       body: {str(parsed)[:300]}")
    return status, parsed


print("=" * 78)
print("A. REGISTRATION & AUTH")
print("=" * 78)

s, u = call("POST", "/auth/register/", {
    "email": EMAIL, "phone": "+9779800000001",
    "preferred_language": "en", "password": PASSWORD,
})
assert s == 200, "registration failed, aborting"
print(f"       new user: id={u['id'][:8]}… is_onboarded={u['is_onboarded']} role={u['role']}")

call("POST", "/auth/register/", {
    "email": EMAIL, "phone": "", "preferred_language": "en", "password": PASSWORD,
}, expect=400)  # duplicate email

call("POST", "/auth/register/", {
    "email": "shortpw@example.com", "phone": "", "preferred_language": "en", "password": "short",
}, expect=400)  # short password

s, t = call("POST", "/auth/token/", {"email": EMAIL, "password": PASSWORD})
access, refresh = t["access"], t["refresh"]
s_bad, _ = call("POST", "/auth/token/", {"email": EMAIL, "password": "wrong"}, expect=401)

s, me = call("GET", "/auth/me/", token=access)
assert s == 200

s, r = call("POST", "/auth/token/refresh/", {"refresh": refresh})
assert s == 200, "token refresh failed"
s, me2 = call("GET", "/auth/me/", token=r["access"])
print(f"       refreshed access works: email={me2.get('email')}")
assert s == 200 and me2.get("email") == EMAIL, "refreshed token broken"

print()
print("=" * 78)
print("B. ONBOARDING")
print("=" * 78)

s, q = call("GET", "/onboarding/questions/")
print(f"       {len(q['questions'])} questions")
s, ob = call("PATCH", "/onboarding/", {
    "primary_need": "stress", "relationship_status": "single",
    "preferred_professional_gender": "any", "budget": "800-1500",
}, token=access)
print(f"       recommendations: {ob.get('recommended_sections')}")
s, me3 = call("GET", "/auth/me/", token=access)
print(f"       is_onboarded after PATCH: {me3['is_onboarded']}")
assert me3["is_onboarded"] is True

print()
print("=" * 78)
print("C. PROFESSIONALS, SLOTS & BOOKING")
print("=" * 78)

s, pros = call("GET", "/professionals/")
print(f"       {len(pros)} professionals listed")

slot = None
for offset in range(1, 8):
    date = (datetime.now() + timedelta(days=offset)).strftime("%Y-%m-%d")
    s, sl = call("GET", f"/professionals/1/slots/?date={date}")
    if sl["slots"]:
        slot = sl["slots"][0]
        print(f"       first slot on {date}: {slot}")
        break
assert slot, "no slots found in the next week, aborting"

s, b = call("POST", "/bookings/create/", {
    "professional_id": 1, "start": slot, "session_type": "video", "notes": "E2E test booking",
}, token=access)
print(f"       booking id={b['id'][:8]}… status={b['status']} amount={b['amount']}")
assert b["status"] == "pending_payment"

booking_id = b["id"]
call("POST", "/bookings/create/", {
    "professional_id": 1, "start": slot, "session_type": "video",
}, token=access, expect=400)  # double-booking the same slot

call("POST", "/bookings/create/", {
    "professional_id": 1, "start": "2020-01-01T10:00:00+05:45", "session_type": "video",
}, token=access, expect=400)  # past time rejected

call("POST", "/bookings/create/", {
    "professional_id": 9999, "start": slot, "session_type": "video",
}, token=access, expect=400)  # unknown professional rejected

call("GET", "/bookings/", token=access)

print()
print("=" * 78)
print("D. PAYMENT (demo gateway)")
print("=" * 78)

s, p = call("POST", "/payments/initiate/", {"booking_id": booking_id, "provider": "esewa"}, token=access)
print(f"       payment id={p['payment_id']} form_url={p['form_url']}")
assert p["form_url"].startswith("/payments/")

call("POST", "/payments/initiate/", {"booking_id": booking_id, "provider": "paypal"}, token=access, expect=400)

s, pay = call("GET", f"/payments/{p['payment_id']}/", token=access)
print(f"       status before confirm: {pay['status']}")
assert pay["status"] == "initiated"

s, pay2 = call("POST", f"/payments/{p['payment_id']}/confirm/", token=access)
print(f"       status after confirm:  {pay2['status']}")
assert pay2["status"] == "completed"

s, b2 = call("GET", "/bookings/", token=access)
mine = [x for x in b2 if x["id"] == booking_id]
print(f"       booking status after payment: {mine[0]['status']}")
assert mine[0]["status"] == "confirmed"

call("POST", "/payments/initiate/", {"booking_id": booking_id, "provider": "esewa"}, token=access, expect=400)

print()
print("=" * 78)
print("E. SESSION ROOM (Zoom / meeting link)")
print("=" * 78)

s, sess = call("GET", f"/counselling/{booking_id}/", token=access)
print(f"       meeting_url: {sess['meeting_url']}")
assert sess["meeting_url"].startswith("http")

print()
print("=" * 78)
print("F. JOURNAL, TALK REQUESTS & PROFILE")
print("=" * 78)

s, j = call("POST", "/journal/", {"title": "E2E entry", "content": "Testing the journal.", "mood": "good"}, token=access)
s, j2 = call("PATCH", f"/journal/{j['id']}/", {"content": "Edited by E2E test."}, token=access)
assert j2["content"] == "Edited by E2E test."
call("DELETE", f"/journal/{j['id']}/", token=access, expect=204)
call("GET", "/journal/", token=access)

s, tr = call("POST", "/talk-requests/", {"message": "Just need to vent.", "preferred_language": "en"}, token=access)
assert tr["status"] == "pending"

s, up = call("PATCH", "/auth/me/", {"phone": "+9779800000002", "preferred_language": "ne"}, token=access)
print(f"       profile updated: phone={up['phone']} lang={up['preferred_language']}")
assert up["phone"] == "+9779800000002"

print()
print("=" * 78)
print(f"RESULT: {passed} passed, {failed} failed")
print("=" * 78)
sys.exit(1 if failed else 0)
