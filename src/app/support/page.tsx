"use client";

import { ChevronDown, CheckCircle2, Clock3 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

import { Badge, Button, Card, ErrorText, Field, Modal, PageHeader, Spinner, Tabs, Textarea } from "@/components/ui";
import { createExerciseCompletion, listExerciseCompletions, listExercises, listSupportTopics } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { loc } from "@/lib/format";
import { EXERCISE_CATEGORY_LABELS, SECTION_LABELS, type Exercise, type ExerciseCompletion, type Section, type SupportTopic } from "@/lib/types";

function Support() {
  const { lang } = useAuth();
  const params = useSearchParams();
  const [tab, setTab] = useState<"topics" | "exercises">(params.get("tab") === "exercises" ? "exercises" : "topics");
  const [section, setSection] = useState<Section | "all">((params.get("section") as Section) ?? "all");
  const [topics, setTopics] = useState<SupportTopic[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [completions, setCompletions] = useState<ExerciseCompletion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openTopic, setOpenTopic] = useState<number | null>(null);
  const [openExercise, setOpenExercise] = useState<Exercise | null>(null);
  const [notes, setNotes] = useState("");
  const [marking, setMarking] = useState(false);

  const load = useCallback(() => {
    Promise.all([
      listSupportTopics(),
      listExercises().catch(() => []),
      listExerciseCompletions().catch(() => []),
    ])
      .then(([t, e, c]) => {
        setTopics(t);
        setExercises(e);
        setCompletions(c);
      })
      .catch((e2) => setError(e2 instanceof Error ? e2.message : "Could not load the support library"))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);
  useEffect(() => {
    const t = params.get("tab");
    if (t === "exercises") setTab("exercises");
    const s = params.get("section");
    if (s) setSection(s as Section);
  }, [params]);

  async function markComplete() {
    if (!openExercise) return;
    setMarking(true);
    try {
      await createExerciseCompletion({ exercise: openExercise.id, notes });
      setOpenExercise(null);
      setNotes("");
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save completion");
    } finally {
      setMarking(false);
    }
  }

  const shownTopics = section === "all" ? topics : topics.filter((t) => t.section === section);
  const completionCount = (exerciseId: number) => completions.filter((c) => c.exercise === exerciseId).length;

  if (loading) return <Spinner label="Loading the support library…" />;

  return (
    <div className="bg-wash min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <PageHeader
          eyebrow="Free · always available"
          title="Support library"
          description="Short, practical reads and guided exercises — written for relationships, stress and low mood. Work through them alone or bring them into a session."
        />

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Tabs
            tabs={[
              { id: "topics", label: "Topics" },
              { id: "exercises", label: "Exercises" },
            ]}
            active={tab}
            onChange={setTab}
          />
          {tab === "topics" && (
            <div className="no-scrollbar flex gap-2 overflow-x-auto">
              <button onClick={() => setSection("all")} className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-semibold ${section === "all" ? "border-teal-600 bg-teal-700 text-white" : "border-stone-300 bg-white text-stone-600"}`}>
                All
              </button>
              {(Object.keys(SECTION_LABELS) as Section[]).map((s) => (
                <button key={s} onClick={() => setSection(s)} className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-semibold ${section === s ? "border-teal-600 bg-teal-700 text-white" : "border-stone-300 bg-white text-stone-600"}`}>
                  {SECTION_LABELS[s]}
                </button>
              ))}
            </div>
          )}
        </div>

        <ErrorText>{error}</ErrorText>

        {/* topics */}
        {tab === "topics" && (
          <div className="mt-8 space-y-3">
            {shownTopics.map((t) => {
              const open = openTopic === t.id;
              return (
                <Card key={t.id}>
                  <button
                    onClick={() => setOpenTopic(open ? null : t.id)}
                    className="flex w-full items-center justify-between gap-4 p-5 text-left"
                  >
                    <span>
                      <Badge tone="violet" className="mb-1.5">{SECTION_LABELS[t.section]}</Badge>
                      <span className="block font-bold text-stone-800">{loc(t.title, lang)}</span>
                    </span>
                    <ChevronDown className={`h-5 w-5 shrink-0 text-stone-400 transition ${open ? "rotate-180" : ""}`} />
                  </button>
                  {open && (
                    <p className="border-t border-stone-100 px-5 py-4 text-[15px] leading-relaxed text-stone-600">
                      {loc(t.body, lang)}
                    </p>
                  )}
                </Card>
              );
            })}
            {shownTopics.length === 0 && (
              <p className="rounded-2xl border border-dashed border-stone-300 bg-white/60 p-10 text-center text-stone-500">
                No topics in this section yet.
              </p>
            )}
          </div>
        )}

        {/* exercises */}
        {tab === "exercises" && (
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {exercises.map((ex) => {
              const done = completionCount(ex.id);
              return (
                <Card key={ex.id} className="flex flex-col p-5">
                  <div className="flex items-center justify-between">
                    <Badge tone="teal">{EXERCISE_CATEGORY_LABELS[ex.category]}</Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-400">
                      <Clock3 className="h-3.5 w-3.5" /> {ex.duration_minutes} min
                    </span>
                  </div>
                  <h3 className="mt-3 font-bold text-stone-800">{loc(ex.title, lang)}</h3>
                  <p className="mt-1.5 flex-1 text-sm leading-relaxed text-stone-500">{loc(ex.description, lang)}</p>
                  {done > 0 && (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                      <CheckCircle2 className="h-4 w-4" /> Completed {done} time{done > 1 ? "s" : ""}
                    </p>
                  )}
                  <Button variant="soft" className="mt-4" onClick={() => setOpenExercise(ex)}>
                    {done > 0 ? "Practise again" : "Start exercise"}
                  </Button>
                </Card>
              );
            })}
          </div>
        )}

        <p className="mt-10 rounded-2xl border border-teal-200 bg-teal-50 p-4 text-center text-sm text-teal-800">
          Looking for one-to-one support?{" "}
          <Link href="/professionals" className="font-bold underline">Browse verified counsellors</Link> — sessions from NPR 800.
        </p>
      </div>

      {/* exercise modal */}
      <Modal open={!!openExercise} onClose={() => setOpenExercise(null)} title={openExercise ? loc(openExercise.title, lang) : ""} wide>
        {openExercise && (
          <div>
            <div className="flex items-center gap-2">
              <Badge tone="teal">{EXERCISE_CATEGORY_LABELS[openExercise.category]}</Badge>
              <Badge tone="stone"><Clock3 className="h-3 w-3" /> {openExercise.duration_minutes} min</Badge>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-stone-600">{loc(openExercise.description, lang)}</p>
            <ol className="mt-5 space-y-3">
              {openExercise.steps.en.map((step, i) => (
                <li key={i} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal-100 text-sm font-extrabold text-teal-800">
                    {i + 1}
                  </span>
                  <span className="pt-0.5 text-sm leading-relaxed text-stone-700">{step}</span>
                </li>
              ))}
            </ol>
            <div className="mt-6">
              <Field label="Reflection notes" hint="Optional — saved privately to your account.">
                <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="How did this exercise land? What did you notice?" />
              </Field>
            </div>
            <div className="mt-5 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setOpenExercise(null)}>Close</Button>
              <Button loading={marking} onClick={markComplete}>
                <CheckCircle2 className="h-4 w-4" /> Mark as done
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default function SupportPage() {
  return (
    <Suspense>
      <Support />
    </Suspense>
  );
}
