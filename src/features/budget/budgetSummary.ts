import type { BudgetEntry } from "../../types/budget";
import { TASK_CATEGORIES, type TaskCategory } from "../../types/task";

// Money sums can drift by fractions of a cent, so round to cents after each step.
function roundCents(value: number): number {
  return Math.round(value * 100) / 100;
}

function total(entries: readonly BudgetEntry[], pick: (entry: BudgetEntry) => number): number {
  return roundCents(entries.reduce((sum, entry) => sum + pick(entry), 0));
}

/** The planned amount of one entry. Per-adult items are priced from the number of adults. */
export function plannedAmount(entry: BudgetEntry, adults: number): number {
  return entry.pricing === "per_adult"
    ? roundCents((entry.per_adult_amount ?? 0) * adults)
    : entry.budget_amount;
}

export interface BudgetSummary {
  /** Wedding budget target, or null if not set yet. */
  target: number | null;
  planned: number;
  committed: number;
  paid: number;
  /** Target minus committed. Null without a target. */
  remaining: number | null;
  /** Committed but not yet paid. */
  outstanding: number;
}

export function summarizeBudget(
  entries: readonly BudgetEntry[],
  target: number | null,
  adults: number,
): BudgetSummary {
  const planned = total(entries, (entry) => plannedAmount(entry, adults));
  const committed = total(entries, (entry) => entry.committed_amount);
  const paid = total(entries, (entry) => entry.paid_amount);
  return {
    target,
    planned,
    committed,
    paid,
    remaining: target === null ? null : roundCents(target - committed),
    outstanding: roundCents(committed - paid),
  };
}

export interface BudgetGroup {
  category: TaskCategory;
  entries: BudgetEntry[];
  planned: number;
}

/** Groups entries by category, in the fixed category order, skipping empty groups. */
export function groupByCategory(entries: readonly BudgetEntry[], adults: number): BudgetGroup[] {
  return TASK_CATEGORIES.map((category) => {
    const groupEntries = entries.filter((entry) => entry.category === category);
    return {
      category,
      entries: groupEntries,
      planned: total(groupEntries, (entry) => plannedAmount(entry, adults)),
    };
  }).filter((group) => group.entries.length > 0);
}
