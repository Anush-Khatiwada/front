"use client";

import { Clock, MessageSquare, Mic, Video } from "lucide-react";
import Link from "next/link";

import { useAuth } from "@/lib/auth";
import { fmtPrice, loc } from "@/lib/format";
import type { Professional } from "@/lib/types";
import { Avatar, Badge } from "./ui";

const TYPE_ICONS: Record<string, typeof Video> = { video: Video, audio: Mic, chat: MessageSquare };

export function ProfessionalCard({ pro }: { pro: Professional }) {
  const { lang } = useAuth();
  return (
    <Link href={`/professionals/${pro.id}`} className="group block">
      <div className="card card-hover h-full p-5">
        <div className="flex items-start gap-4">
          <Avatar name={pro.display_name} className="h-14 w-14 shrink-0 text-lg" />
          <div className="min-w-0">
            <p className="truncate font-semibold text-stone-900 transition group-hover:text-teal-800">{pro.display_name}</p>
            <p className="mt-0.5 line-clamp-2 text-sm leading-relaxed text-stone-500">{loc(pro.headline, lang)}</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {pro.specialities.slice(0, 3).map((s) => (
            <Badge key={s.id} tone="teal">
              {loc(s.name, lang)}
            </Badge>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-stone-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> {pro.years_experience} yrs experience
          </span>
          <span className="inline-flex items-center gap-1">
            {pro.session_types.map((t) => {
              const Icon = TYPE_ICONS[t] ?? Video;
              return <Icon key={t} className="h-3.5 w-3.5" />;
            })}
            {pro.session_types.join(" · ")}
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3.5">
          <p className="font-semibold text-stone-900">
            {fmtPrice(pro.session_rate)}
            <span className="text-xs font-medium text-stone-400"> / session</span>
          </p>
          <div className="flex gap-1.5">
            {pro.offers_free_intro && <Badge tone="green">Free intro</Badge>}
            {pro.languages.includes("ne") && <Badge tone="violet">नेपाली</Badge>}
          </div>
        </div>
      </div>
    </Link>
  );
}
