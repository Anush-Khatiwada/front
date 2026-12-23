"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ProfessionalCard } from "@/components/ProfessionalCard";
import { Button } from "@/components/ui";
import { listProfessionals } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Lang, Professional } from "@/lib/types";

type Text = Record<Lang, string>;
type Action = { href: string; label: Text };

interface Mood {
  id: string;
  label: Text;
  reply: Text;
  speciality?: string;
  actions: Action[];
  urgent?: boolean;
}

const MOODS: Mood[] = [
  {
    id: "anxious",
    label: { en: "Anxious", ne: "चिन्तित" },
    reply: {
      en: "A short breathing or grounding exercise can be a place to begin. You can also book someone who works with anxiety.",
      ne: "छोटो श्वास अभ्यासबाट सुरु गर्न सक्नुहुन्छ। चिन्तासम्बन्धी परामर्शदातासँग सत्र पनि बुक गर्न सकिन्छ।",
    },
    speciality: "anxiety",
    actions: [{ href: "/support", label: { en: "Try an exercise", ne: "अभ्यास गर्नुहोस्" } }],
  },
  {
    id: "low",
    label: { en: "Low", ne: "उदास" },
    reply: {
      en: "You don't need the right words. Send a short message, or choose a counsellor when you're ready.",
      ne: "ठीक शब्द खोज्नु पर्दैन। छोटो सन्देश पठाउनुहोस्, वा तयार भएपछि परामर्शदाता रोज्नुहोस्।",
    },
    speciality: "depression",
    actions: [{ href: "/talk", label: { en: "I just want to talk", ne: "मलाई कुरा गर्न मन छ" } }],
  },
  {
    id: "drained",
    label: { en: "Burnt out", ne: "थकित" },
    reply: {
      en: "Work and study can wear you down slowly. A counsellor can help you sort out what to change first.",
      ne: "काम र पढाइले बिस्तारै थकाउन सक्छ। पहिले के बदल्ने भन्नेमा परामर्शदाताले सहयोग गर्न सक्छन्।",
    },
    speciality: "work-stress",
    actions: [{ href: "/support", label: { en: "Read about stress", ne: "तनावबारे पढ्नुहोस्" } }],
  },
  {
    id: "relationship",
    label: { en: "Struggling with someone", ne: "सम्बन्धमा समस्या" },
    reply: {
      en: "You can come on your own, as a couple or as a family.",
      ne: "तपाईं एक्लै, दम्पती वा परिवारका रूपमा आउन सक्नुहुन्छ।",
    },
    speciality: "relationships",
    actions: [{ href: "/support", label: { en: "Read about relationships", ne: "सम्बन्धबारे पढ्नुहोस्" } }],
  },
  {
    id: "unsafe",
    label: { en: "I don't feel safe", ne: "म सुरक्षित महसुस गर्दिनँ" },
    reply: {
      en: "Please call a crisis line now. You don't need an account. If you can, stay with someone you trust.",
      ne: "कृपया अहिले नै हेल्पलाइनमा फोन गर्नुहोस्। खाता चाहिँदैन। सम्भव भए विश्वासिलो व्यक्तिसँग बस्नुहोस्।",
    },
    urgent: true,
    actions: [{ href: "/crisis", label: { en: "See crisis helplines", ne: "हेल्पलाइन हेर्नुहोस्" } }],
  },
];

const STEPS = [
  ["Tell us what's going on", "A short, private questionnaire about what you're facing, who you'd be comfortable with and what you can afford."],
  ["Book a counsellor", "Choose a time for video, audio or chat, and pay with eSewa or Khalti."],
  ["Keep going between sessions", "Use guided exercises and a journal that is encrypted when stored."],
];

const FAQS = [
  ["Is Sahara confidential?", "Journal entries are encrypted when stored, and counsellors are listed only after their licence is checked."],
  ["How much does a session cost?", "Each counsellor sets their own rate, and you see it before you book. Some offer a free intro call."],
  ["Can I talk in Nepali?", "Yes. Many counsellors work in Nepali and English, and you can filter the list by language."],
  ["Is this an emergency service?", "No. If you or someone near you is in danger, use the crisis helplines."],
];

const HEADINGS: Record<string, string> = {
  anxiety: "Counsellors who work with anxiety",
  depression: "Counsellors who work with low mood",
  "work-stress": "Counsellors who work with burnout",
  relationships: "Counsellors who work with relationships",
};

const WRAP = "mx-auto max-w-6xl px-4 sm:px-6";

export default function LandingPage() {
  const { user, lang } = useAuth();
  const [mood, setMood] = useState<Mood | null>(null);
  const [pros, setPros] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const speciality = mood?.speciality;

  useEffect(() => {
    let stale = false;
    setLoading(true);
    listProfessionals(speciality ? { speciality } : undefined)
      .then((l) => !stale && setPros(l.slice(0, 3)))
      .catch(() => !stale && setPros([]))
      .finally(() => !stale && setLoading(false));
    return () => {
      stale = true;
    };
  }, [speciality]);

  const directory = speciality ? `/professionals?speciality=${speciality}` : "/professionals";

  return (
    <div>
      <section className="bg-wash">
        <div className={`${WRAP} grid gap-10 py-12 md:grid-cols-[1.1fr_0.9fr] md:py-20`}>
          <div lang={lang}>
            <h1 className="text-4xl leading-tight text-stone-900 sm:text-6xl">
              {lang === "ne" ? "आज तपाईंलाई कस्तो छ?" : "How are you feeling today?"}
            </h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-stone-600">
              {lang === "ne"
                ? "एउटा रोज्नुहोस्, अर्को कदम हामी देखाउँछौं। तपाईंको छनोट सुरक्षित गरिँदैन।"
                : "Pick one and we'll suggest a next step. Your choice isn't saved."}
            </p>
            <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Mood">
              {MOODS.map((m) => {
                const on = mood?.id === m.id;
                const colour = m.urgent
                  ? on ? "border-rose-700 bg-rose-700 text-white" : "border-rose-300 text-rose-700 hover:bg-rose-50"
                  : on ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 text-stone-800 hover:border-stone-900";
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setMood(on ? null : m)}
                    className={`rounded-lg border px-4 py-2.5 text-base font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 ${colour}`}
                  >
                    {m.label[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            aria-live="polite"
            lang={lang}
            className={`self-center border-l-4 py-2 pl-6 ${mood?.urgent ? "border-rose-600" : "border-marigold"}`}
          >
            <div key={mood?.id ?? "none"} className="fade-up">
              <p className="max-w-md text-xl leading-relaxed text-stone-800" style={{ fontFamily: "var(--font-display)" }}>
                {mood
                  ? mood.reply[lang]
                  : lang === "ne"
                    ? "सहारामा नेपाली वा अंग्रेजीमा परामर्शदातासँग अनलाइन कुरा गर्न सकिन्छ।"
                    : "Sahara is online counselling for Nepal, in Nepali or English."}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {(mood?.actions ?? [{ href: user ? "/dashboard" : "/register", label: user ? { en: "Go to dashboard", ne: "ड्यासबोर्ड" } : { en: "Create an account", ne: "खाता खोल्नुहोस्" } }]).map((a) => (
                  <Link key={a.href} href={a.href}>
                    <Button variant={mood?.urgent ? "danger" : "primary"} className="px-5 py-3 text-base">{a.label[lang]}</Button>
                  </Link>
                ))}
                {!mood?.urgent && (
                  <Link href={directory}>
                    <Button variant="secondary" className="px-5 py-3 text-base">
                      {lang === "ne" ? "परामर्शदाता हेर्नुहोस्" : "Browse counsellors"}
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {!mood?.urgent && (
        <section className={`${WRAP} py-14`}>
          <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-3xl">{speciality ? HEADINGS[speciality] : "Our counsellors"}</h2>
            <Link href={directory} className="font-semibold text-teal-800 underline underline-offset-4">See all</Link>
          </div>
          {loading ? (
            <p className="text-stone-500">Loading counsellors…</p>
          ) : pros.length === 0 ? (
            <p className="text-stone-500">No counsellors to show right now. <Link href="/talk" className="underline">Send us a message</Link> instead.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {pros.map((p) => <ProfessionalCard key={p.id} pro={p} />)}
            </div>
          )}
        </section>
      )}

      <section className="border-y border-stone-200 bg-white">
        <div className={`${WRAP} grid gap-12 py-14 md:grid-cols-2`}>
          <div>
            <h2 className="text-3xl">How it works</h2>
            <ol className="mt-6 space-y-6">
              {STEPS.map(([title, body], i) => (
                <li key={title} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-marigold/20 font-bold">{i + 1}</span>
                  <div>
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <p className="max-w-md leading-relaxed text-stone-600">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="text-3xl">Common questions</h2>
            <div className="mt-6 divide-y divide-stone-200 border-y border-stone-200">
              {FAQS.map(([q, a]) => (
                <details key={q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                    {q}
                    <span className="text-2xl font-normal text-teal-700 transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="mt-2 leading-relaxed text-stone-600">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={`${WRAP} flex flex-wrap items-center justify-between gap-6 pt-14`}>
        <div>
          <h2 className="text-3xl">Are you a counsellor or psychologist?</h2>
          <p className="mt-1 text-stone-600">Set your own rates and hours. We check your licence before listing you.</p>
        </div>
        <Link href="/apply">
          <Button variant="secondary" className="px-5 py-3 text-base">Apply to join</Button>
        </Link>
      </section>
    </div>
  );
}
