"use client";

import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { ProfessionalCard } from "@/components/ProfessionalCard";
import { Badge, ErrorText, Input, PageHeader, Spinner } from "@/components/ui";
import { listProfessionals } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { loc } from "@/lib/format";
import type { Professional } from "@/lib/types";

export default function ProfessionalsPage() {
  const { lang } = useAuth();
  const [pros, setPros] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [speciality, setSpeciality] = useState("");

  // allow links such as /professionals?speciality=anxiety
  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get("speciality");
    if (s) setSpeciality(s);
  }, []);
  const [language, setLanguage] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    listProfessionals({ speciality: speciality || undefined, language: language || undefined, search: search || undefined })
      .then(setPros)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load the directory"))
      .finally(() => setLoading(false));
  }, [speciality, language, search]);

  const specialities = useMemo(() => {
    const slugs = new Map<string, string>();
    for (const p of pros) {
      for (const s of p.specialities) slugs.set(s.slug, loc(s.name, lang));
    }
    return [...slugs.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [pros, lang]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageHeader
        eyebrow="The directory"
        title="Find your counsellor"
        description="Verified professionals, real availability, sessions from NPR 800 — by video, audio or chat."
      />

      {/* filters */}
      <div className="mt-8 space-y-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, focus or speciality…"
            className="pl-10"
          />
        </div>

        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
          <FilterChip active={speciality === ""} onClick={() => setSpeciality("")}>All focus areas</FilterChip>
          {specialities.map(([slug, name]) => (
            <FilterChip key={slug} active={speciality === slug} onClick={() => setSpeciality(speciality === slug ? "" : slug)}>
              {name}
            </FilterChip>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          <FilterChip active={language === ""} onClick={() => setLanguage("")}>Any language</FilterChip>
          <FilterChip active={language === "en"} onClick={() => setLanguage(language === "en" ? "" : "en")}>English</FilterChip>
          <FilterChip active={language === "ne"} onClick={() => setLanguage(language === "ne" ? "" : "ne")}>नेपाली</FilterChip>
        </div>
      </div>

      {error && <div className="mt-6"><ErrorText>{error}</ErrorText></div>}

      {loading ? (
        <Spinner label="Loading counsellors…" />
      ) : pros.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white/60 p-10 text-center text-stone-500">
          No counsellors match those filters yet. Try clearing the search.
        </p>
      ) : (
        <>
          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-stone-500">
              <span className="font-bold text-stone-700">{pros.length}</span> counsellor{pros.length !== 1 && "s"} accepting clients
            </p>
            <Badge tone="teal">All licence-verified</Badge>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pros.map((p) => (
              <ProfessionalCard key={p.id} pro={p} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
        active ? "border-teal-600 bg-teal-700 text-white" : "border-stone-300 bg-white text-stone-600 hover:border-teal-400 hover:text-teal-700"
      }`}
    >
      {children}
    </button>
  );
}
