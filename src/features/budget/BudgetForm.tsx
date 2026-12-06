import { useState, type FormEvent } from "react";
import Button from "../../components/Button";
import Field, { inputClass } from "../../components/Field";
import { CATEGORY_LABELS } from "../../lib/labels";
import { TASK_CATEGORIES, type TaskCategory } from "../../types/task";
import type { BudgetEntry, BudgetEntryInput, BudgetPricing } from "../../types/budget";

interface BudgetFormProps {
  initial?: BudgetEntry;
  onSave: (input: BudgetEntryInput) => void;
  onDelete?: () => void;
  onCancel: () => void;
}

// Empty amount fields count as 0. The browser already rejects negative numbers.
function toAmount(raw: string): number {
  return raw.trim() === "" ? 0 : Number(raw);
}

export default function BudgetForm({ initial, onSave, onDelete, onCancel }: BudgetFormProps) {
  const [category, setCategory] = useState<TaskCategory>(initial?.category ?? "venue");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [pricing, setPricing] = useState<BudgetPricing>(initial?.pricing ?? "fixed");
  const [planned, setPlanned] = useState(initial?.budget_amount?.toString() ?? "");
  const [perAdult, setPerAdult] = useState(initial?.per_adult_amount?.toString() ?? "");
  const [committed, setCommitted] = useState(initial?.committed_amount?.toString() ?? "");
  const [paid, setPaid] = useState(initial?.paid_amount?.toString() ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedDescription = description.trim();
    if (!trimmedDescription) return; // "required" does not catch whitespace-only input

    onSave({
      category,
      description: trimmedDescription,
      pricing,
      budget_amount: pricing === "fixed" ? toAmount(planned) : 0,
      per_adult_amount: pricing === "per_adult" ? toAmount(perAdult) : null,
      committed_amount: toAmount(committed),
      paid_amount: toAmount(paid),
      notes: notes.trim(),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Kategorie">
          <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value as TaskCategory)}>
            {TASK_CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {CATEGORY_LABELS[value]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Beschreibung">
          <input
            className={inputClass}
            required
            autoFocus
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Preisart">
          <select className={inputClass} value={pricing} onChange={(e) => setPricing(e.target.value as BudgetPricing)}>
            <option value="fixed">Fester Betrag</option>
            <option value="per_adult">Pro Erwachsenem</option>
          </select>
        </Field>
        {pricing === "fixed" ? (
          <Field label="Geplant (€)">
            <input type="number" min={0} step="0.01" className={inputClass} value={planned} onChange={(e) => setPlanned(e.target.value)} />
          </Field>
        ) : (
          <Field label="Pro Erwachsenem (€)">
            <input type="number" min={0} step="0.01" className={inputClass} value={perAdult} onChange={(e) => setPerAdult(e.target.value)} />
          </Field>
        )}
      </div>
      {pricing === "per_adult" && (
        <p className="-mt-2 text-sm text-stone-500">
          Gerechnet wird mit den Erwachsenen der Gästeliste (Gast plus Begleitung). Kinder werden nicht mitgerechnet.
        </p>
      )}

      <div className="grid grid-cols-2 gap-4">
        <Field label="Zugesagt (€)">
          <input type="number" min={0} step="0.01" className={inputClass} value={committed} onChange={(e) => setCommitted(e.target.value)} />
        </Field>
        <Field label="Bezahlt (€)">
          <input type="number" min={0} step="0.01" className={inputClass} value={paid} onChange={(e) => setPaid(e.target.value)} />
        </Field>
      </div>

      <Field label="Notizen">
        <textarea className={`${inputClass} min-h-24`} value={notes} onChange={(event) => setNotes(event.target.value)} />
      </Field>

      <div className="mt-2 flex items-center justify-between gap-2">
        {onDelete ? (
          <Button variant="danger" onClick={onDelete}>
            Löschen
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onCancel}>
            Abbrechen
          </Button>
          <Button type="submit">Speichern</Button>
        </div>
      </div>
    </form>
  );
}
