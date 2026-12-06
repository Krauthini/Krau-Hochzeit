import { useState } from "react";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import { CATEGORY_LABELS } from "../../lib/labels";
import type { BudgetEntry, BudgetEntryInput } from "../../types/budget";
import { formatEuro } from "../../utils/format";
import BudgetForm from "./BudgetForm";
import BudgetSummaryPanel from "./BudgetSummaryPanel";
import { groupByCategory, summarizeBudget } from "./budgetSummary";

// ponytail: state lives in memory only. Data is lost on reload until the
// Supabase layer replaces this state with server data.
export default function BudgetPage() {
  const [entries, setEntries] = useState<BudgetEntry[]>([]);
  const [target, setTarget] = useState<number | null>(null);
  // "new" opens an empty form, an entry opens it for editing, null is closed.
  const [editing, setEditing] = useState<BudgetEntry | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<BudgetEntry | null>(null);

  function saveEntry(input: BudgetEntryInput) {
    if (editing === "new") {
      setEntries((prev) => [...prev, { id: crypto.randomUUID(), ...input }]);
    } else if (editing) {
      const id = editing.id;
      setEntries((prev) => prev.map((entry) => (entry.id === id ? { ...entry, ...input } : entry)));
    }
    setEditing(null);
  }

  function removeEntry(id: string) {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  }

  // Deleting a budget entry always asks first.
  function requestDelete(entry: BudgetEntry) {
    setEditing(null);
    setPendingDelete(entry);
  }

  const isEditingExisting = editing !== null && editing !== "new";
  const summary = summarizeBudget(entries, target);
  const groups = groupByCategory(entries);

  return (
    <>
      <PageHeader
        title="Budget"
        action={entries.length > 0 && <Button onClick={() => setEditing("new")}>Neuer Posten</Button>}
      />

      <BudgetSummaryPanel summary={summary} onTargetChange={setTarget} />

      {entries.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Noch keine Budgetposten"
            description="Lege Posten für Location, Catering, Fotografie und weitere Kosten an. Die Summen oben aktualisieren sich automatisch."
            action={<Button onClick={() => setEditing("new")}>Ersten Posten anlegen</Button>}
          />
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-6">
          {groups.map((group) => (
            <section key={group.category} className="overflow-hidden rounded-xl border border-stone-200 bg-white">
              <header className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
                <h2 className="font-medium">{CATEGORY_LABELS[group.category]}</h2>
                <span className="text-sm text-stone-500">{formatEuro(group.planned)}</span>
              </header>
              <ul>
                {group.entries.map((entry) => (
                  <li key={entry.id} className="border-b border-stone-100 last:border-0">
                    <button
                      type="button"
                      onClick={() => setEditing(entry)}
                      className="flex w-full flex-col gap-1 px-4 py-3 text-left hover:bg-stone-50"
                    >
                      <span className="font-medium">{entry.description}</span>
                      <span className="text-xs text-stone-500">
                        Geplant {formatEuro(entry.budget_amount)} · Zugesagt {formatEuro(entry.committed_amount)} ·
                        Bezahlt {formatEuro(entry.paid_amount)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Dialog
        open={editing !== null}
        title={isEditingExisting ? "Posten bearbeiten" : "Neuer Posten"}
        onClose={() => setEditing(null)}
      >
        {editing !== null && (
          <BudgetForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? undefined : editing}
            onSave={saveEntry}
            onDelete={editing === "new" ? undefined : () => requestDelete(editing)}
            onCancel={() => setEditing(null)}
          />
        )}
      </Dialog>

      <Dialog open={pendingDelete !== null} title="Posten löschen?" onClose={() => setPendingDelete(null)}>
        <p className="text-stone-600">
          {pendingDelete ? `„${pendingDelete.description}“ wird aus dem Budget entfernt.` : ""}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setPendingDelete(null)}>
            Abbrechen
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (pendingDelete) removeEntry(pendingDelete.id);
              setPendingDelete(null);
            }}
          >
            Löschen
          </Button>
        </div>
      </Dialog>
    </>
  );
}
