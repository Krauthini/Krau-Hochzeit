import { describe, expect, it } from "vitest";
import type { BudgetEntry } from "../../types/budget";
import { groupByCategory, plannedAmount, summarizeBudget } from "./budgetSummary";

function entry(overrides: Partial<BudgetEntry>): BudgetEntry {
  return {
    id: "b",
    category: "venue",
    description: "Posten",
    pricing: "fixed",
    budget_amount: 0,
    per_adult_amount: null,
    committed_amount: 0,
    paid_amount: 0,
    notes: "",
    ...overrides,
  };
}

describe("summarizeBudget", () => {
  it("sums the entries and derives remaining and outstanding amounts", () => {
    const summary = summarizeBudget(
      [
        entry({ budget_amount: 5000, committed_amount: 4500, paid_amount: 1000 }),
        entry({ budget_amount: 2000, committed_amount: 1500, paid_amount: 500 }),
      ],
      20000,
      0,
    );

    expect(summary.planned).toBe(7000);
    expect(summary.committed).toBe(6000);
    expect(summary.paid).toBe(1500);
    expect(summary.remaining).toBe(14000);
    expect(summary.outstanding).toBe(4500);
  });

  it("has no remaining amount without a target", () => {
    expect(summarizeBudget([entry({ committed_amount: 100 })], null, 0).remaining).toBeNull();
  });

  it("avoids floating point drift in cent amounts", () => {
    const summary = summarizeBudget([entry({ budget_amount: 0.1 }), entry({ budget_amount: 0.2 })], null, 0);
    expect(summary.planned).toBe(0.3);
  });

  it("prices per-adult items from the number of adults and ignores their fixed amount", () => {
    const perAdult = entry({ pricing: "per_adult", per_adult_amount: 89.5, budget_amount: 999 });
    expect(plannedAmount(perAdult, 80)).toBe(7160);
    expect(summarizeBudget([perAdult, entry({ budget_amount: 1000 })], null, 80).planned).toBe(8160);
  });

  it("treats a per-adult item without a price as zero", () => {
    expect(plannedAmount(entry({ pricing: "per_adult", per_adult_amount: null }), 80)).toBe(0);
  });
});

describe("groupByCategory", () => {
  it("groups in category order and skips empty categories", () => {
    const groups = groupByCategory(
      [
        entry({ category: "music", budget_amount: 300 }),
        entry({ category: "venue", budget_amount: 1000 }),
        entry({ category: "music", budget_amount: 200 }),
      ],
      0,
    );

    expect(groups.map((group) => group.category)).toEqual(["venue", "music"]);
    expect(groups[1].planned).toBe(500);
    expect(groups[1].entries).toHaveLength(2);
  });
});
