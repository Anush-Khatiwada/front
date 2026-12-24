"use client";

import { useParams } from "next/navigation";

import { Card, PageHeader } from "@/components/ui";

export default function DemoRoomPage() {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader eyebrow="Demo session" title="Your session room" />
      <Card className="mt-6 p-6">
        <p className="text-sm leading-relaxed text-stone-600">
          This demo room does not connect to a real meeting. In live mode, your private provider link is available only to the booked participants near the session time.
        </p>
        <p className="mt-3 text-xs text-stone-400">Booking {id}</p>
      </Card>
    </div>
  );
}
