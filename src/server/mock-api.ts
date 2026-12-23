// Demo-mode request handler: implements the DRF API surface in-memory
// so the frontend is fully interactive when the Django backend is offline.

import {
  bid,
  createDemoUser,
  crisisResources,
  demoUsers,
  exercises,
  getDemoUser,
  hoursLater,
  iso,
  jid,
  onboardingQuestions,
  professionals,
  RECOMMENDATIONS,
  specialities,
  supportTopics,
  type DemoUser,
} from "./mock-data";
import type { Booking, JournalEntry, ProfessionalDetail } from "@/lib/types";

export interface MockRequest {
  method: string;
  path: string; // e.g. /professionals/1/slots/
  params: URLSearchParams;
  body: Record<string, unknown> | null;
  authHeader: string | null;
}

export interface MockResponse {
  status: number;
  json: unknown;
}

const ok = (json: unknown = {}): MockResponse => ({ status: 200, json });
const err = (status: number, detail: unknown): MockResponse => ({ status, json: { detail } });

function completeExpiredBookings(bookings: Booking[]) {
  const now = Date.now();
  for (const booking of bookings) {
    if (
      ["confirmed", "in_progress"].includes(booking.status) &&
      new Date(booking.end).getTime() <= now
    ) {
      booking.status = "completed";
    }
  }
}

// ---------- fake JWT ----------

function b64url(input: string): string {
  return btoa(unescape(encodeURIComponent(input)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function issueToken(email: string): string {
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = b64url(
    JSON.stringify({ sub: email, email, exp: Math.floor(Date.now() / 1000) + 86400 * 7 }),
  );
  return `${header}.${payload}.demo-signature`;
}

function userFromAuth(header: string | null): DemoUser | undefined {
  if (!header?.startsWith("Bearer ")) return undefined;
  return demoUserFromToken(header.slice(7));
}

function demoUserFromToken(token: string): DemoUser | undefined {
  try {
    const payload = JSON.parse(decodeURIComponent(escape(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")))));
    if (payload.exp * 1000 < Date.now()) return undefined;
    return getDemoUser(String(payload.email));
  } catch {
    return undefined;
  }
}

// ---------- slots (mirrors professionals/services.py) ----------

function ktmOffsetMs(): number {
  return 345 * 60000;
}

function slotsForProfessional(prof: ProfessionalDetail, dateStr: string): string[] {
  const [y, m, d] = dateStr.split("-").map(Number);
  const calendarDay = new Date(Date.UTC(y, m - 1, d));
  const weekday = (calendarDay.getUTCDay() + 6) % 7; // 0=Mon
  // UTC instant whose UTC wall-clock equals KTM wall-clock for that day start
  const dayStartUtc = new Date(Date.UTC(y, m - 1, d, 0, 0) - ktmOffsetMs());
  const booked = new Set(
    demoUserBookings()
      .filter((b) => ["pending_payment", "confirmed", "in_progress"].includes(b.status))
      .map((b) => new Date(b.start).toISOString()),
  );
  const slots: string[] = [];
  const nowUtc = Date.now();
  for (const w of prof.availability.filter((a) => a.day_of_week === weekday)) {
    const [sh, sm] = w.start_time.split(":").map(Number);
    const [eh] = w.end_time.split(":").map(Number);
    let t = new Date(dayStartUtc.getTime() + (sh * 60 + sm) * 60000);
    const end = new Date(dayStartUtc.getTime() + eh * 60 * 60000);
    while (t.getTime() + 3600000 <= end.getTime()) {
      const key = t.toISOString();
      if (t.getTime() > nowUtc && !booked.has(key)) {
        // express the instant as Kathmandu wall-clock on the KTM calendar date
        const wall = new Date(t.getTime() + ktmOffsetMs());
        const hh = String(wall.getUTCHours()).padStart(2, "0");
        const mm = String(wall.getUTCMinutes()).padStart(2, "0");
        slots.push(`${dateStr}T${hh}:${mm}:00+05:45`);
      }
      t = new Date(t.getTime() + 3600000);
    }
  }
  return slots.sort();
}

function demoUserBookings(): Booking[] {
  const all: Booking[] = [];
  for (const u of demoUsers.values()) all.push(...u.bookings);
  return all;
}

// ---------- pro list shape ----------

function proList(p: ProfessionalDetail) {
  return {
    id: p.id,
    display_name: p.display_name,
    photo: p.photo,
    headline: p.headline,
    specialities: p.specialities,
    languages: p.languages,
    years_experience: p.years_experience,
    session_rate: p.session_rate,
    offers_free_intro: p.offers_free_intro,
    session_types: p.session_types,
  };
}

// ---------- main handler ----------

export function handleMock(req: MockRequest): MockResponse {
  const { method, path, params, body } = req;
  const seg = path.split("/").filter(Boolean);
  const me = userFromAuth(req.authHeader);

  // mode probe
  if (path === "/__mode/") return ok({ mode: "demo" });

  // ----- auth -----
  if (path === "/auth/token/" && method === "POST") {
    const email = String(body?.email ?? "").toLowerCase().trim();
    const u = getDemoUser(email);
    if (!u || u.password !== body?.password) return err(401, "No active account found with the given credentials");
    return ok({ access: issueToken(u.user.email), refresh: issueToken(`r-${u.user.email}`) });
  }
  if (path === "/auth/token/refresh/" && method === "POST") {
    // the refresh token was issued as issueToken(`r-${email}`)
    const refresh = String(req.body?.refresh ?? "");
    let user: DemoUser | undefined;
    try {
      const payload = JSON.parse(
        decodeURIComponent(escape(atob(refresh.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")))),
      );
      user = getDemoUser(String(payload.email ?? "").replace(/^r-/, ""));
    } catch {
      user = undefined;
    }
    if (!user) return err(401, "Invalid or expired refresh token");
    return ok({ access: issueToken(user.user.email) });
  }
  if (path === "/auth/register/" && method === "POST") {
    const email = String(body?.email ?? "").toLowerCase().trim();
    if (!email || !String(body?.email ?? "").includes("@")) return err(400, { email: ["Enter a valid email address."] });
    if (getDemoUser(email)) return err(400, { email: ["A user with that email already exists."] });
    const password = String(body?.password ?? "");
    if (password.length < 8) return err(400, { password: ["This password is too short. It must contain at least 8 characters."] });
    const u = createDemoUser(email, password, String(body?.phone ?? ""), (body?.preferred_language as "en" | "ne") ?? "en");
    return ok(u.user);
  }
  if (path === "/auth/me/") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    if (method === "PATCH") {
      if (body?.phone !== undefined) me.user.phone = String(body.phone);
      if (body?.preferred_language !== undefined) me.user.preferred_language = body.preferred_language as "en" | "ne";
    }
    return ok(me.user);
  }

  // ----- onboarding -----
  if (path === "/onboarding/questions/" && method === "GET") return ok({ questions: onboardingQuestions });
  if (path === "/onboarding/") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    if (method === "GET") {
      return ok(me.onboarding ?? { primary_need: "", relationship_status: "", concerns: [], preferred_professional_gender: "", budget: "" });
    }
    if (method === "PATCH") {
      me.onboarding = {
        primary_need: String(body?.primary_need ?? me.onboarding?.primary_need ?? ""),
        relationship_status: String(body?.relationship_status ?? me.onboarding?.relationship_status ?? ""),
        concerns: Array.isArray(body?.concerns) ? (body.concerns as string[]) : me.onboarding?.concerns ?? [],
        preferred_professional_gender: String(body?.preferred_professional_gender ?? me.onboarding?.preferred_professional_gender ?? ""),
        budget: String(body?.budget ?? me.onboarding?.budget ?? "any"),
      };
      me.user.is_onboarded = true;
      return ok({ ...me.onboarding, recommended_sections: RECOMMENDATIONS[me.onboarding.primary_need] ?? RECOMMENDATIONS["not_sure"] });
    }
  }

  // ----- professionals -----
  if (path === "/professionals/" && method === "GET") {
    let list = professionals.map((p) => p.profile);
    const spec = params.get("speciality");
    if (spec) list = list.filter((p) => p.specialities.some((s) => s.slug === spec));
    const lang = params.get("language");
    if (lang) list = list.filter((p) => p.languages.includes(lang));
    const search = params.get("search")?.toLowerCase();
    if (search) {
      list = list.filter(
        (p) =>
          p.display_name.toLowerCase().includes(search) ||
          p.headline.en.toLowerCase().includes(search) ||
          p.specialities.some((s) => s.name.en.toLowerCase().includes(search)),
      );
    }
    return ok(list.map(proList));
  }
  if (seg[0] === "professionals" && seg[1] && !seg[2] && method === "GET") {
    const p = professionals.find((x) => x.profile.id === Number(seg[1]));
    if (!p) return err(404, "Not found.");
    return ok(p.profile);
  }
  if (seg[0] === "professionals" && seg[1] && seg[2] === "slots" && method === "GET") {
    const p = professionals.find((x) => x.profile.id === Number(seg[1]));
    if (!p) return err(404, "Not found.");
    const date = params.get("date");
    if (!date) return err(400, "Use ?date=YYYY-MM-DD");
    return ok({ date, slots: slotsForProfessional(p.profile, date) });
  }
  if (path === "/professionals/apply/" && method === "GET") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    return ok({
      verification_status: me.professionalApplication?.verification_status ?? null,
    });
  }
  if (path === "/professionals/apply/" && method === "POST") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    if (me.professionalApplication) {
      return err(400, "You already have a professional application.");
    }
    const display = String(body?.display_name ?? "").trim();
    if (!display) return err(400, { display_name: ["This field is required."] });
    me.professionalApplication = { verification_status: "pending" };
    return ok({ id: 999, display_name: display, verification_status: "pending" });
  }

  // ----- bookings -----
  if (path === "/bookings/" && method === "GET") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    completeExpiredBookings(me.bookings);
    return ok(me.bookings);
  }
  if (path === "/bookings/create/" && method === "POST") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    const proId = Number(body?.professional_id);
    const p = professionals.find((x) => x.profile.id === proId);
    if (!p) return err(400, { professional_id: ["Not found."] });
    const startISO = String(body?.start ?? "");
    const start = new Date(startISO);
    if (!startISO || isNaN(start.getTime())) return err(400, "Invalid start datetime.");
    if (start.getTime() <= Date.now()) return err(400, "Start time must be in the future.");
    // check slot validity against availability
    const dateStr = startISO.slice(0, 10);
    const valid = slotsForProfessional(p.profile, dateStr).includes(startISO);
    if (!valid) return err(400, "Selected time is not available.");
    const booking: Booking = {
      id: bid(),
      professional: { id: p.profile.id, display_name: p.profile.display_name, session_rate: p.profile.session_rate },
      start: start.toISOString(),
      end: new Date(start.getTime() + 3600000).toISOString(),
      session_type: (String(body?.session_type ?? "video") as Booking["session_type"]),
      status: "pending_payment",
      amount: p.profile.session_rate,
      notes: String(body?.notes ?? ""),
      created_at: iso(new Date()),
    };
    me.bookings.unshift(booking);
    return ok(booking);
  }
  if (seg[0] === "bookings" && seg[2] === "cancel" && method === "POST") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    const b = me.bookings.find((x) => x.id === seg[1]);
    if (!b) return err(404, "Not found.");
    if (["completed", "cancelled"].includes(b.status)) return err(400, "This booking can no longer be cancelled.");
    b.status = "cancelled";
    return ok(b);
  }
  if (seg[0] === "counselling" && seg[1] && method === "GET") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    completeExpiredBookings(me.bookings);
    const b = me.bookings.find((x) => x.id === seg[1]);
    if (!b) return err(404, "Not found.");
    if (!["confirmed", "in_progress"].includes(b.status)) {
      return err(409, "Booking is not confirmed.");
    }
    return ok({ booking: b.id, meeting_url: `https://meet.jit.si/sahara-${b.id.slice(0, 8)}`, started_at: null, ended_at: null });
  }

  // ----- payments -----
  if (path === "/payments/initiate/" && method === "POST") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    const bookingId = String(body?.booking_id ?? "");
    const provider = String(body?.provider ?? "");
    if (!["esewa", "khalti"].includes(provider)) return err(400, "provider must be 'esewa' or 'khalti'.");
    const b = me.bookings.find((x) => x.id === bookingId);
    if (!b) return err(404, "Not found.");
    if (b.status !== "pending_payment") return err(400, "This booking is not awaiting payment.");
    const paymentId = `pay-${crypto.randomUUID().slice(0, 12)}`;
    me.payments.push({ id: paymentId, booking: b.id, provider, amount: b.amount, status: "initiated", created_at: iso(new Date()) });
    // Demo: send the user to the in-app payment status page, which simulates the gateway.
    return ok({ payment_id: paymentId, provider, form_url: `/payments/${paymentId}?demo=1`, fields: {} });
  }
  if (seg[0] === "payments" && seg[1] && !seg[2]) {
    if (!me) return err(401, "Authentication credentials were not provided.");
    const p = me.payments.find((x) => x.id === seg[1]);
    if (!p) return err(404, "Not found.");
    return ok(p);
  }
  if (seg[0] === "payments" && seg[2] === "confirm" && method === "POST") {
    // demo-only endpoint used by the simulated gateway page
    if (!me) return err(401, "Authentication credentials were not provided.");
    const p = me.payments.find((x) => x.id === seg[1]);
    if (!p) return err(404, "Not found.");
    p.status = "completed";
    const b = me.bookings.find((x) => x.id === p.booking);
    if (b) b.status = "confirmed";
    return ok(p);
  }

  // ----- journal -----
  if (path === "/journal/" && method === "GET") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    return ok(me.journal);
  }
  if (path === "/journal/" && method === "POST") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    const content = String(body?.content ?? "").trim();
    if (!content) return err(400, { content: ["This field is required."] });
    const now = iso(new Date());
    const entry: JournalEntry = {
      id: jid(),
      title: String(body?.title ?? ""),
      content,
      mood: String(body?.mood ?? "") as JournalEntry["mood"],
      created_at: now,
      updated_at: now,
    };
    me.journal.unshift(entry);
    return ok(entry);
  }
  if (seg[0] === "journal" && seg[1] && !seg[2]) {
    if (!me) return err(401, "Authentication credentials were not provided.");
    const entry = me.journal.find((x) => x.id === seg[1]);
    if (!entry) return err(404, "Not found.");
    if (method === "GET") return ok(entry);
    if (method === "PATCH") {
      if (body?.title !== undefined) entry.title = String(body.title);
      if (body?.content !== undefined) entry.content = String(body.content);
      if (body?.mood !== undefined) entry.mood = String(body.mood) as JournalEntry["mood"];
      entry.updated_at = iso(new Date());
      return ok(entry);
    }
    if (method === "DELETE") {
      me.journal = me.journal.filter((x) => x.id !== seg[1]);
      return { status: 204, json: null };
    }
  }

  // ----- crisis -----
  if (path === "/crisis/resources/" && method === "GET") return ok(crisisResources);

  // ----- content -----
  if (path === "/support-topics/" && method === "GET") {
    const section = params.get("section");
    const list = section ? supportTopics.filter((t) => t.section === section) : supportTopics;
    return ok(list);
  }
  if (path === "/exercises/" && method === "GET") {
    if (!me) return ok(exercises.map((e) => ({ ...e, completions_count: 0 })));
    return ok(exercises.map((e) => ({ ...e, completions_count: me.completions.filter((c) => c.exercise === e.id).length })));
  }
  if (path === "/exercise-completions/" && method === "GET") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    return ok(me.completions);
  }
  if (path === "/exercise-completions/" && method === "POST") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    const exerciseId = Number(body?.exercise);
    if (!exercises.some((e) => e.id === exerciseId)) return err(400, { exercise: ["Invalid exercise."] });
    const c = {
      id: Math.floor(Math.random() * 100000),
      exercise: exerciseId,
      notes: String(body?.notes ?? ""),
      created_at: iso(new Date()),
    };
    me.completions.unshift(c);
    return ok(c);
  }
  if (path === "/talk-requests/" && method === "GET") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    return ok(me.talkRequests);
  }
  if (path === "/talk-requests/" && method === "POST") {
    if (!me) return err(401, "Authentication credentials were not provided.");
    const tr = {
      id: Math.floor(Math.random() * 100000),
      message: String(body?.message ?? ""),
      preferred_language: String(body?.preferred_language ?? "en"),
      status: "pending" as const,
      created_at: iso(new Date()),
    };
    me.talkRequests.unshift(tr);
    return ok(tr);
  }

  return err(404, `Demo mode: no handler for ${method} ${path}`);
}
