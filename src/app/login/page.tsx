"use client";

import { HeartHandshake, Lock, ShieldCheck, Star } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

import { Button, Card, ErrorText, Field, Input } from "@/components/ui";
import { login } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { safeNextPath } from "@/lib/redirect";

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const me = await login(email.trim(), password);
      const safeNext = safeNextPath(next, window.location.origin);
      if (!me.is_onboarded) router.replace("/onboarding");
      else router.replace(safeNext ?? "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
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
                &ldquo;You don&apos;t have to carry it alone.&rdquo;
              </p>
            </div>
            <ul className="mt-10 space-y-3 text-sm text-teal-100">
              <li className="flex items-center gap-2.5">
                <ShieldCheck className="h-4.5 w-4.5 text-teal-300" /> Licence-verified professionals
              </li>
              <li className="flex items-center gap-2.5">
                <Lock className="h-4.5 w-4.5 text-teal-300" /> Journal encrypted, readable only by you
              </li>
              <li className="flex items-center gap-2.5">
                <Star className="h-4.5 w-4.5 text-teal-300" /> Sessions in English &amp; Nepali, from NPR 800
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
            <h1 className="mt-4 text-center text-2xl text-stone-900 md:mt-0">Welcome back</h1>
            <p className="mt-1.5 text-center text-sm text-stone-500">Log in to continue your journey.</p>

            <form onSubmit={submit} className="mt-7 space-y-4">
              <Field label="Email">
                <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" />
              </Field>
              <Field label="Password">
                <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" autoComplete="current-password" />
              </Field>
              <ErrorText>{error}</ErrorText>
              <Button type="submit" loading={loading} className="w-full py-3">Log in</Button>
            </form>

            <p className="mt-6 text-center text-sm text-stone-500">
              New here?{" "}
              <Link href="/register" className="font-semibold text-teal-800 hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>

        <Card className="mt-5 border-dashed bg-teal-50/50 p-4 text-center text-sm text-stone-600">
          <span className="font-bold text-teal-800">Demo account:</span> aasha@example.com ·{" "}
          <span className="font-mono text-xs">Sahara@123</span>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
