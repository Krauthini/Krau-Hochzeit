import type { TaskCategory } from "./task";

// Budget reuses the shared category list from tasks (see AGENTS.md section 11 and the plan).
export const BUDGET_PRICINGS = ["fixed", "per_adult"] as const;
export type BudgetPricing = (typeof BUDGET_PRICINGS)[number];

export interface BudgetEntry {
  id: string;
  category: TaskCategory;
  description: string;
  /** "per_adult" multiplies per_adult_amount by the adults on the guest list. Children are not counted. */
  pricing: BudgetPricing;
  /** Planned amount in EUR for "fixed" items. Not used for "per_adult" items. */
  budget_amount: number;
  /** Planned amount per adult in EUR, for "per_adult" items. */
  per_adult_amount: number | null;
  /** Amount agreed with a vendor or payee, in EUR. */
  committed_amount: number;
  /** Amount already paid, in EUR. */
  paid_amount: number;
  notes: string;
}

export type BudgetEntryInput = Omit<BudgetEntry, "id">;
