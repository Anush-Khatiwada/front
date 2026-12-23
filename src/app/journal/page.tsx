"use client";

import { Lock, NotebookPen, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { RequireAuth } from "@/components/RequireAuth";
import { Badge, Button, Card, EmptyState, ErrorText, Field, Input, Modal, PageHeader, Spinner, Textarea } from "@/components/ui";
import { createJournal, deleteJournal, listJournal, updateJournal } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { fmtDate } from "@/lib/format";
import { MOODS, type JournalEntry, type Mood } from "@/lib/types";

function moodBadge(value: string | undefined) {
  const m = MOODS.find((x) => x.value === value);
  if (!m) return <Badge tone="stone">No mood</Badge>;
  return (
    <Badge tone="stone" className="gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-full ${m.color}`} /> {m.label}
    </Badge>
  );
}

function Journal() {
  const { lang } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editor, setEditor] = useState<{ mode: "create" | "edit"; entry?: JournalEntry } | null>(null);
  const [form, setForm] = useState({ title: "", content: "", mood: "" as Mood | "" });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<JournalEntry | null>(null);

  function load() {
    listJournal()
      .then(setEntries)
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load your journal"))
      .finally(() => setLoading(false));
  }
  useEffect(load, []);

  function openCreate() {
    setForm({ title: "", content: "", mood: "" });
    setEditor({ mode: "create" });
  }
  function openEdit(entry: JournalEntry) {
    setForm({ title: entry.title, content: entry.content, mood: entry.mood });
    setEditor({ mode: "edit", entry });
  }

  async function save() {
    setSaving(true);
    setError("");
    try {
      if (editor?.mode === "create") {
        await createJournal(form);
      } else if (editor?.entry) {
        await updateJournal(editor.entry.id, form);
      }
      setEditor(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save the entry");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteJournal(deleteTarget.id);
      setDeleteTarget(null);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete the entry");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner label="Decrypting your journal…" />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <PageHeader
        eyebrow="Your private space"
        title="Journal"
        description={
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-4 w-4 text-teal-700" /> Encrypted at rest — only you can read these.
          </span>
        }
        actions={<Button onClick={openCreate}><Plus className="h-4 w-4" /> New entry</Button>}
      />

      <ErrorText>{error}</ErrorText>

      {entries.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={<NotebookPen className="h-8 w-8" />}
            title="Your journal is empty"
            body="Write anything — today's weight, a win, a worry. Add a mood to track patterns over time."
            action={<Button onClick={openCreate}>Write the first entry</Button>}
          />
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {entries.map((e) => (
            <Card key={e.id} className="group p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {moodBadge(e.mood)}
                    <span className="text-xs font-semibold text-stone-400">{fmtDate(e.updated_at, lang)}</span>
                  </div>
                  {e.title && <h3 className="mt-2 font-bold text-stone-800">{e.title}</h3>}
                  <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-stone-600">{e.content}</p>
                </div>
                <div className="flex shrink-0 gap-1 opacity-60 transition group-hover:opacity-100">
                  <button onClick={() => openEdit(e)} className="rounded-lg p-2 text-stone-400 hover:bg-stone-100 hover:text-teal-700" aria-label="Edit">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button onClick={() => setDeleteTarget(e)} className="rounded-lg p-2 text-stone-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* create / edit modal */}
      <Modal open={!!editor} onClose={() => setEditor(null)} title={editor?.mode === "create" ? "New journal entry" : "Edit entry"} wide>
        <div className="space-y-4">
          <Field label="Title" hint="Optional">
            <Input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="e.g. A lighter week" />
          </Field>
          <Field label="How did today feel?">
            <div className="grid grid-cols-6 gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, mood: f.mood === m.value ? "" : m.value }))}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border px-1 py-2.5 text-xs font-bold transition ${
                    form.mood === m.value ? "border-teal-600 bg-teal-50 text-teal-800 ring-2 ring-teal-600/20" : "border-stone-200 text-stone-500 hover:border-teal-300"
                  }`}
                >
                  <span className={`h-3 w-3 rounded-full ${m.color}`} />
                  {m.label}
                </button>
              ))}
            </div>
          </Field>
          <Field label="What's on your mind?">
            <Textarea
              rows={8}
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              placeholder="Write freely — nobody else will ever read this…"
            />
          </Field>
          <ErrorText>{error}</ErrorText>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setEditor(null)}>Discard</Button>
            <Button onClick={save} loading={saving} disabled={!form.content.trim()}>
              {editor?.mode === "create" ? "Save entry" : "Save changes"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* delete confirm */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete this entry?">
        <p className="text-sm text-stone-600">
          &ldquo;{(deleteTarget?.title || deleteTarget?.content || "").slice(0, 60)}…&rdquo; will be permanently removed.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Keep it</Button>
          <Button variant="danger" loading={saving} onClick={confirmDelete}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}

export default function JournalPage() {
  return (
    <RequireAuth>
      <Journal />
    </RequireAuth>
  );
}
