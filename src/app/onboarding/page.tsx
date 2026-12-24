"use client";

import { ArrowLeft, ArrowRight, Check, LifeBuoy, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Badge, Button, Card, ErrorText, Spinner } from "@/components/ui";
import { getOnboarding, getOnboardingQuestions, submitOnboarding } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { locBilingual } from "@/lib/format";
import type { OnboardingQuestion, OnboardingResponse } from "@/lib/types";

const SECTION_LABELS: Record<string, { label: string; href: string }> = {
  "support-topics:relationship": { label: "Relationship support topics", href: "/support?section=relationship" },
  "support-topics:just_talk": { label: "Read: you can just talk", href: "/support?section=just_talk" },
  "support-topics:self_help": { label: "Self-help topics", href: "/support?section=self_help" },
  "support-topics:all": { label: "Support library", href: "/support" },
  exercises: { label: "Guided exercises", href: "/support?tab=exercises" },
  "talk-requests:create": { label: "Request someone to talk to", href: "/talk" },
  journal: { label: "Start your private journal", href: "/journal" },
  "professionals:directory": { label: "Browse counsellors", href: "/professionals" },
  "crisis:resources": { label: "Crisis helplines (24/7)", href: "/crisis" },
};

export default function OnboardingPage() {
  const { user, refreshUser, lang } = useAuth();
  const router = useRouter();
  const [questions, setQuestions] = useState<OnboardingQuestion[]>([]);
  const [answers, setAnswers] = useState<Partial<OnboardingResponse>>({});
  const [existing, setExisting] = useState<Partial<OnboardingResponse> | null>(null);
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [recommendations, setRecommendations] = useState<string[] | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [q, existingRes] = await Promise.all([getOnboardingQuestions(), getOnboarding()]);
        setQuestions(q.questions);
        setExisting(existingRes);
      } catch {
        setError("Could not load the questionnaire. Is the backend running?");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const value = (id: string) => (answers as Record<string, string>)[id] ?? (existing as Record<string, string> | null)?.[id] ?? "";
  const set = (id: string, v: string) => setAnswers((a) => ({ ...a, [id]: v }));

  const totalSteps = questions.length;
  // relationship_status is optional (matches backend model: blank allowed)
  const isOptional = (id: string) => id === "relationship_status";
  const answeredAll = questions.every((q) => value(q.id) !== "" || isOptional(q.id));
  // relationship_status is optional per backend model (blank allowed)
  const canContinue = questions.slice(0, step + 1).every((q) => value(q.id) !== "" || q.id === "relationship_status");

  async function finish() {
    setSaving(true);
    setError("");
    try {
      const res = await submitOnboarding({
        primary_need: value("primary_need"),
        relationship_status: value("relationship_status"),
        preferred_professional_gender: value("preferred_professional_gender"),
        budget: value("budget"),
      });
      await refreshUser();
      setRecommendations(res.recommended_sections ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save your answers");
    } finally {
      setSaving(false);
    }
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center sm:px-6">
        <Card className="p-8">
          <h1 className="text-xl font-extrabold text-stone-800">Log in first</h1>
          <p className="mt-2 text-sm text-stone-500">The questionnaire is tied to your private account.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Link href="/login?next=/onboarding"><Button>Log in</Button></Link>
            <Link href="/register"><Button variant="secondary">Create account</Button></Link>
          </div>
        </Card>
      </div>
    );
  }

  if (loading) return <Spinner label="Preparing your questions…" />;

  // ----- done screen -----
  if (recommendations) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <Card className="fade-up p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
            <Check className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-stone-800">Thank you for sharing</h1>
          <p className="mx-auto mt-2 max-w-md text-stone-500">
            Based on what you told us, here is a starting place. Everything stays private, and you can change
            your answers anytime in your profile.
          </p>
          {value("primary_need") === "crisis" && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-left text-sm text-rose-700">
              <p className="flex items-center gap-2 font-bold"><LifeBuoy className="h-4 w-4" /> If things feel urgent</p>
              <p className="mt-1">Please reach a 24/7 helpline right now — you don&apos;t need an account for that.</p>
            </div>
          )}
          <div className="mt-6 grid gap-3 text-left sm:grid-cols-2">
            {recommendations.map((r) => {
              const info = SECTION_LABELS[r];
              if (!info) return null;
              return (
                <Link key={r} href={info.href} className="card flex items-center justify-between p-4 transition hover:border-teal-300 hover:shadow-sm">
                  <span className="text-sm font-semibold text-stone-700">{info.label}</span>
                  <ArrowRight className="h-4 w-4 text-teal-600" />
                </Link>
              );
            })}
          </div>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button onClick={() => router.push("/dashboard")}>Go to dashboard</Button>
            <Link href="/professionals"><Button variant="secondary">Find a counsellor</Button></Link>
          </div>
        </Card>
      </div>
    );
  }

  const q = questions[step];
  if (!q) return <ErrorText>No questions returned by the backend.</ErrorText>;
  const progress = ((step + 1) / (totalSteps + 1)) * 100;

  return (
    <div className="bg-wash min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        {/* progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-stone-400">
            <span>Getting to know you</span>
            <span>{step + 1} / {totalSteps}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-200">
            <div className="h-full rounded-full bg-teal-600 transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <Card key={q.id} className="fade-up p-7 sm:p-9">
          <h1 className="text-xl font-extrabold leading-snug text-stone-800 sm:text-2xl">{locBilingual(q.question, lang)}</h1>
          <div className="mt-6 grid gap-3">
            {q.options.map((opt) => {
              const active = value(q.id) === opt.value;
              const urgent = q.id === "primary_need" && opt.value === "crisis";
              return (
                <button
                  key={opt.value}
                  onClick={() => set(q.id, opt.value)}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-semibold transition ${
                    active
                      ? "border-teal-600 bg-teal-50 text-teal-900 ring-2 ring-teal-600/20"
                      : "border-stone-200 bg-white text-stone-700 hover:border-teal-400 hover:bg-teal-50/40"
                  } ${urgent && !active ? "border-rose-200 bg-rose-50/40 text-rose-800 hover:border-rose-400" : ""}`}
                >
                  <span className="flex items-center gap-2.5">
                    {urgent && <LifeBuoy className="h-4 w-4 shrink-0" />}
                    {locBilingual(opt.label, lang)}
                  </span>
                  {active && <Check className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}
          </div>

          {q.id === "primary_need" && value("primary_need") === "crisis" && (
            <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
              If you need help right now, please visit{" "}
              <Link href="/crisis" className="font-bold underline">the crisis page</Link> — helplines are open 24/7.
            </p>
          )}

          <div className="mt-8 flex items-center justify-between">
            <Button variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
              <ArrowLeft className="h-4 w-4" /> Back
            </Button>
            {step < totalSteps - 1 ? (
              <Button onClick={() => setStep((s) => s + 1)} disabled={!canContinue}>
                Continue <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={finish} disabled={!answeredAll} loading={saving}>
                <Sparkles className="h-4 w-4" /> Finish
              </Button>
            )}
          </div>
        </Card>

        <div className="mt-4 flex items-center justify-center gap-2">
          <Badge tone="stone">Answers are private</Badge>
          <Badge tone="stone">Used only to personalise your plan</Badge>
        </div>
        <ErrorText>{error}</ErrorText>
      </div>
    </div>
  );
}
