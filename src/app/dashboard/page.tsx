"use client";

import { ArrowRight, CalendarCheck, CheckCircle2, NotebookPen, Plus, Sprout, Video } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { RequireAuth } from "@/components/RequireAuth";
import { Badge, Button, Card, Spinner, StatCard } from "@/components/ui";
import { listJournal, myBookings } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, fmtPrice, fmtTime, isFuture, loc } from "@/lib/format";
import { MOODS, SESSION_TYPE_LABELS, type Booking, type JournalEntry } from "@/lib/types";

function Dashboard() {
  const { user, lang } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([myBookings(), listJournal()])
      .then(([b, j]) => {
        setBookings(b);
        setEntries(j);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const nextEnd = bookings
      .filter((b) => ["confirmed", "in_progress"].includes(b.status))
      .map((b) => new Date(b.end).getTime())
      .filter((end) => end > Date.now())
      .sort((a, b) => a - b)[0];
    if (nextEnd === undefined) return;

    const timer = window.setTimeout(() => {
      myBookings().then(setBookings).catch(() => {});
    }, nextEnd - Date.now() + 250);
    return () => window.clearTimeout(timer);
  }, [bookings]);

  if (loading) return <Spinner label="Loading your dashboard…" />;

  const upcoming = bookings
    .filter((b) => isFuture(b.end) && ["confirmed", "pending_payment", "in_progress"].includes(b.status))
    .sort((a, b) => a.start.localeCompare(b.start));
  const next = upcoming[0];
  const moodMap = new Map(MOODS.map((m) => [m.value, m]));
  const recentMoods = entries.slice(0, 7);

  const firstName = user?.email.split("@")[0];

  return (
    <div className="bg-wash min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">
              {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kathmandu" })}
            </p>
            <h1 className="mt-2 text-3xl text-stone-900 sm:text-4xl">
              Hello, <span className="capitalize">{firstName}</span>
            </h1>
            <p className="mt-2 text-stone-500">One step at a time is still progress.</p>
          </div>
          <Link href="/professionals">
            <Button><Plus className="h-4 w-4" /> Book a session</Button>
          </Link>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          <StatCard icon={<CalendarCheck className="h-5 w-5" />} label="Upcoming sessions" value={upcoming.length} tone="teal" />
          <StatCard icon={<NotebookPen className="h-5 w-5" />} label="Journal entries" value={entries.length} tone="violet" />
          <StatCard
            icon={<CheckCircle2 className="h-5 w-5" />}
            label="Sessions completed"
            value={bookings.filter((b) => b.status === "completed").length}
            tone="emerald"
          />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
          {/* next session */}
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-bold text-stone-800">
                <CalendarCheck className="h-4.5 w-4.5 text-teal-700" /> Your next session
              </h2>
              {next && (
                <Badge tone={next.status === "confirmed" ? "teal" : "amber"}>
                  {next.status === "confirmed" ? "Confirmed" : "Pending payment"}
                </Badge>
              )}
            </div>
            {next ? (
              <div className="mt-4 rounded-xl bg-teal-50 p-5">
                <p className="text-lg font-extrabold text-teal-900">{next.professional.display_name}</p>
                <p className="mt-1 text-sm font-semibold text-teal-800">
                  {fmtDate(next.start, lang)} · {fmtTime(next.start)}–{fmtTime(next.end)} NPT
                </p>
                <p className="mt-1 text-sm text-teal-700">
                  {SESSION_TYPE_LABELS[next.session_type] ?? next.session_type} · {fmtPrice(next.amount)}
                </p>
                {next.status === "confirmed" ? (
                  <Link href="/bookings" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">
                    <Video className="h-4 w-4" /> Session details &amp; join
                  </Link>
                ) : (
                  <Link href="/bookings" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-600">
                    Complete payment
                  </Link>
                )}
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-stone-300 p-6 text-center">
                <p className="text-sm text-stone-500">Nothing scheduled yet.</p>
                <Link href="/professionals" className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:underline">
                  Find a counsellor <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
            {upcoming.length > 1 && (
              <p className="mt-4 text-sm text-stone-500">
                + {upcoming.length - 1} more upcoming.{" "}
                <Link href="/bookings" className="font-semibold text-teal-700 hover:underline">See all sessions</Link>
              </p>
            )}
          </Card>

          {/* quick actions */}
          <Card className="p-6">
            <h2 className="font-bold text-stone-800">Quick actions</h2>
            <div className="mt-4 space-y-3">
              <Link href="/journal" className="flex items-center gap-3 rounded-xl border border-stone-200 p-3.5 transition hover:border-teal-400 hover:shadow-sm">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600"><NotebookPen className="h-5 w-5" /></span>
                <span className="flex-1">
                  <span className="block text-sm font-bold text-stone-800">Write in your journal</span>
                  <span className="block text-xs text-stone-500">Private, encrypted at rest</span>
                </span>
                <ArrowRight className="h-4 w-4 text-stone-300" />
              </Link>
              <Link href="/support?tab=exercises" className="flex items-center gap-3 rounded-xl border border-stone-200 p-3.5 transition hover:border-teal-400 hover:shadow-sm">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-600"><Sprout className="h-5 w-5" /></span>
                <span className="flex-1">
                  <span className="block text-sm font-bold text-stone-800">Try a guided exercise</span>
                  <span className="block text-xs text-stone-500">Communication, self-care &amp; more</span>
                </span>
                <ArrowRight className="h-4 w-4 text-stone-300" />
              </Link>
              <Link href="/talk" className="flex items-center gap-3 rounded-xl border border-stone-200 p-3.5 transition hover:border-teal-400 hover:shadow-sm">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><ArrowRight className="h-5 w-5" /></span>
                <span className="flex-1">
                  <span className="block text-sm font-bold text-stone-800">Just want to talk to someone?</span>
                  <span className="block text-xs text-stone-500">Request a listener — no booking needed</span>
                </span>
                <ArrowRight className="h-4 w-4 text-stone-300" />
              </Link>
            </div>
          </Card>

          {/* mood snapshot */}
          <Card className="p-6 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-stone-800">Mood snapshot</h2>
              <Link href="/journal" className="text-sm font-semibold text-teal-700 hover:underline">Open journal</Link>
            </div>
            {recentMoods.length === 0 ? (
              <p className="mt-3 text-sm text-stone-500">Write your first journal entry with a mood to start tracking how you feel.</p>
            ) : (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {recentMoods.map((e) => {
                  const m = moodMap.get(e.mood as never);
                  return (
                    <div key={e.id} className="flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1.5">
                      <span className={`h-2.5 w-2.5 rounded-full ${m?.color ?? "bg-stone-300"}`} />
                      <span className="text-xs font-bold text-stone-600">{m?.label ?? "No mood"}</span>
                      <span className="text-xs text-stone-400">{fmtDate(e.created_at, lang)}</span>
                    </div>
                  );
                })}
              </div>
            )}
            {entries[0] && (
              <p className="mt-4 line-clamp-2 rounded-xl bg-stone-50 p-3 text-sm italic text-stone-500">
                &ldquo;{entries[0].content}&rdquo; — {loc({ en: "latest entry" }, lang) && `latest entry, ${fmtDate(entries[0].created_at, lang)}`}
              </p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  );
}
