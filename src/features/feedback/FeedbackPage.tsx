import { useState, type FormEvent } from "react";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import Field, { inputClass } from "../../components/Field";
import PageHeader from "../../components/PageHeader";
import type { FeedbackItem, FeedbackKind, FeedbackStatus } from "../../types/feedback";
import { formatDate } from "../../utils/format";
import { useAuth } from "../auth/authContext";
import { useFeedbackItems } from "./useFeedbackItems";

const KIND_LABELS: Record<FeedbackKind, string> = { idea: "Idee", bug: "Fehler" };

export default function FeedbackPage() {
  const { weddingId } = useAuth();
  const feedback = useFeedbackItems(weddingId);
  const [filter, setFilter] = useState<FeedbackStatus>("open");

  const openCount = feedback.items.filter((item) => item.status === "open").length;
  const doneCount = feedback.items.length - openCount;
  const visible = feedback.items.filter((item) => item.status === filter);

  return (
    <>
      <PageHeader title="Ideen & Fehler" />
      <p className="-mt-4 mb-6 text-sm text-stone-500">
        Hier könnt ihr Ideen festhalten und Fehler melden. Beide Partner sehen die Liste.
      </p>

      <NewFeedbackForm onSubmit={feedback.add} />

      {feedback.error && <p className="mt-4 text-sm text-rose-700">{feedback.error}</p>}

      <div className="mt-8 flex gap-2" role="tablist" aria-label="Status">
        <FilterTab label={`Offen (${openCount})`} active={filter === "open"} onSelect={() => setFilter("open")} />
        <FilterTab label={`Erledigt (${doneCount})`} active={filter === "done"} onSelect={() => setFilter("done")} />
      </div>

      <div className="mt-4">
        {feedback.loading ? (
          <p className="py-8 text-center text-stone-500">Wird geladen …</p>
        ) : feedback.items.length === 0 ? (
          <EmptyState
            title="Noch nichts festgehalten"
            description="Hast du eine Idee oder ist dir etwas aufgefallen? Schreib es oben hinein."
          />
        ) : visible.length === 0 ? (
          <p className="py-8 text-center text-stone-500">
            {filter === "open" ? "Keine offenen Einträge." : "Noch nichts erledigt."}
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {visible.map((item) => (
              <FeedbackRow
                key={item.id}
                item={item}
                onToggle={() => feedback.setStatus(item.id, item.status === "open" ? "done" : "open")}
                onDelete={() => feedback.remove(item.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </>
  );
}

function FilterTab({ label, active, onSelect }: { label: string; active: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onSelect}
      className={`rounded-full border px-3 py-1 text-sm ${
        active ? "border-accent bg-accent text-white" : "border-stone-300 bg-white text-stone-600"
      }`}
    >
      {label}
    </button>
  );
}

function NewFeedbackForm({ onSubmit }: { onSubmit: (input: { kind: FeedbackKind; title: string; details: string }) => Promise<boolean> }) {
  const [kind, setKind] = useState<FeedbackKind>("idea");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return; // "required" does not catch whitespace-only input

    setBusy(true);
    const saved = await onSubmit({ kind, title: trimmedTitle, details: details.trim() });
    setBusy(false);
    if (saved) {
      setTitle("");
      setDetails("");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-5">
      <div className="flex gap-2" role="group" aria-label="Art">
        {(["idea", "bug"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={kind === value}
            onClick={() => setKind(value)}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              kind === value ? "border-accent bg-accent text-white" : "border-stone-300 bg-white text-stone-600"
            }`}
          >
            {KIND_LABELS[value]}
          </button>
        ))}
      </div>
      <Field label={kind === "idea" ? "Idee" : "Was ist passiert?"}>
        <input className={inputClass} required value={title} onChange={(event) => setTitle(event.target.value)} />
      </Field>
      <Field label="Details (optional)">
        <textarea className={`${inputClass} min-h-20`} value={details} onChange={(event) => setDetails(event.target.value)} />
      </Field>
      <div className="flex justify-end">
        <Button type="submit" disabled={busy}>
          {busy ? "Wird gespeichert …" : "Festhalten"}
        </Button>
      </div>
    </form>
  );
}

function FeedbackRow({
  item,
  onToggle,
  onDelete,
}: {
  item: FeedbackItem;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const isDone = item.status === "done";
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-start sm:justify-between">
      <div className={`min-w-0 ${isDone ? "text-stone-400 line-through" : ""}`}>
        <p className="text-xs text-stone-500">
          {KIND_LABELS[item.kind]} · {formatDate(item.created_at.slice(0, 10))}
        </p>
        <p className="break-words font-medium">{item.title}</p>
        {item.details && <p className="mt-1 whitespace-pre-line break-words text-sm text-stone-600">{item.details}</p>}
      </div>
      <div className="flex shrink-0 gap-2">
        <Button variant="secondary" onClick={onToggle}>
          {isDone ? "Wieder öffnen" : "Erledigt"}
        </Button>
        <Button variant="secondary" onClick={onDelete}>
          Löschen
        </Button>
      </div>
    </li>
  );
}
