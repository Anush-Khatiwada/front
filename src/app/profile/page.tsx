"use client";

import { BadgeCheck, LogOut, Save, Stethoscope } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { RequireAuth } from "@/components/RequireAuth";
import { Avatar, Badge, Button, Card, ErrorText, Field, Input, PageHeader, Select } from "@/components/ui";
import { updateMe } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import type { Lang } from "@/lib/types";

function Profile() {
  const { user, refreshUser, logout } = useAuth();
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [language, setLanguage] = useState<Lang>(user?.preferred_language ?? "en");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);
    try {
      await updateMe({ phone, preferred_language: language });
      await refreshUser();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSaving(false);
    }
  }

  if (!user) return null;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader
        eyebrow="Your account"
        title="Profile"
        description="Manage your contact details, language preference and application status."
      />

      <Card className="mt-6 p-6">
        <div className="flex items-center gap-4">
          <Avatar name={user.email} className="h-16 w-16 text-xl" />
          <div className="min-w-0">
            <p className="truncate font-bold text-stone-800">{user.email}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              <Badge tone={user.role === "professional" ? "violet" : "teal"}>
                {user.role === "professional" && <BadgeCheck className="h-3 w-3" />}
                <span className="capitalize">{user.role}</span>
              </Badge>
              <Badge tone="stone">Member since {fmtDate(user.date_joined)}</Badge>
              <Badge tone={user.is_onboarded ? "green" : "amber"}>
                {user.is_onboarded ? "Onboarded" : "Onboarding pending"}
              </Badge>
            </div>
          </div>
        </div>

        <form onSubmit={save} className="mt-6 space-y-4 border-t border-stone-100 pt-6">
          <Field label="Email">
            <Input value={user.email} disabled />
          </Field>
          <Field label="Phone" hint="Used for session reminders">
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+977…" />
          </Field>
          <Field label="Preferred language">
            <Select value={language} onChange={(e) => setLanguage(e.target.value as Lang)}>
              <option value="en">English</option>
              <option value="ne">नेपाली (Nepali)</option>
            </Select>
          </Field>
          <ErrorText>{error}</ErrorText>
          {saved && (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-semibold text-emerald-700">
              Saved.
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {!user.is_onboarded ? (
              <Link href="/onboarding">
                <Button variant="secondary">Finish onboarding</Button>
              </Link>
            ) : (
              <Link href="/onboarding" className="text-sm font-semibold text-teal-700 hover:underline">
                Retake the matching questionnaire
              </Link>
            )}
            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" /> Save changes
            </Button>
          </div>
        </form>
      </Card>

      {user.role !== "professional" && (
        <Card className="mt-6 flex flex-wrap items-center gap-4 p-6">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Stethoscope className="h-5 w-5" />
          </span>
          <div className="flex-1">
            <p className="font-bold text-stone-800">Practise as a professional?</p>
            <p className="text-sm text-stone-500">Apply once, get verified by our team, then set your own availability.</p>
          </div>
          <Link href="/apply">
            <Button variant="secondary">Apply</Button>
          </Link>
        </Card>
      )}

      <Card className="mt-6 border-rose-100 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-bold text-stone-800">Log out</p>
            <p className="text-sm text-stone-500">You can always log back in — your journal stays encrypted.</p>
          </div>
          <Button variant="secondary" onClick={logout}>
            <LogOut className="h-4 w-4" /> Log out
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <RequireAuth>
      <Profile />
    </RequireAuth>
  );
}
