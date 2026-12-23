"use client";

import { HeartHandshake, LayoutDashboard, LifeBuoy, Menu, NotebookPen, Sprout, Users, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuth } from "@/lib/auth";
import { Avatar, Badge } from "./ui";

const PUBLIC_LINKS = [
  { href: "/professionals", label: "Find a counsellor" },
  { href: "/support", label: "Support library" },
  { href: "/talk", label: "Just talk" },
];

const AUTHED_LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/bookings", label: "My sessions", icon: Users },
  { href: "/journal", label: "Journal", icon: NotebookPen },
  { href: "/support", label: "Support library", icon: Sprout },
];

function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span
      className={`flex items-center justify-center rounded-xl bg-gradient-to-br from-teal-700 to-teal-900 text-white shadow-sm ${className}`}
    >
      <HeartHandshake className="h-[55%] w-[55%]" />
    </span>
  );
}

export function Navbar() {
  const { user, mode, logout, lang, setLang } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = user ? AUTHED_LINKS : PUBLIC_LINKS;

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled
          ? "border-stone-200 bg-paper/90 shadow-[0_1px_12px_rgba(28,25,23,0.06)] backdrop-blur-md"
          : "border-transparent bg-paper/80 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2.5">
          <LogoMark className="h-9 w-9 transition group-hover:scale-105" />
          <span className="text-[1.35rem] font-semibold tracking-tight text-stone-900" style={{ fontFamily: "var(--font-display)" }}>
            Sahara
            <span className="ml-1.5 hidden align-middle text-xs font-semibold text-stone-400 sm:inline">सहारा</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 md:flex">
          {links.map((l) => {
            const active = pathname === l.href || pathname.startsWith(l.href + "/") || (l.href !== "/" && pathname.startsWith(l.href));
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-2 text-sm transition ${
                  active ? "bg-teal-50 font-semibold text-teal-800" : "font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {mode === "demo" && (
            <span className="hidden whitespace-nowrap lg:block">
              <Badge tone="violet">Demo mode</Badge>
            </span>
          )}
          <button
            onClick={() => setLang(lang === "en" ? "ne" : "en")}
            className="whitespace-nowrap rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-bold text-stone-600 transition hover:border-teal-500 hover:text-teal-700"
            aria-label="Toggle language"
          >
            {lang === "en" ? "EN | ने" : "ने | EN"}
          </button>

          <Link
            href="/crisis"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
          >
            <LifeBuoy className="h-4 w-4" />
            <span>Crisis<span className="hidden sm:inline"> help</span></span>
          </Link>

          {user ? (
            <div className="flex items-center gap-1.5">
              <Link href="/profile" className="hidden rounded-full ring-2 ring-white sm:block" title="Profile">
                <Avatar name={user.email} className="h-9 w-9 text-sm" />
              </Link>
              <button
                onClick={logout}
                className="hidden rounded-lg px-3 py-2 text-sm font-medium text-stone-500 transition hover:text-stone-900 md:block"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 md:flex">
              <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium text-stone-600 transition hover:text-stone-900">
                Log in
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-teal-800 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-900"
              >
                Get started
              </Link>
            </div>
          )}

          <button
            className="rounded-lg p-2 text-stone-600 transition hover:bg-stone-100 md:hidden"
            onClick={() => setOpen(!open)}
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-stone-200 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-100"
              >
                {l.label}
              </Link>
            ))}
            <Link href="/crisis" className="rounded-xl bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100">
              Crisis help — 24/7
            </Link>
            {user ? (
              <>
                <Link href="/profile" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100">
                  Profile
                </Link>
                <button
                  onClick={logout}
                  className="rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-stone-700 hover:bg-stone-100"
                >
                  Log out
                </button>
              </>
            ) : (
              <div className="mt-2 flex gap-2">
                <Link
                  href="/login"
                  className="flex-1 rounded-xl border border-stone-300 px-4 py-2.5 text-center text-sm font-semibold text-stone-700"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="flex-1 rounded-xl bg-teal-800 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get started
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 bg-stone-950 text-stone-300">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-2.5 text-lg font-semibold text-white" style={{ fontFamily: "var(--font-display)" }}>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white">
              <HeartHandshake className="h-4 w-4" />
            </span>
            Sahara <span className="text-sm font-normal text-stone-400">सहारा — support</span>
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-stone-400">
            Affordable, confidential online counselling for Nepal — in English and Nepali. You don&apos;t have to
            carry it alone.
          </p>
          <p className="mt-4 text-xs text-stone-500">
            eSewa &amp; Khalti accepted · Sessions from NPR 800
          </p>
        </div>

        <div className="text-sm">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-stone-500">Explore</p>
          <ul className="space-y-2.5 text-stone-400">
            <li><Link href="/professionals" className="transition hover:text-teal-300">Find a counsellor</Link></li>
            <li><Link href="/support" className="transition hover:text-teal-300">Support library</Link></li>
            <li><Link href="/talk" className="transition hover:text-teal-300">I just want to talk</Link></li>
            <li><Link href="/apply" className="transition hover:text-teal-300">For professionals</Link></li>
          </ul>
        </div>

        <div className="text-sm">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-stone-500">Your space</p>
          <ul className="space-y-2.5 text-stone-400">
            <li><Link href="/dashboard" className="transition hover:text-teal-300">Dashboard</Link></li>
            <li><Link href="/bookings" className="transition hover:text-teal-300">My sessions</Link></li>
            <li><Link href="/journal" className="transition hover:text-teal-300">Private journal</Link></li>
            <li><Link href="/profile" className="transition hover:text-teal-300">Profile</Link></li>
          </ul>
        </div>

        <div className="text-sm">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-rose-400">Immediate help</p>
          <p className="text-sm leading-relaxed text-stone-400">
            If you are in crisis, call the{" "}
            <Link href="/crisis" className="font-semibold text-rose-300 underline decoration-rose-800 underline-offset-2 hover:text-rose-200">
              24/7 helplines
            </Link>{" "}
            right away. Sahara is not an emergency service.
          </p>
        </div>
      </div>

      <div className="border-t border-stone-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-stone-500 sm:px-6">
          <p>© {new Date().getFullYear()} Sahara. A demo frontend for the internproject counselling platform.</p>
          <p className="inline-flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            All sessions are confidential and licence-verified
          </p>
        </div>
      </div>
    </footer>
  );
}
