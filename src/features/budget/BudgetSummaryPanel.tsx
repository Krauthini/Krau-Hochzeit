import { formatEuro } from "../../utils/format";
import type { BudgetSummary } from "./budgetSummary";

interface BudgetSummaryPanelProps {
  summary: BudgetSummary;
  onTargetChange: (target: number | null) => void;
}

export default function BudgetSummaryPanel({ summary, onTargetChange }: BudgetSummaryPanelProps) {
  const tiles = [
    { label: "Geplant", value: formatEuro(summary.planned) },
    { label: "Fest zugesagt", value: formatEuro(summary.committed) },
    { label: "Bezahlt", value: formatEuro(summary.paid) },
    {
      label: "Verbleibend",
      value: summary.remaining === null ? "–" : formatEuro(summary.remaining),
      negative: summary.remaining !== null && summary.remaining < 0,
    },
    { label: "Noch offen zu zahlen", value: formatEuro(summary.outstanding) },
  ];

  return (
    <section aria-label="Budgetübersicht" className="grid grid-cols-2 gap-3 md:grid-cols-3">
      <label className="flex flex-col gap-1 rounded-xl border border-stone-200 bg-white p-4">
        <span className="text-sm text-stone-500">Gesamtbudget (Ziel, €)</span>
        <input
          type="number"
          min={0}
          step="0.01"
          aria-label="Gesamtbudget"
          value={summary.target ?? ""}
          onChange={(event) => {
            const raw = event.target.value;
            onTargetChange(raw === "" ? null : Number(raw));
          }}
          className="w-full border-0 border-b border-stone-200 bg-transparent p-0 font-serif text-2xl focus:border-accent focus:outline-none focus:ring-0"
        />
      </label>
      {tiles.map((tile) => (
        <div key={tile.label} className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="text-sm text-stone-500">{tile.label}</div>
          <div className={`font-serif text-2xl ${tile.negative ? "text-rose-700" : ""}`}>{tile.value}</div>
        </div>
      ))}
    </section>
  );
}
