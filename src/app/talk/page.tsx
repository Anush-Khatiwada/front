"use client";

import { CheckCircle2, MessageCircleHeart, Send } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { RequireAuth } from "@/components/RequireAuth";
import { Badge, Button, Card, ErrorText, Field, Select, Spinner, Textarea } from "@/components/ui";
import { createTalkRequest, listTalkRequests } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate, loc } from "@/lib/format";
import type { TalkRequest } from "@/lib/types";

const STATUS_LABELS: Record<TalkRequest["status"], { label: string; tone: "amber" | "teal" | "stone" | "rose" }> = {
  pending: { label: "Waiting to be matched", tone: "amber" },
  matched: { label: "Matched — someone will reach out", tone: "teal" },
  completed: { label: "Completed", tone: "stone" },
  cancelled: { label: "Cancelled", tone: "rose" },
};

function Talk() {
  const { lang } = useAuth();
  const [requests, setRequests] = useState<TalkRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [language, setLanguage] = useState<"en" | "ne">(lang);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [created, setCreated] = useState(false);

  const load = useCallback(() => {
    listTalkRequests()
      .then(setRequests)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await createTalkRequest({ message, preferred_language: language });
      setMessage("");
      setCreated(true);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the request");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner label="Loading…" />;

  return (
    <div className="bg-wash min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <header className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
            <MessageCircleHeart className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-stone-800">I just want to talk to someone</h1>
          <p className="mx-auto mt-3 max-w-xl text-stone-600">
            No booking, no payment, no &ldquo;what brings you here?&rdquo;. Send a request and we&apos;ll match you
            with a trained listener — usually within a day. You choose how much to share.
          </p>
        </header>

        <Card className="mt-8 p-6">
          <form onSubmit={submit} className="space-y-4">
            <Field label="Anything you'd like the listener to know?" hint="Optional — a sentence is plenty.">
              <Textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="e.g. Had a rough week and don't feel like talking to friends about it yet…"
              />
            </Field>
            <Field label="Which language would you prefer?">
              <Select value={language} onChange={(e) => setLanguage(e.target.value as "en" | "ne")}>
                <option value="en">English</option>
                <option value="ne">नेपाली (Nepali)</option>
              </Select>
            </Field>
            <ErrorText>{error}</ErrorText>
            {created && (
              <p className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Request sent — we&apos;ll match you soon. You can send another anytime.
              </p>
            )}
            <Button type="submit" loading={saving} className="w-full py-3">
              <Send className="h-4 w-4" /> Send request
            </Button>
            <p className="text-center text-xs text-stone-400">
              In immediate danger? <Link href="/crisis" className="font-semibold text-rose-600 underline">Call a 24/7 helpline instead</Link>.
            </p>
          </form>
        </Card>

        {requests.length > 0 && (
          <div className="mt-10">
            <h2 className="font-bold text-stone-800">Your requests</h2>
            <div className="mt-4 space-y-3">
              {requests.map((r) => (
                <Card key={r.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge tone={STATUS_LABELS[r.status].tone}>{STATUS_LABELS[r.status].label}</Badge>
                    <span className="text-xs font-semibold text-stone-400">{fmtDate(r.created_at, lang)}</span>
                  </div>
                  {r.message && <p className="mt-2 text-sm italic text-stone-500">&ldquo;{r.message}&rdquo;</p>}
                  <p className="mt-1 text-xs text-stone-400">
                    Preferred language: {loc({ en: r.preferred_language === "ne" ? "नेपाली" : "English" }, "en")}
                  </p>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TalkPage() {
  return (
    <RequireAuth>
      <Talk />
    </RequireAuth>
  );
}
