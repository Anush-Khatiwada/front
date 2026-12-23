"use client";

import { X } from "lucide-react";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "soft";

export function Button({
  variant = "primary",
  loading,
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  const styles: Record<Variant, string> = {
    primary:
      "bg-teal-800 text-white shadow-sm hover:bg-teal-900 active:bg-teal-950 focus-visible:ring-teal-600/40",
    secondary:
      "bg-white text-teal-900 border border-stone-300 shadow-sm hover:border-teal-600 hover:text-teal-800 focus-visible:ring-teal-600/30",
    ghost: "bg-transparent text-stone-600 hover:bg-stone-100 hover:text-stone-900 focus-visible:ring-stone-400/40",
    danger: "bg-rose-600 text-white shadow-sm hover:bg-rose-700 focus-visible:ring-rose-600/40",
    soft: "bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100 focus-visible:ring-teal-600/30",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]} ${className}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

export function Card({ className = "", children, hover }: { className?: string; children: ReactNode; hover?: boolean }) {
  return <div className={`card ${hover ? "card-hover" : ""} ${className}`}>{children}</div>;
}

type BadgeTone = "teal" | "amber" | "rose" | "stone" | "violet" | "green" | "blue";

export function Badge({ tone = "stone", className = "", children }: { tone?: BadgeTone; className?: string; children: ReactNode }) {
  const tones: Record<BadgeTone, string> = {
    teal: "bg-teal-50 text-teal-700 border-teal-200",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
    rose: "bg-rose-50 text-rose-700 border-rose-200",
    stone: "bg-stone-100 text-stone-600 border-stone-200",
    violet: "bg-violet-50 text-violet-700 border-violet-200",
    green: "bg-emerald-50 text-emerald-700 border-emerald-200",
    blue: "bg-sky-50 text-sky-700 border-sky-200",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function Field({ label, error, children, hint }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-stone-700">{label}</span>
      {children}
      {hint && !error && <span className="mt-1.5 block text-xs text-stone-500">{hint}</span>}
      {error && <span className="mt-1.5 block text-xs font-medium text-rose-600">{error}</span>}
    </label>
  );
}

const CONTROL =
  "w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-800 shadow-[inset_0_1px_2px_rgba(28,25,23,0.04)] placeholder:text-stone-400 transition focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/10";

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${CONTROL} ${className}`} {...props} />;
}

export function Textarea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${CONTROL} leading-relaxed ${className}`} {...props} />;
}

export function Select({ className = "", children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${CONTROL} ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-stone-950/45 p-4 backdrop-blur-[6px] sm:items-center"
      onClick={onClose}
    >
      <div
        className={`fade-up card max-h-[90vh] w-full ${wide ? "max-w-2xl" : "max-w-lg"} overflow-y-auto rounded-2xl p-6 shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-5 flex items-center justify-between border-b border-stone-100 pb-4">
          <h2 className="text-xl text-stone-900">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ErrorText({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-medium text-rose-700">
      {children}
    </p>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-20 text-stone-400">
      <span className="h-7 w-7 animate-spin rounded-full border-[3px] border-teal-700 border-t-transparent" />
      {label && <p className="text-sm font-medium">{label}</p>}
    </div>
  );
}

export function EmptyState({ icon, title, body, action }: { icon?: ReactNode; title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-14 text-center">
      {icon && (
        <div className="mb-1 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">{icon}</div>
      )}
      <p className="font-semibold text-stone-800">{title}</p>
      {body && <p className="max-w-sm text-sm leading-relaxed text-stone-500">{body}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function Avatar({ name, className = "" }: { name: string; className?: string }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .filter((c) => /[A-Za-z\u0900-\u097F]/.test(c))
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div
      className={`flex items-center justify-center rounded-full bg-gradient-to-br from-teal-100 via-teal-50 to-violet-100 font-semibold text-teal-800 shadow-[inset_0_0_0_1px_rgba(15,118,110,0.12)] ${className}`}
    >
      {initials || "?"}
    </div>
  );
}

/* ---------- page building blocks ---------- */

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  center,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  center?: boolean;
  className?: string;
}) {
  const centered = center || !actions;
  return (
    <div
      className={`flex flex-wrap items-end justify-between gap-x-8 gap-y-4 ${center ? "text-center" : ""} ${className}`}
    >
      <div className={centered ? "mx-auto max-w-2xl" : "min-w-0"}>
        {eyebrow && <p className="eyebrow mb-2.5">{eyebrow}</p>}
        <h1 className="text-3xl text-stone-900 sm:text-4xl">{title}</h1>
        {description && <p className="mt-3 text-[15px] leading-relaxed text-stone-500">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-3">{actions}</div>}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className = "",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={`${align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"} ${className}`}>
      {eyebrow && <p className="eyebrow mb-2.5">{eyebrow}</p>}
      <h2 className="text-3xl text-stone-900 sm:text-[2rem]">{title}</h2>
      {description && <p className="mt-3 text-[15px] leading-relaxed text-stone-500">{description}</p>}
    </div>
  );
}

const STAT_TONES = {
  teal: "bg-teal-50 text-teal-700",
  violet: "bg-violet-50 text-violet-700",
  amber: "bg-amber-50 text-amber-700",
  emerald: "bg-emerald-50 text-emerald-700",
  rose: "bg-rose-50 text-rose-700",
} as const;

export function StatCard({
  icon,
  label,
  value,
  hint,
  tone = "teal",
}: {
  icon?: ReactNode;
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: keyof typeof STAT_TONES;
}) {
  return (
    <Card className="p-5" hover>
      <div className="flex items-center gap-3">
        {icon && <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${STAT_TONES[tone]}`}>{icon}</span>}
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-400">{label}</p>
          <p className="mt-0.5 text-xl font-bold text-stone-900">{value}</p>
        </div>
      </div>
      {hint && <p className="mt-3 border-t border-stone-100 pt-2.5 text-xs text-stone-500">{hint}</p>}
    </Card>
  );
}

export function Tabs<T extends string>({
  tabs,
  active,
  onChange,
  className = "",
}: {
  tabs: { id: T; label: string; count?: number }[];
  active: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <div className={`inline-flex rounded-xl border border-stone-200 bg-white p-1 shadow-sm ${className}`}>
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`rounded-lg px-4 py-1.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600/30 ${
            active === t.id ? "bg-teal-800 text-white shadow-sm" : "text-stone-500 hover:text-stone-900"
          }`}
        >
          {t.label}
          {typeof t.count === "number" && (
            <span className={`ml-1.5 text-xs ${active === t.id ? "text-teal-200" : "text-stone-400"}`}>{t.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
