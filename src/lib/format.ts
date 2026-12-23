import type { Lang, Localized } from "./types";

/** Pick text from a backend LocalizedField {"en": "...", "ne": "..."} */
export function loc(field: Localized | null | undefined, lang: Lang): string {
  if (!field) return "";
  if (lang === "ne" && field.ne) return field.ne;
  return field.en ?? "";
}

const KTM_OFFSET_MIN = 345; // Asia/Kathmandu = UTC+5:45

/** Parse an ISO datetime string coming from the backend. */
function parseDate(iso: string): Date {
  return new Date(iso);
}

export function fmtDate(iso: string, lang: Lang = "en"): string {
  const d = parseDate(iso);
  return d.toLocaleDateString(lang === "ne" ? "ne-NP" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kathmandu",
  });
}

export function fmtTime(iso: string): string {
  const d = parseDate(iso);
  return d.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kathmandu",
  });
}

export function fmtDateTime(iso: string, lang: Lang = "en"): string {
  return `${fmtDate(iso, lang)}, ${fmtTime(iso)}`;
}

export function fmtPrice(rate: string | number): string {
  const n = typeof rate === "string" ? parseFloat(rate) : rate;
  return `NPR ${n.toLocaleString("en-IN")}`;
}

export function fmtDayLabel(dateISO: string): { weekday: string; day: string; month: string } {
  // accepts "YYYY-MM-DD" (parses as UTC) or a full ISO string
  const d = dateISO.length <= 10 ? new Date(`${dateISO}T00:00:00Z`) : new Date(dateISO);
  return {
    weekday: d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" }),
    day: d.toLocaleDateString("en-GB", { day: "numeric", timeZone: "UTC" }),
    month: d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }),
  };
}

/** Local date (Kathmandu) as YYYY-MM-DD, offset days from now. */
export function ktmDate(offsetDays = 0): string {
  const now = new Date(Date.now() + offsetDays * 86400000 + KTM_OFFSET_MIN * 60000);
  return now.toISOString().slice(0, 10);
}

export function isFuture(iso: string): boolean {
  return parseDate(iso).getTime() > Date.now();
}

/** "Today" / "Tomorrow", or null for any other day. */
export function relativeDay(iso: string): string | null {
  const today = ktmDate();
  const tomorrow = ktmDate(1);
  const that = new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Kathmandu" });
  if (that === today) return "Today";
  if (that === tomorrow) return "Tomorrow";
  return null;
}
