"use client";

import type {
  Booking,
  CounsellingSession,
  CrisisResource,
  Exercise,
  ExerciseCompletion,
  JournalEntry,
  Lang,
  OnboardingQuestion,
  OnboardingResponse,
  Payment,
  PaymentInitiateResponse,
  Professional,
  ProfessionalDetail,
  SlotsResponse,
  SupportTopic,
  TalkRequest,
  User,
} from "./types";

export const API_BASE = "/api/django";
const ACCESS_KEY = "sahara.access";
const REFRESH_KEY = "sahara.refresh";

export class ApiError extends Error {
  status: number;
  data: unknown;
  constructor(status: number, message: string, data?: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_KEY);
}

export function setTokens(access: string, refresh: string) {
  localStorage.setItem(ACCESS_KEY, access);
  localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

interface FetchOpts {
  method?: string;
  body?: unknown;
  auth?: boolean;
  params?: Record<string, string | undefined>;
  skipRefresh?: boolean;
}

function buildUrl(path: string, params?: FetchOpts["params"]) {
  const clean = path.replace(/\/+$/, "") || "/"; // avoid Next's trailing-slash 308
  const url = new URL(`${API_BASE}${clean}`, window.location.origin);
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== "") url.searchParams.set(k, v);
    }
  }
  return url.toString();
}

async function rawFetch(path: string, opts: FetchOpts = {}, accessToken?: string | null) {
  const headers: Record<string, string> = {};
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  if (accessToken) headers["Authorization"] = `Bearer ${accessToken}`;
  const res = await fetch(buildUrl(path, opts.params), {
    method: opts.method ?? "GET",
    headers,
    body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
  });
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  return { res, data };
}

function extractError(data: unknown, fallback: string): string {
  if (data && typeof data === "object") {
    const d = data as Record<string, unknown>;
    for (const key of ["detail", "error", "message"]) {
      if (typeof d[key] === "string") return d[key];
    }
    // DRF field errors: {field: ["msg"]}
    const first = Object.values(d)[0];
    if (Array.isArray(first) && typeof first[0] === "string") return first[0];
    if (typeof first === "string") return first;
  }
  return fallback;
}

/** Core request: attaches token, retries once after refreshing on 401. */
export async function api<T = unknown>(path: string, opts: FetchOpts = {}): Promise<T> {
  const useAuth = opts.auth !== false && getAccessToken() !== null;
  const { res, data } = await rawFetch(path, opts, useAuth ? getAccessToken() : null);

  if (res.status === 401 && useAuth && !opts.skipRefresh) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      const retry = await rawFetch(path, opts, getAccessToken());
      if (retry.res.ok) return retry.data as T;
      throw new ApiError(retry.res.status, extractError(retry.data, "Request failed"), retry.data);
    }
    clearTokens();
  }

  if (!res.ok) {
    throw new ApiError(res.status, extractError(data, `Request failed (${res.status})`), data);
  }
  return data as T;
}

async function tryRefresh(): Promise<boolean> {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  const { res, data } = await rawFetch("/auth/token/refresh/", {
    method: "POST",
    body: { refresh },
    auth: false,
    skipRefresh: true,
  });
  if (!res.ok) return false;
  const d = data as { access?: string };
  if (d.access) {
    localStorage.setItem(ACCESS_KEY, d.access);
    return true;
  }
  return false;
}

// ---------- helpers to unwrap DRF list shapes (array or {results}) ----------

function asList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object" && Array.isArray((data as { results?: T[] }).results)) {
    return (data as { results: T[] }).results;
  }
  return [];
}

// ---------- auth ----------

export async function login(email: string, password: string) {
  const data = await api<{ access: string; refresh: string; user?: User }>("/auth/token/", {
    method: "POST",
    body: { email, password },
    auth: false,
  });
  setTokens(data.access, data.refresh);
  const me = await api<User>("/auth/me/");
  return me;
}

export async function register(input: {
  email: string;
  phone: string;
  preferred_language: Lang;
  password: string;
}) {
  return api<User>("/auth/register/", { method: "POST", body: input, auth: false });
}

export async function fetchMe(): Promise<User> {
  return api<User>("/auth/me/");
}

export async function updateMe(patch: Partial<Pick<User, "phone" | "preferred_language">>) {
  return api<User>("/auth/me/", { method: "PATCH", body: patch });
}

export function logout() {
  clearTokens();
}

// ---------- onboarding ----------

export function getOnboardingQuestions() {
  return api<{ questions: OnboardingQuestion[] }>("/onboarding/questions/", { auth: false });
}

export function getOnboarding() {
  return api<OnboardingResponse>("/onboarding/");
}

export function submitOnboarding(patch: Partial<OnboardingResponse>) {
  return api<OnboardingResponse>("/onboarding/", { method: "PATCH", body: patch });
}

// ---------- professionals ----------

export function listProfessionals(params?: {
  speciality?: string;
  language?: string;
  search?: string;
}) {
  return api<unknown>("/professionals/", { params }).then((d) => asList<Professional>(d));
}

export function getProfessional(id: string | number) {
  return api<ProfessionalDetail>(`/professionals/${id}/`, { auth: false });
}

export function getSlots(id: string | number, date: string) {
  return api<SlotsResponse>(`/professionals/${id}/slots/`, { params: { date }, auth: false });
}

export function applyProfessional(body: Record<string, unknown>) {
  return api<Record<string, unknown>>("/professionals/apply/", { method: "POST", body });
}

export function getProfessionalApplication() {
  return api<{ verification_status: "pending" | "verified" | "rejected" | null }>(
    "/professionals/apply/",
  );
}

// ---------- bookings ----------

export function myBookings() {
  return api<unknown>("/bookings/").then((d) => asList<Booking>(d));
}

export function createBooking(body: {
  professional_id: number;
  start: string;
  session_type: string;
  notes?: string;
}) {
  return api<Booking>("/bookings/create/", { method: "POST", body });
}

export function cancelBooking(id: string) {
  return api<Booking>(`/bookings/${id}/cancel/`, { method: "POST" });
}

export function getCounsellingSession(bookingId: string) {
  return api<CounsellingSession>(`/counselling/${bookingId}/`);
}

// ---------- payments ----------

export function initiatePayment(body: { booking_id: string; provider: "esewa" | "khalti" }) {
  return api<PaymentInitiateResponse>("/payments/initiate/", { method: "POST", body });
}

export function getPayment(id: string) {
  return api<Payment>(`/payments/${id}/`);
}

// ---------- journal ----------

export function listJournal() {
  return api<unknown>("/journal/").then((d) => asList<JournalEntry>(d));
}

export function createJournal(body: { title: string; content: string; mood: string }) {
  return api<JournalEntry>("/journal/", { method: "POST", body });
}

export function updateJournal(
  id: string,
  body: Partial<{ title: string; content: string; mood: string }>,
) {
  return api<JournalEntry>(`/journal/${id}/`, { method: "PATCH", body });
}

export function deleteJournal(id: string) {
  return api<null>(`/journal/${id}/`, { method: "DELETE" });
}

// ---------- crisis ----------

export function crisisResources() {
  return api<unknown>("/crisis/resources/", { auth: false }).then((d) => asList<CrisisResource>(d));
}

// ---------- content ----------

export function listSupportTopics() {
  return api<unknown>("/support-topics/", { auth: false }).then((d) => asList<SupportTopic>(d));
}

export function listExercises() {
  return api<unknown>("/exercises/", { auth: false }).then((d) => asList<Exercise>(d));
}

export function listExerciseCompletions() {
  return api<unknown>("/exercise-completions/").then((d) => asList<ExerciseCompletion>(d));
}

export function createExerciseCompletion(body: { exercise: number; notes?: string }) {
  return api<ExerciseCompletion>("/exercise-completions/", { method: "POST", body });
}

export function listTalkRequests() {
  return api<unknown>("/talk-requests/").then((d) => asList<TalkRequest>(d));
}

export function createTalkRequest(body: { message: string; preferred_language: string }) {
  return api<TalkRequest>("/talk-requests/", { method: "POST", body });
}

// ---------- runtime mode ----------

export type Mode = "demo" | "live";

export async function getMode(): Promise<Mode> {
  try {
    const data = await api<{ mode: Mode }>("/__mode/", { auth: false, skipRefresh: true });
    return data.mode;
  } catch {
    return "live";
  }
}
