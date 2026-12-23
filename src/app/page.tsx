"use client";

import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  HeartHandshake,
  LifeBuoy,
  Lock,
  MessageCircle,
  NotebookPen,
  ShieldCheck,
  Sprout,
  Star,
  Video,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { ProfessionalCard } from "@/components/ProfessionalCard";
import { Avatar, Badge, Button, Card, SectionHeading } from "@/components/ui";
import { listProfessionals } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Professional } from "@/lib/types";

const STEP_ICONS = [Sprout, Video, NotebookPen];

const STEPS = [
  {
    title: "Tell us how you feel",
    body: "A short, private questionnaire — what you're going through, who you'd feel comfortable with, and what you can afford. It takes two minutes and nobody sees it but you.",
  },
  {
    title: "Meet your counsellor",
    body: "Browse licence-verified professionals with real availability. Book a video, audio or chat session from NPR 800 — pay with eSewa or Khalti, cancel up to the day before.",
  },
  {
    title: "Grow between sessions",
    body: "Guided exercises, a private encrypted journal and practical reads written for relationships, stress and low mood — so progress doesn't stop when the call ends.",
  },
];

const STATS = [
  { value: "NPR 800+", label: "Sessions start from" },
  { value: "100%", label: "Licence-verified professionals" },
  { value: "EN · ने", label: "Sessions in English & Nepali" },
  { value: "24/7", label: "Crisis helplines, always open" },
];

const TESTIMONIALS = [
  {
    quote:
      "I put off therapy for years because I thought it wasn't for people like me. Booking a Saturday-morning chat session changed that.",
    name: "A client from Kathmandu",
    detail: "6 sessions · chat & video",
  },
  {
    quote:
      "The journal surprised me most. Seeing my moods laid out over a month made it easier to talk about the hard weeks.",
    name: "A client from Pokhara",
    detail: "3 months on Sahara",
  },
  {
    quote:
      "Being able to switch to Nepali mid-session mattered more than I expected. I finally said the thing I'd been carrying.",
    name: "A client from Biratnagar",
    detail: "2 sessions · video",
  },
];

const FAQS = [
  {
    q: "Is Sahara confidential?",
    a: "Yes. Your journal is encrypted and readable only by you, bookings show only what is necessary to your counsellor, and professionals appear here only after their licence is verified. Nothing you write is shared without your consent.",
  },
  {
    q: "How much does a session cost?",
    a: "Sessions start from NPR 800 for 60 minutes, and each counsellor sets their own rate — you always see the price before booking. Some counsellors also offer a free intro call so you can see if it's the right fit.",
  },
  {
    q: "Can I talk in Nepali?",
    a: "Yes. Many of our professionals work in both English and Nepali, and you can filter the directory by language. The whole platform — journal, exercises and support topics — is bilingual too.",
  },
  {
    q: "How do payments work?",
    a: "You pay when you book, using eSewa or Khalti. Your slot is held for you, and if a session doesn't feel right you can cancel from your sessions page — the slot simply opens up for someone else.",
  },
  {
    q: "I'm a counsellor — can I join?",
    a: "We'd be glad to have you. Apply with your licence details, set your own availability and rates, and once verified you'll appear in the directory for clients across Nepal.",
  },
];

function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <Card className="overflow-hidden">
      <button onClick={onToggle} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left" aria-expanded={open}>
        <span className="font-semibold text-stone-800">{q}</span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-stone-400 transition-transform duration-300 ${open ? "rotate-180 text-teal-700" : ""}`} />
      </button>
      {open && <p className="border-t border-stone-100 px-6 py-4 text-[15px] leading-relaxed text-stone-600">{a}</p>}
    </Card>
  );
}

export default function LandingPage() {
  const { user } = useAuth();
  const [pros, setPros] = useState<Professional[]>([]);
  const [openFaq, setOpenFaq] = useState<number>(0);

  useEffect(() => {
    listProfessionals().then((l) => setPros(l.slice(0, 3))).catch(() => {});
  }, []);

  return (
    <div>
      {/* ---------------- hero ---------------- */}
      <section className="bg-wash overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 sm:px-6 md:grid-cols-[1.05fr_0.95fr] md:py-24">
          <div className="fade-up">
            <Badge tone="teal" className="mb-5 px-3 py-1 text-xs">
              Confidential · Bilingual · Made for Nepal
            </Badge>
            <h1 className="text-4xl leading-[1.08] text-stone-900 sm:text-[3.4rem]">
              You don&apos;t have to carry it <em className="not-italic text-teal-800">alone</em>.
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-stone-600">
              Sahara connects you with verified counsellors for affordable online sessions — plus a private
              journal, self-help exercises and someone to talk to, any day.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={user ? "/dashboard" : "/register"}>
                <Button className="px-6 py-3 text-base">
                  {user ? "Go to dashboard" : "Get started — it's private"} <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/professionals">
                <Button variant="secondary" className="px-6 py-3 text-base">Browse counsellors</Button>
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-stone-500">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-teal-700" /> Verified professionals</span>
              <span className="inline-flex items-center gap-1.5"><Lock className="h-4 w-4 text-teal-700" /> Encrypted journal</span>
              <span className="inline-flex items-center gap-1.5"><MessageCircle className="h-4 w-4 text-teal-700" /> eSewa &amp; Khalti accepted</span>
            </div>
          </div>

          {/* product mock composition */}
          <div className="fade-up relative hidden select-none md:block md:h-[29rem]" aria-hidden="true">
            <div className="absolute -right-8 -top-10 h-56 w-56 rounded-full bg-teal-100/60 blur-2xl" />
            <div className="absolute -bottom-12 -left-10 h-56 w-56 rounded-full bg-violet-100/60 blur-2xl" />

            <Card className="absolute right-0 top-0 w-60 p-5 shadow-lg">
              <p className="eyebrow">This week&apos;s mood</p>
              <div className="mt-4 flex items-end gap-2.5">
                {[42, 58, 50, 66, 78].map((h, i) => (
                  <div key={i} className="flex-1 rounded-t-md bg-gradient-to-t from-teal-600 to-teal-400" style={{ height: `${h}px` }} />
                ))}
              </div>
              <p className="mt-3 text-xs font-medium text-stone-500">Trending up after session 2</p>
            </Card>

            <Card className="absolute left-0 top-14 w-[17rem] p-5 shadow-lg">
              <div className="flex items-center justify-between">
                <p className="eyebrow">Next session</p>
                <Badge tone="teal">Confirmed</Badge>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <Avatar name="Sita Karki" className="h-10 w-10 text-sm" />
                <div className="min-w-0">
                  <p className="truncate font-semibold text-stone-900">Sita Karki</p>
                  <p className="truncate text-xs text-stone-500">Counselling psychologist</p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2.5 rounded-xl bg-teal-50 px-3 py-2.5">
                <CalendarCheck className="h-4 w-4 shrink-0 text-teal-700" />
                <p className="truncate text-sm font-semibold text-teal-800">Tue 07:30 · Video</p>
              </div>
              <div className="mt-2.5 rounded-xl border border-dashed border-teal-200 px-3 py-2 text-xs font-medium text-teal-700">
                Join room opens 10 minutes before
              </div>
            </Card>

            <Card className="absolute bottom-0 left-2 w-[21rem] p-5 shadow-lg">
              <div className="flex items-center gap-2">
                <NotebookPen className="h-4 w-4 text-violet-600" />
                <p className="font-semibold text-stone-900">Sahara journal</p>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-600">
                &ldquo;Talking to someone who asked &lsquo;what does rest look like for you?&rsquo; — I had no answer.&rdquo;
              </p>
              <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
                <Lock className="h-3.5 w-3.5" /> Encrypted at rest · only you can read it
              </p>
            </Card>

            <div className="floaty absolute left-32 top-3" style={{ animationDelay: "1.2s" }}>
              <Card className="flex items-center gap-2 px-3.5 py-2.5 shadow-lg">
                <BadgeCheck className="h-4 w-4 text-teal-700" />
                <p className="text-xs font-bold text-stone-700">Licence verified</p>
              </Card>
            </div>
            <div className="floaty absolute bottom-10 right-4" style={{ animationDelay: "2s" }}>
              <Card className="flex items-center gap-2 px-3.5 py-2.5 shadow-lg">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <p className="text-xs font-bold text-stone-700">4.9 · 120+ reviews</p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- stats ---------------- */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <Card className="grid grid-cols-2 divide-stone-100 md:grid-cols-4 md:divide-x">
          {STATS.map((s) => (
            <div key={s.label} className="px-6 py-6 text-center">
              <p className="text-2xl font-semibold text-teal-800" style={{ fontFamily: "var(--font-display)" }}>{s.value}</p>
              <p className="mt-1 text-xs font-medium text-stone-500">{s.label}</p>
            </div>
          ))}
        </Card>
      </section>

      {/* ---------------- crisis strip ---------------- */}
      <section className="mx-auto mt-14 max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50 via-rose-50/60 to-transparent">
          <div className="flex flex-wrap items-center gap-4 px-5 py-5 sm:px-7">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <LifeBuoy className="h-5.5 w-5.5" />
            </span>
            <p className="min-w-[16rem] flex-1 text-sm leading-relaxed text-stone-700">
              <span className="font-bold">In crisis right now?</span> You don&apos;t need an account — see 24/7
              helplines across Nepal. Talking to someone tonight can change everything.
            </p>
            <Link href="/crisis">
              <Button variant="secondary" className="border-rose-300 text-rose-700 hover:border-rose-500">Get urgent help</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- how it works ---------------- */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <SectionHeading
          eyebrow="How it works"
          title="Three steps to feeling lighter"
          description="No waiting rooms, no judgement — just a straightforward path from “I should talk to someone” to actually talking to someone."
          align="center"
        />
        <div className="relative mt-12 grid gap-6 md:grid-cols-3">
          <div className="absolute left-[16%] right-[16%] top-10 hidden border-t border-dashed border-stone-300 md:block" aria-hidden="true" />
          {STEPS.map((s, i) => (
            <Card key={i} className="relative p-7" hover>
              <div className="flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-teal-100">
                  {(() => {
                    const Icon = STEP_ICONS[i];
                    return <Icon className="h-5.5 w-5.5" />;
                  })()}
                </span>
                <span className="text-4xl font-semibold text-stone-200" style={{ fontFamily: "var(--font-display)" }}>
                  0{i + 1}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-stone-900">{s.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-stone-500">{s.body}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* ---------------- featured professionals ---------------- */}
      <section className="border-y border-stone-200/70 bg-white/70">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              eyebrow="Our counsellors"
              title="Meet a few of the people behind Sahara"
              description="Every profile is licence-verified before it appears here — real professionals, real availability."
            />
            <Link href="/professionals" className="inline-flex items-center gap-1 font-semibold text-teal-800 hover:underline">
              See all counsellors <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pros.map((p) => (
              <ProfessionalCard key={p.id} pro={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- testimonials ---------------- */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <SectionHeading
          eyebrow="Community stories"
          title="What it feels like to start"
          description="Shared with permission and lightly edited. Everyone's path is different — these are just a few first steps."
          align="center"
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Card key={i} className="flex flex-col p-6" hover>
              <div className="flex gap-1">
                {[...Array(5)].map((_, s) => (
                  <Star key={s} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="mt-4 flex-1 text-[15px] leading-relaxed text-stone-700">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-5 border-t border-stone-100 pt-4">
                <p className="text-sm font-semibold text-stone-800">{t.name}</p>
                <p className="text-xs text-stone-400">{t.detail}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* ---------------- FAQ ---------------- */}
      <section className="mx-auto max-w-3xl px-4 pb-20 sm:px-6">
        <SectionHeading eyebrow="Good to know" title="Questions people ask before their first session" align="center" />
        <div className="mt-10 space-y-3">
          {FAQS.map((f, i) => (
            <FaqItem key={i} q={f.q} a={f.a} open={openFaq === i} onToggle={() => setOpenFaq(openFaq === i ? -1 : i)} />
          ))}
        </div>
      </section>

      {/* ---------------- professional CTA ---------------- */}
      <section className="mx-auto max-w-6xl px-4 pb-4 sm:px-6">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-teal-900 via-teal-800 to-teal-700 text-white shadow-xl">
          <div className="flex flex-wrap items-center gap-8 px-8 py-10 md:px-12 md:py-12">
            <div className="min-w-[18rem] flex-1">
              <p className="eyebrow !text-teal-200">For professionals</p>
              <h2 className="mt-2 text-2xl text-white sm:text-3xl">Are you a counsellor or psychologist?</h2>
              <p className="mt-3 max-w-xl leading-relaxed text-teal-100">
                Join Sahara, set your own availability and rates, and reach clients who need you — in English or
                Nepali. We verify every licence before you appear in the directory.
              </p>
              <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-teal-100">
                {["Set your own rates", "Choose your hours", "Zero listing fees"].map((x) => (
                  <li key={x} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-teal-300" /> {x}
                  </li>
                ))}
              </ul>
            </div>
            <Link href="/apply" className="shrink-0">
              <Button variant="secondary" className="border-white/30 bg-white px-6 py-3 text-base text-teal-900 hover:border-white hover:text-teal-800">
                Apply to join <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- final CTA ---------------- */}
      <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 ring-1 ring-teal-100">
          <HeartHandshake className="h-7 w-7" />
        </span>
        <h2 className="mt-5 text-3xl text-stone-900 sm:text-4xl">The first step is the smallest one.</h2>
        <p className="mx-auto mt-3 max-w-xl text-stone-500">
          Create a private account, answer a few gentle questions, and we&apos;ll help you find the right person
          to talk to. It takes two minutes.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href={user ? "/dashboard" : "/register"}>
            <Button className="px-7 py-3 text-base">{user ? "Go to dashboard" : "Create your account"} <ArrowRight className="h-4 w-4" /></Button>
          </Link>
          <Link href="/talk">
            <Button variant="ghost" className="px-7 py-3 text-base">I just want to talk</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
