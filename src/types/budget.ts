import type { TaskCategory } from "./task";

// Budget reuses the shared category list from tasks (see AGENTS.md section 11 and the plan).
export interface BudgetEntry {
  id: string;
  category: TaskCategory;
  description: string;
  /** Planned amount in EUR. */
  budget_amount: number;
  /** Amount agreed with a vendor or payee, in EUR. */
  committed_amount: number;
  /** Amount already paid, in EUR. */
  paid_amount: number;
  notes: string;
}

export type BudgetEntryInput = Omit<BudgetEntry, "id">;
