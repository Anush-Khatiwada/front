"use client";

import { ArrowRight, CheckCircle2, ShieldCheck, XCircle } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

import { Badge, Button, Card, Spinner } from "@/components/ui";
import { getPayment } from "@/lib/api";
import { fmtPrice } from "@/lib/format";
import type { Payment } from "@/lib/types";

function PaymentInner() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const isDemo = search.get("demo") === "1";
  const provider = search.get("provider") ?? "esewa";
  const [payment, setPayment] = useState<Payment | null>(null);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [polls, setPolls] = useState(0);

  const poll = useCallback(() => {
    getPayment(params.id)
      .then(setPayment)
      .catch((e) => setError(e instanceof Error ? e.message : "Payment not found"));
  }, [params.id]);

  useEffect(() => {
    poll();
  }, [poll]);

  useEffect(() => {
    if (error || (payment && payment.status !== "initiated")) return;
    const timer = window.setInterval(() => {
      setPolls((p) => p + 1);
      poll();
    }, 2500);
    return () => window.clearInterval(timer);
  }, [error, payment?.status, poll]);

  async function simulatePay(success: boolean) {
    setProcessing(true);
    // call the demo-only confirm endpoint; failure simulation just marks locally
    try {
      if (success) {
        const { api } = await import("@/lib/api");
        await api(`/payments/${params.id}/confirm/`, { method: "POST" });
        poll();
        setTimeout(() => router.replace(`/payments/${params.id}?status=completed`), 400);
      } else {
        setTimeout(() => {
          setProcessing(false);
          setError("Payment was cancelled at the gateway. You can try again from your sessions page.");
        }, 800);
      }
    } finally {
      setProcessing(false);
    }
  }

  const settled = payment && payment.status !== "initiated";
  const statusParam = search.get("status");
  const bookingStatus = payment?.booking_status ?? search.get("booking_status");

  return (
    <div className="bg-wash flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-14 sm:px-6">
      <div className="w-full max-w-lg">
        {/* ----- demo gateway simulation ----- */}
        {isDemo && !settled && !error && (
          <Card className="overflow-hidden">
            <div className={`p-5 ${provider === "khalti" ? "bg-violet-700" : "bg-emerald-700"} text-white`}>
              <p className="text-sm font-semibold opacity-80">Demo gateway</p>
              <p className="text-xl font-extrabold">{provider === "khalti" ? "Khalti" : "eSewa"} checkout</p>
            </div>
            <div className="p-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-stone-500">Merchant</span>
                <span className="font-bold text-stone-800">Sahara Counselling</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-stone-500">Product</span>
                <span className="font-bold text-stone-800">Counselling session</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-sm">
                <span className="text-stone-500">Amount</span>
                <span className="font-extrabold text-stone-800">{payment ? fmtPrice(payment.amount) : "…"}</span>
              </div>
              <div className="mt-5 rounded-xl border border-dashed border-amber-300 bg-amber-50 p-3 text-xs text-amber-800">
                This is a simulated gateway for the demo environment. With <span className="font-mono">DJANGO_API_URL</span> set,
                the real eSewa/Khalti flow takes over.
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Button variant="secondary" disabled={processing} onClick={() => simulatePay(false)}>Cancel</Button>
                <Button disabled={processing} loading={processing} onClick={() => simulatePay(true)}>
                  <ShieldCheck className="h-4 w-4" /> Pay now
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* ----- status view (demo result + real backend callback target) ----- */}
        {(settled || error || statusParam) && (
          <Card className="p-8 text-center">
            {payment?.status === "completed" || statusParam === "completed" ? (
              <>
                <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
                <h1 className="mt-4 text-2xl font-extrabold text-stone-800">
                  {bookingStatus === "cancelled" ? "Payment received, booking expired" : "Payment confirmed"}
                </h1>
                <p className="mt-2 text-stone-500">
                  {bookingStatus === "cancelled"
                    ? "Your booking expired before the payment was confirmed. Contact support with payment "
                    : "Your session is booked. Receipt for payment "}
                  <span className="font-mono text-xs">{params.id}</span>.
                </p>
                <Link href="/bookings" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">
                  Go to my sessions <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            ) : payment?.status === "failed" || statusParam === "failed" ? (
              <>
                <XCircle className="mx-auto h-14 w-14 text-rose-500" />
                <h1 className="mt-4 text-2xl font-extrabold text-stone-800">Payment failed</h1>
                <p className="mt-2 text-stone-500">No money was charged. Your booking is still held — you can retry payment.</p>
                <Link href="/bookings" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">
                  Retry from my sessions <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            ) : error ? (
              <>
                <XCircle className="mx-auto h-14 w-14 text-rose-500" />
                <h1 className="mt-4 text-2xl font-extrabold text-stone-800">Something went wrong</h1>
                <p className="mt-2 text-stone-500">{error}</p>
                <Link href="/bookings" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">
                  Back to my sessions <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            ) : (
              <Spinner label="Waiting for gateway confirmation…" />
            )}
            {polls > 0 && !payment?.status && !error && (
              <p className="mt-3 text-xs text-stone-400">Checked {polls}×</p>
            )}
          </Card>
        )}

        {/* ----- waiting state before first poll ----- */}
        {!isDemo && !settled && !error && !statusParam && (
          <Card className="p-8 text-center">
            <Badge tone="amber" className="mb-4">Processing</Badge>
            <Spinner label="Waiting for gateway confirmation…" />
          </Card>
        )}

        <p className="mt-4 text-center text-xs text-stone-400">
          Sahara never stores your gateway credentials. Payment status is verified server-side.
        </p>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense>
      <PaymentInner />
    </Suspense>
  );
}
