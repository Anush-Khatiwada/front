"use client";

import { BadgeCheck, CheckCircle2, Stethoscope } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { Badge, Button, Card, ErrorText, Field, Input, PageHeader, Select, Spinner, Textarea } from "@/components/ui";
import { applyProfessional, getProfessionalApplication, listProfessionals } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { loc } from "@/lib/format";
import { SESSION_TYPE_LABELS, type Lang, type Speciality } from "@/lib/types";

function Apply() {
  const { user, loading: authLoading, refreshUser } = useAuth();
  const [specialities, setSpecialities] = useState<Speciality[]>([]);
  const [loading, setLoading] = useState(true);
  const [applicationLoading, setApplicationLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [applicationStatus, setApplicationStatus] = useState<
    "pending" | "verified" | "rejected" | null
  >(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    display_name: "",
    headline: "",
    bio: "",
    languages: ["en"] as string[],
    years_experience: "0",
    license_number: "",
    session_rate: "1500",
    session_types: ["video"] as string[],
    offers_free_intro: false,
    speciality_slugs: [] as string[],
  });

  useEffect(() => {
    // the directory endpoint carries specialities; reuse it to build the multi-select
    listProfessionals()
      .then((pros) => {
        const map = new Map<string, Speciality>();
        for (const p of pros) for (const s of p.specialities) map.set(s.slug, s);
        setSpecialities([...map.values()]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setApplicationStatus(null);
      return;
    }

    let active = true;
    setApplicationLoading(true);
    getProfessionalApplication()
      .then(({ verification_status }) => {
        if (active) {
          setApplicationStatus(verification_status);
          if (verification_status === "verified") void refreshUser();
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Could not check application status");
        }
      })
      .finally(() => {
        if (active) setApplicationLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authLoading, user?.id, refreshUser]);

  function toggle(list: string[], value: string): string[] {
    return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const specIds = specialities
        .filter((s) => form.speciality_slugs.includes(s.slug))
        .map((s) => s.id);
      await applyProfessional({
        display_name: form.display_name,
        headline: { en: form.headline, ne: form.headline },
        bio: { en: form.bio, ne: form.bio },
        specialities: specIds,
        languages: form.languages,
        years_experience: Number(form.years_experience) || 0,
        license_number: form.license_number,
        session_rate: form.session_rate,
        session_types: form.session_types,
        offers_free_intro: form.offers_free_intro,
      });
      setApplicationStatus("pending");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit the application");
    } finally {
      setSaving(false);
    }
  }

  if (loading || authLoading || applicationLoading) return <Spinner label="Loading…" />;

  if (applicationStatus === "pending") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
        <Card className="p-8">
          <CheckCircle2 className="mx-auto h-14 w-14 text-amber-600" />
          <h1 className="mt-4 text-2xl font-extrabold text-stone-800">Application under review</h1>
          <p className="mt-2 text-stone-500">
            Our team reviews every licence manually. Your account will become a professional only after
            your application is approved.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/dashboard"><Button>Go to dashboard</Button></Link>
          </div>
        </Card>
      </div>
    );
  }

  if (applicationStatus === "verified" || user?.role === "professional") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
        <Card className="p-8">
          <BadgeCheck className="mx-auto h-14 w-14 text-emerald-600" />
          <h1 className="mt-4 text-2xl font-extrabold text-stone-800">Application approved</h1>
          <p className="mt-2 text-stone-500">Your professional profile is verified and active.</p>
        </Card>
      </div>
    );
  }

  if (applicationStatus === "rejected") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center sm:px-6">
        <Card className="p-8">
          <h1 className="text-2xl font-extrabold text-stone-800">Application not approved</h1>
          <p className="mt-2 text-stone-500">Please contact support if you have questions about the review.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="bg-wash min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <PageHeader
          eyebrow="For professionals"
          title="Join Sahara"
          description="Offer video, audio or chat sessions at rates you choose. We verify every licence before your profile goes live."
        />

        <Card className="mt-6 p-6 sm:p-7">
          <form onSubmit={submit} className="space-y-4">
            <Field label="Display name">
              <Input required value={form.display_name} onChange={(e) => setForm((f) => ({ ...f, display_name: e.target.value }))} placeholder="e.g. Dr. Sunita Rana" />
            </Field>
            <Field label="Headline" hint="One line clients see first.">
              <Input required value={form.headline} onChange={(e) => setForm((f) => ({ ...f, headline: e.target.value }))} placeholder="e.g. Clinical psychologist — anxiety and life transitions" />
            </Field>
            <Field label="Bio">
              <Textarea rows={5} required value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} placeholder="Tell clients who you help and how you work…" />
            </Field>

            <Field label="Specialities" hint="Pick the focus areas you work with.">
              <div className="flex flex-wrap gap-2">
                {specialities.map((s) => (
                  <button
                    key={s.slug}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, speciality_slugs: toggle(f.speciality_slugs, s.slug) }))}
                    className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                      form.speciality_slugs.includes(s.slug) ? "border-teal-600 bg-teal-700 text-white" : "border-stone-300 bg-white text-stone-600 hover:border-teal-400"
                    }`}
                  >
                    {loc(s.name, "en")}
                  </button>
                ))}
              </div>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Years of experience">
                <Input type="number" min={0} max={60} value={form.years_experience} onChange={(e) => setForm((f) => ({ ...f, years_experience: e.target.value }))} />
              </Field>
              <Field label="Session rate (NPR)">
                <Input type="number" min={0} step={100} value={form.session_rate} onChange={(e) => setForm((f) => ({ ...f, session_rate: e.target.value }))} />
              </Field>
            </div>

            <Field label="Languages you counsel in">
              <div className="flex gap-2">
                {(["en", "ne"] as Lang[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, languages: toggle(f.languages, l) }))}
                    className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                      form.languages.includes(l) ? "border-teal-600 bg-teal-50 text-teal-800" : "border-stone-200 text-stone-600 hover:border-teal-400"
                    }`}
                  >
                    {l === "en" ? "English" : "नेपाली"}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Session formats you offer">
              <div className="flex flex-wrap gap-2">
                {Object.entries(SESSION_TYPE_LABELS).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, session_types: toggle(f.session_types, value) }))}
                    className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                      form.session_types.includes(value) ? "border-teal-600 bg-teal-50 text-teal-800" : "border-stone-200 text-stone-600 hover:border-teal-400"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Licence / registration number" hint="Verified manually by our team before you appear in the directory.">
              <Input required value={form.license_number} onChange={(e) => setForm((f) => ({ ...f, license_number: e.target.value }))} placeholder="e.g. NPC-2024-1234" />
            </Field>

            <label className="flex items-center gap-3 rounded-xl border border-stone-200 p-3.5">
              <input
                type="checkbox"
                checked={form.offers_free_intro}
                onChange={(e) => setForm((f) => ({ ...f, offers_free_intro: e.target.checked }))}
                className="h-4 w-4 accent-teal-700"
              />
              <span className="text-sm font-semibold text-stone-700">Offer a free intro session to new clients</span>
            </label>

            <ErrorText>{error}</ErrorText>
            <Button type="submit" loading={saving} className="w-full py-3">
              <Stethoscope className="h-4 w-4" /> Submit application
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default function ApplyPage() {
  return (
    <Apply />
  );
}
