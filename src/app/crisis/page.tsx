"use client";

import { LifeBuoy, MapPin, Phone, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge, Card, ErrorText, Spinner } from "@/components/ui";
import { crisisResources } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { loc } from "@/lib/format";
import type { CrisisResource } from "@/lib/types";

export default function CrisisPage() {
  const { lang } = useAuth();
  const [resources, setResources] = useState<CrisisResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    crisisResources()
      .then(setResources)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load helplines"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-gradient-to-b from-rose-50/80 via-[#faf7f2] to-[#faf7f2]">
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <LifeBuoy className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-stone-800">Immediate help is available</h1>
          <p className="mx-auto mt-3 max-w-2xl text-stone-600">
            If you or someone near you is in danger right now, please call one of these lines first. You don&apos;t
            need an account, and nobody will judge you for calling. Talking to someone tonight can change everything.
          </p>
        </div>

        {loading ? (
          <Spinner label="Loading helplines…" />
        ) : (
          <div className="mt-10 space-y-4">
            <ErrorText>{error}</ErrorText>
            {resources.map((r) => (
              <Card key={r.id} className="p-5 transition hover:border-rose-300 hover:shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold text-stone-800">{r.name}</h2>
                      {r.is_24_7 && <Badge tone="rose">24/7</Badge>}
                      {r.region && (
                        <span className="inline-flex items-center gap-1 text-xs text-stone-400">
                          <MapPin className="h-3 w-3" /> {r.region}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-stone-500">{loc(r.description, lang)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                    <a
                      href={`tel:${r.phone.replace(/\s/g, "")}`}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700"
                    >
                      <Phone className="h-4 w-4" /> {r.phone}
                    </a>
                    {r.alt_phone && (
                      <a
                        href={`tel:${r.alt_phone.replace(/\s/g, "")}`}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-bold text-stone-700 transition hover:border-rose-400"
                      >
                        <Phone className="h-4 w-4" /> {r.alt_phone}
                      </a>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <Card className="p-5">
            <h3 className="flex items-center gap-2 font-bold text-stone-800">
              <ShieldCheck className="h-4.5 w-4.5 text-teal-700" /> While you wait for a call back
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-stone-600">
              <li>Stay with someone, or move to a public, lit place.</li>
              <li>Put away anything you could use to hurt yourself.</li>
              <li>Slow breathing: in for 4, out for 6 — repeat until help answers.</li>
            </ul>
          </Card>
          <Card className="p-5">
            <h3 className="font-bold text-stone-800">After the emergency</h3>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">
              Sahara&apos;s counsellors can help you build a safety plan for the days ahead. Sessions are
              affordable and can happen by video, audio or chat.{" "}
              <a href="/professionals" className="font-semibold text-teal-700 underline">Find a counsellor</a> or{" "}
              <a href="/talk" className="font-semibold text-teal-700 underline">request someone to talk to</a>.
            </p>
          </Card>
        </div>

        <p className="mt-8 text-center text-xs text-stone-400">
          Helpline data comes from the Sahara backend. In an emergency always follow local guidance.
        </p>
      </div>
    </div>
  );
}
