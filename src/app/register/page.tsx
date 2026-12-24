"use client";

import { HeartHandshake, Lock, ShieldCheck, Star } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { Button, ErrorText, Field, Input, Select } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { safeNextPath } from "@/lib/redirect";
import type { Lang } from "@/lib/types";

function RegisterForm() {
  const { register, login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const [form, setForm] = useState({ email: "", phone: "", password: "", confirm: "", preferred_language: "en" as Lang });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await register({
        email: form.email.trim(),
        phone: form.phone.trim(),
        preferred_language: form.preferred_language,
        password: form.password,
      });
      // auto-login via token endpoint after register
      await login(form.email.trim(), form.password);
      router.replace(safeNextPath(next, window.location.origin) ?? "/onboarding");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
      setLoading(false);
    }
  }

  return (
    <div className="bg-wash">
      <div className="mx-auto flex max-w-4xl flex-col px-4 py-14 sm:px-6 md:py-20">
        <div className="card grid overflow-hidden p-0 md:grid-cols-[0.9fr_1.1fr]">
          {/* brand panel */}
          <div className="relative hidden flex-col justify-between bg-gradient-to-br from-teal-900 via-teal-800 to-teal-700 p-8 text-white md:flex">
            <div>
              <p className="flex items-center gap-2.5 text-xl font-semibold" style={{ fontFamily: "var(--font-display)" }}>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                  <HeartHandshake className="h-5 w-5" />
                </span>
                Sahara
              </p>
              <p className="mt-8 text-2xl leading-snug" style={{ fontFamily: "var(--font-display)" }}>
                Private by design, made for Nepal.
              </p>
            </div>
            <ul className="mt-10 space-y-3 text-sm text-teal-100">
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="h-4.5 w-4.5 text-teal-300" /> Only verified professionals, ever
              </li>
              <li className="flex items-center gap-2.5">
                <Lock className="h-4.5 w-4.5 text-teal-300" /> Your journal stays yours — encrypted at rest
              </li>
              <li className="flex items-center gap-2.5">
                <Star className="h-4.5 w-4.5 text-teal-300" /> English &amp; नेपाली, everywhere in the app
              </li>
            </ul>
            <p className="mt-10 text-xs text-teal-200/70">Sahara सहारा — support, in your language.</p>
          </div>

          {/* form panel */}
          <div className="p-7 sm:p-9">
            <div className="md:hidden">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-800 text-white">
                <HeartHandshake className="h-6 w-6" />
              </span>
            </div>
            <h1 className="mt-4 text-center text-2xl text-stone-900 md:mt-0">Create your account</h1>
            <p className="mt-1.5 text-center text-sm text-stone-500">
              Next: a few gentle questions so we can match you well.
            </p>

            <form onSubmit={submit} className="mt-7 space-y-4">
              <Field label="Email">
                <Input type="email" required value={form.email} onChange={set("email")} placeholder="you@example.com" autoComplete="email" />
              </Field>
              <Field label="Phone" hint="Optional — used for session reminders (e.g. +97798XXXXXXXX)">
                <Input type="tel" value={form.phone} onChange={set("phone")} placeholder="+977…" autoComplete="tel" />
              </Field>
              <Field label="Preferred language">
                <Select value={form.preferred_language} onChange={set("preferred_language")}>
                  <option value="en">English</option>
                  <option value="ne">नेपाली (Nepali)</option>
                </Select>
              </Field>
              <Field label="Password" hint="At least 8 characters">
                <Input type="password" required minLength={8} value={form.password} onChange={set("password")} autoComplete="new-password" />
              </Field>
              <Field label="Confirm password">
                <Input type="password" required minLength={8} value={form.confirm} onChange={set("confirm")} autoComplete="new-password" />
              </Field>
              <ErrorText>{error}</ErrorText>
              <Button type="submit" loading={loading} className="w-full py-3">Create account</Button>
            </form>

            <p className="mt-6 text-center text-sm text-stone-500">
              Already have an account?{" "}
              <Link href="/login" className="font-semibold text-teal-800 hover:underline">
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense>
      <RegisterForm />
    </Suspense>
  );
}
