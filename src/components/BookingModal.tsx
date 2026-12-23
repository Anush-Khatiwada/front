"use client";

import { CalendarCheck, CreditCard, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Badge, Button, ErrorText, Field, Modal, Textarea } from "./ui";
import { createBooking, initiatePayment } from "@/lib/api";
import { fmtDateTime, fmtPrice } from "@/lib/format";
import { SESSION_TYPE_LABELS, type PaymentInitiateResponse, type ProfessionalDetail } from "@/lib/types";

type Provider = "esewa" | "khalti";

/** Submits a hidden form to the eSewa gateway (live mode contract). */
function postToGateway(formUrl: string, fields: Record<string, string>) {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = formUrl;
  for (const [k, v] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = k;
    input.value = v;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
}

export function BookingModal({
  open,
  onClose,
  professional,
  slot,
  onBooked,
}: {
  open: boolean;
  onClose: () => void;
  professional: ProfessionalDetail;
  slot: string | null;
  onBooked?: () => void;
}) {
  const router = useRouter();
  const [sessionType, setSessionType] = useState<string>(professional.session_types[0] ?? "video");
  const [notes, setNotes] = useState("");
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [paying, setPaying] = useState<PaymentInitiateResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function confirmBooking() {
    if (!slot) return;
    setLoading(true);
    setError("");
    try {
      const booking = await createBooking({
        professional_id: professional.id,
        start: slot,
        session_type: sessionType,
        notes,
      });
      setBookingId(booking.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the booking");
    } finally {
      setLoading(false);
    }
  }

  async function pay(provider: Provider) {
    if (!bookingId) return;
    setLoading(true);
    setError("");
    try {
      const res = await initiatePayment({ booking_id: bookingId, provider });
      if (res.payment_url) {
        window.location.href = res.payment_url;
      } else if (res.form_url) {
        // Demo mode: our in-app payment status page simulates the gateway.
        window.location.href = `${res.form_url}${res.form_url.includes("?") ? "&" : "?"}provider=${res.provider}`;
      } else {
        setError("Unexpected payment response.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment initiation failed");
      setPaying(null);
    } finally {
      setLoading(false);
    }
  }

  function resetAndClose() {
    setBookingId(null);
    setPaying(null);
    setNotes("");
    setError("");
    onClose();
    onBooked?.();
    router.refresh();
  }

  const step = !bookingId ? 1 : 2;

  return (
    <Modal open={open} onClose={step === 1 ? onClose : () => {}} title={step === 1 ? "Confirm your session" : "Payment"} wide={step === 2}>
      {/* step indicator */}
      <div className="mb-5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
        <span className={step === 1 ? "text-teal-700" : "text-stone-400"}>1 · Booking</span>
        <span className="text-stone-300">→</span>
        <span className={step === 2 ? "text-teal-700" : "text-stone-400"}>2 · Payment</span>
      </div>

      {step === 1 && (
        <div className="space-y-5">
          <div className="rounded-xl bg-teal-50 p-4">
            <p className="text-sm font-bold text-teal-900">{professional.display_name}</p>
            <p className="mt-1 text-sm text-teal-800">{slot ? fmtDateTime(slot) : "No slot selected"}</p>
            <p className="mt-1 text-xs text-teal-700">60 minutes · {fmtPrice(professional.session_rate)}</p>
          </div>

          <Field label="How would you like to talk?">
            <div className="grid grid-cols-3 gap-2">
              {professional.session_types.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSessionType(t)}
                  className={`rounded-xl border px-3 py-2.5 text-sm font-semibold capitalize transition ${
                    sessionType === t ? "border-teal-600 bg-teal-50 text-teal-800 ring-2 ring-teal-600/20" : "border-stone-200 text-stone-600 hover:border-teal-400"
                  }`}
                >
                  {SESSION_TYPE_LABELS[t] ?? t}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Anything you'd like to share beforehand?" hint="Optional, visible only to your counsellor.">
            <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. This is my first session. I've been having trouble sleeping…" />
          </Field>

          <ErrorText>{error}</ErrorText>

          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button onClick={confirmBooking} loading={loading}>
              <CalendarCheck className="h-4 w-4" /> Create booking
            </Button>
          </div>
          <p className="text-center text-xs text-stone-400">You&apos;ll pay on the next step — the slot is held for you.</p>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div className="rounded-xl border border-stone-200 bg-white p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-stone-500">Session with {professional.display_name}</span>
              <span className="font-bold text-stone-800">{fmtPrice(professional.session_rate)}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-sm">
              <span className="text-stone-500">Booking status</span>
              <Badge tone="amber">Pending payment</Badge>
            </div>
          </div>

          <div className="grid gap-3">
            <button
              onClick={() => pay("esewa")}
              disabled={loading}
              className="flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-4 text-left transition hover:border-teal-400 hover:shadow-sm disabled:opacity-60"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 font-extrabold text-emerald-700">eS</span>
              <span className="flex-1">
                <span className="block font-bold text-stone-800">eSewa</span>
                <span className="block text-xs text-stone-500">Pay with your eSewa wallet</span>
              </span>
              <CreditCard className="h-4 w-4 text-stone-300" />
            </button>
            <button
              onClick={() => pay("khalti")}
              disabled={loading}
              className="flex items-center gap-4 rounded-xl border border-stone-200 bg-white p-4 text-left transition hover:border-teal-400 hover:shadow-sm disabled:opacity-60"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 font-extrabold text-violet-700">Kh</span>
              <span className="flex-1">
                <span className="block font-bold text-stone-800">Khalti</span>
                <span className="block text-xs text-stone-500">Pay with your Khalti wallet or card</span>
              </span>
              <CreditCard className="h-4 w-4 text-stone-300" />
            </button>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-stone-50 p-3 text-xs text-stone-500">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            After paying you&apos;ll be redirected back and your booking will show as confirmed. Cancellation
            stays available from your sessions page.
          </div>

          <ErrorText>{error}</ErrorText>
        </div>
      )}
    </Modal>
  );
}
