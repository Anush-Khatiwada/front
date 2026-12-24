"use client";

import { CalendarX2, Clock, ExternalLink, Video } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { RequireAuth } from "@/components/RequireAuth";
import { Badge, Button, Card, EmptyState, ErrorText, Modal, PageHeader, Spinner, Tabs } from "@/components/ui";
import { cancelBooking, getCounsellingSession, initiatePayment, myBookings } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, fmtPrice, fmtTime, isFuture, relativeDay } from "@/lib/format";
import { submitPayment } from "@/lib/payment";
import { BOOKING_STATUS_LABELS, SESSION_TYPE_LABELS, type Booking, type BookingStatus } from "@/lib/types";

const STATUS_TONES: Record<BookingStatus, "teal" | "amber" | "stone" | "rose" | "blue" | "violet"> = {
  pending_payment: "amber",
  confirmed: "teal",
  in_progress: "blue",
  completed: "stone",
  cancelled: "rose",
  no_show: "violet",
};

function Bookings() {
  const { lang } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"upcoming" | "history">("upcoming");
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(false);
  const [payingBooking, setPayingBooking] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(() => {
    myBookings()
      .then(setBookings)
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Could not load sessions"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const upcoming = bookings
    .filter((b) => isFuture(b.end) && !["cancelled", "completed", "no_show"].includes(b.status))
    .sort((a, b) => a.start.localeCompare(b.start));
  const history = bookings
    .filter((b) => !isFuture(b.end) || ["cancelled", "completed", "no_show"].includes(b.status))
    .sort((a, b) => b.start.localeCompare(a.start));
  const shown = tab === "upcoming" ? upcoming : history;

  useEffect(() => {
    const nextEnd = bookings
      .filter((b) => ["confirmed", "in_progress"].includes(b.status))
      .map((b) => new Date(b.end).getTime())
      .filter((end) => end > Date.now())
      .sort((a, b) => a - b)[0];
    if (nextEnd === undefined) return;

    const timer = window.setTimeout(load, nextEnd - Date.now() + 250);
    return () => window.clearTimeout(timer);
  }, [bookings, load]);

  async function join(b: Booking) {
    const meetingWindow = window.open("about:blank", "_blank");
    if (!meetingWindow) {
      setError("Please allow pop-ups to open your session room.");
      return;
    }
    meetingWindow.opener = null;
    setSessionLoading(true);
    setError("");
    try {
      const s = await getCounsellingSession(b.id);
      meetingWindow.location.href = s.url;
    } catch (e) {
      meetingWindow.close();
      setError(e instanceof Error ? e.message : "Could not open the session room");
    } finally {
      setSessionLoading(false);
    }
  }

  async function pay(b: Booking, provider: "esewa" | "khalti") {
    setPayingBooking(b.id);
    setError("");
    try {
      const response = await initiatePayment({ booking_id: b.id, provider });
      submitPayment(response);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start payment");
    } finally {
      setPayingBooking(null);
    }
  }

  async function confirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await cancelBooking(cancelTarget.id);
      setCancelTarget(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Cancellation failed");
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  }

  if (loading) return <Spinner label="Loading your sessions…" />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <PageHeader
        eyebrow="Your bookings"
        title="My sessions"
        description="All times shown in Nepal Time (NPT). Join links open 10 minutes before each session."
        actions={
          <Link href="/professionals">
            <Button>Book a new session</Button>
          </Link>
        }
      />

      <Tabs
        className="mt-6"
        tabs={[
          { id: "upcoming", label: "Upcoming", count: upcoming.length },
          { id: "history", label: "History", count: history.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      <ErrorText>{error}</ErrorText>

      {shown.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<Clock className="h-8 w-8" />}
            title={tab === "upcoming" ? "No upcoming sessions" : "No past sessions"}
            body={tab === "upcoming" ? "When you book a session it will appear here with the join link." : "Completed and cancelled sessions will be listed here."}
            action={tab === "upcoming" ? <Link href="/professionals"><Button>Browse counsellors</Button></Link> : undefined}
          />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {shown.map((b) => {
            const joinWindowOpens = new Date(b.start).getTime() - 10 * 60_000;
            const canJoin = now >= joinWindowOpens && isFuture(b.end) && ["confirmed", "in_progress"].includes(b.status);
            const canCancel = isFuture(b.start) && ["pending_payment", "confirmed"].includes(b.status);
            return (
              <Card key={b.id} className={`p-5 ${["cancelled", "completed", "no_show"].includes(b.status) ? "opacity-75" : ""}`}>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-stone-800">{b.professional.display_name}</p>
                      <Badge tone={STATUS_TONES[b.status]}>{BOOKING_STATUS_LABELS[b.status]}</Badge>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-stone-700">
                      {relativeDay(b.start) && <>{relativeDay(b.start)} · </>}
                      {fmtDate(b.start, lang)} · {fmtTime(b.start)}–{fmtTime(b.end)} NPT
                    </p>
                    <p className="mt-1 flex flex-wrap gap-x-4 text-sm text-stone-500">
                      <span className="capitalize">{SESSION_TYPE_LABELS[b.session_type] ?? b.session_type}</span>
                      <span>{fmtPrice(b.amount)}</span>
                    </p>
                    {b.notes && <p className="mt-2 rounded-lg bg-stone-50 px-3 py-2 text-sm italic text-stone-500">&ldquo;{b.notes}&rdquo;</p>}
                  </div>
                  <div className="flex shrink-0 flex-col items-stretch gap-2">
                    {canJoin && (
                      <Button onClick={() => join(b)} loading={sessionLoading}>
                        <Video className="h-4 w-4" /> Join session <ExternalLink className="h-3 w-3 opacity-70" />
                      </Button>
                    )}
                    {b.status === "pending_payment" && isFuture(b.end) && (
                      <>
                        <Button loading={payingBooking === b.id} disabled={payingBooking !== null} onClick={() => pay(b, "esewa")}>
                          Pay with eSewa
                        </Button>
                        <Button variant="secondary" loading={payingBooking === b.id} disabled={payingBooking !== null} onClick={() => pay(b, "khalti")}>
                          Pay with Khalti
                        </Button>
                      </>
                    )}
                    {canCancel && (
                      <Button variant="ghost" className="text-rose-600 hover:bg-rose-50" onClick={() => setCancelTarget(b)}>
                        <CalendarX2 className="h-4 w-4" /> Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal open={!!cancelTarget} onClose={() => setCancelTarget(null)} title="Cancel this session?">
        {cancelTarget && (
          <div>
            <p className="text-sm text-stone-600">
              You&apos;re about to cancel the session with <span className="font-bold">{cancelTarget.professional.display_name}</span> on{" "}
              <span className="font-bold">{fmtDate(cancelTarget.start, lang)} at {fmtTime(cancelTarget.start)} NPT</span>.
            </p>
            <p className="mt-2 text-sm text-stone-500">
              The slot will open up for others. This can&apos;t be undone.
              {cancelTarget.status === "confirmed" && " Payments are non-refundable."}
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setCancelTarget(null)}>Keep session</Button>
              <Button variant="danger" loading={cancelling} onClick={confirmCancel}>Yes, cancel it</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function BookingsPage() {
  return (
    <RequireAuth>
      <Bookings />
    </RequireAuth>
  );
}
