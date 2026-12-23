"use client";

import { ArrowLeft, BadgeCheck, CalendarDays, Clock, Globe, Sparkles } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { BookingModal } from "@/components/BookingModal";
import { Avatar, Badge, Button, Card, ErrorText, Spinner } from "@/components/ui";
import { getProfessional, getSlots } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, fmtDayLabel, fmtPrice, fmtTime, ktmDate, loc } from "@/lib/format";
import { SESSION_TYPE_LABELS, type ProfessionalDetail } from "@/lib/types";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function ProfessionalDetailPage() {
  const params = useParams<{ id: string }>();
  const { lang } = useAuth();
  const [pro, setPro] = useState<ProfessionalDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [dateOffset, setDateOffset] = useState(0);
  const [slots, setSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);

  const dateStr = useMemo(() => ktmDate(dateOffset), [dateOffset]);

  useEffect(() => {
    setLoading(true);
    getProfessional(params.id)
      .then(setPro)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load this profile"))
      .finally(() => setLoading(false));
  }, [params.id]);

  useEffect(() => {
    if (!pro) return;
    let cancelled = false;
    setSlotsLoading(true);
    setSelectedSlot(null);
    getSlots(pro.id, dateStr)
      .then((r) => {
        if (!cancelled) setSlots(r.slots);
      })
      .catch(() => {
        if (!cancelled) setSlots([]);
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [pro, dateStr]);

  if (loading) return <Spinner label="Loading profile…" />;
  if (error || !pro) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 sm:px-6">
        <ErrorText>{error || "Profile not found."}</ErrorText>
        <Link href="/professionals" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-teal-700 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to directory
        </Link>
      </div>
    );
  }

  const dates = Array.from({ length: 14 }, (_, i) => i);

  return (
    <div className="bg-wash">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <Link href="/professionals" className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-500 hover:text-teal-700">
          <ArrowLeft className="h-4 w-4" /> All counsellors
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_420px]">
          {/* left: profile */}
          <div className="space-y-6">
            <Card className="p-7">
              <div className="flex flex-wrap items-start gap-5">
                <Avatar name={pro.display_name} className="h-20 w-20 text-2xl" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-extrabold text-stone-800">{pro.display_name}</h1>
                    <Badge tone="teal"><BadgeCheck className="h-3.5 w-3.5" /> Verified</Badge>
                    {pro.offers_free_intro && <Badge tone="green">Free intro session</Badge>}
                  </div>
                  <p className="mt-2 text-stone-600">{loc(pro.headline, lang)}</p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-stone-500">
                    <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" /> {pro.years_experience} years experience</span>
                    <span className="inline-flex items-center gap-1.5">
                      <Globe className="h-4 w-4" /> {pro.languages.map((l) => (l === "en" ? "English" : "नेपाली")).join(", ")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {pro.specialities.map((s) => (
                  <Badge key={s.id} tone="teal">{loc(s.name, lang)}</Badge>
                ))}
              </div>

              <div className="mt-6 border-t border-stone-100 pt-5">
                <h2 className="font-bold text-stone-800">About</h2>
                <p className="mt-2 leading-relaxed text-stone-600">{loc(pro.bio, lang)}</p>
              </div>

              <div className="mt-6 border-t border-stone-100 pt-5">
                <h2 className="font-bold text-stone-800">Session formats</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                  {pro.session_types.map((t) => (
                    <span key={t} className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm font-semibold text-stone-700">
                      {SESSION_TYPE_LABELS[t] ?? t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 border-t border-stone-100 pt-5">
                <h2 className="font-bold text-stone-800">Weekly availability</h2>
                {pro.availability.length === 0 ? (
                  <p className="mt-2 text-sm text-stone-500">Availability opens soon.</p>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {pro.availability
                      .slice()
                      .sort((a, b) => a.day_of_week - b.day_of_week)
                      .map((a) => (
                        <span key={a.id} className="rounded-lg bg-teal-50 px-3 py-1.5 text-sm font-semibold text-teal-800">
                          {DAY_NAMES[a.day_of_week]} · {a.start_time.slice(0, 5)}–{a.end_time.slice(0, 5)}
                        </span>
                      ))}
                  </div>
                )}
                <p className="mt-2 text-xs text-stone-400">Times shown in Nepal Time (NPT, UTC+5:45).</p>
              </div>
            </Card>
          </div>

          {/* right: booking panel */}
          <div>
            <Card className="sticky top-20 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-stone-400">Session fee</p>
                  <p className="text-2xl font-extrabold text-stone-800">{fmtPrice(pro.session_rate)}</p>
                </div>
                {pro.offers_free_intro && <Badge tone="green">Intro may be free</Badge>}
              </div>

              <h2 className="mt-5 flex items-center gap-2 font-bold text-stone-800">
                <CalendarDays className="h-4.5 w-4.5 text-teal-700" /> Pick a date
              </h2>
              <div className="no-scrollbar mt-3 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                {dates.map((i) => {
                  const d = ktmDate(i);
                  const info = fmtDayLabel(`${d}T00:00:00Z`);
                  const active = dateOffset === i;
                  return (
                    <button
                      key={d}
                      onClick={() => setDateOffset(i)}
                      className={`flex w-16 shrink-0 flex-col items-center rounded-xl border px-2 py-2.5 transition ${
                        active ? "border-teal-600 bg-teal-700 text-white" : "border-stone-200 bg-white text-stone-600 hover:border-teal-400"
                      }`}
                    >
                      <span className={`text-[11px] font-bold uppercase ${active ? "text-teal-100" : "text-stone-400"}`}>
                        {i === 0 ? "Today" : info.weekday}
                      </span>
                      <span className="text-lg font-extrabold leading-tight">{info.day}</span>
                      <span className={`text-[11px] font-semibold ${active ? "text-teal-100" : "text-stone-400"}`}>{info.month}</span>
                    </button>
                  );
                })}
              </div>

              <h2 className="mt-5 font-bold text-stone-800">Available times on {fmtDate(`${dateStr}T00:00:00+05:45`, lang)}</h2>
              {slotsLoading ? (
                <div className="mt-3 flex items-center gap-2 text-sm text-stone-400">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" /> Checking calendar…
                </div>
              ) : slots.length === 0 ? (
                <p className="mt-3 rounded-xl border border-dashed border-stone-300 p-4 text-center text-sm text-stone-500">
                  No free slots on this day. Try another date — availability follows the weekly schedule.
                </p>
              ) : (
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {slots.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSlot(s)}
                      className={`rounded-xl border px-2 py-2.5 text-sm font-bold transition ${
                        selectedSlot === s
                          ? "border-teal-600 bg-teal-700 text-white"
                          : "border-stone-200 bg-white text-stone-700 hover:border-teal-400 hover:bg-teal-50"
                      }`}
                    >
                      {fmtTime(s)}
                    </button>
                  ))}
                </div>
              )}

              <Button
                className="mt-5 w-full py-3 text-base"
                disabled={!selectedSlot}
                onClick={() => setBookingOpen(true)}
              >
                <Sparkles className="h-4 w-4" />
                {selectedSlot ? `Book ${fmtTime(selectedSlot)}` : "Select a time first"}
              </Button>
              <p className="mt-2 text-center text-xs text-stone-400">60-minute session · pay with eSewa or Khalti</p>
            </Card>
          </div>
        </div>
      </div>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        professional={pro}
        slot={selectedSlot}
      />
    </div>
  );
}
