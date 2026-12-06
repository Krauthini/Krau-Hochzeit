import { describe, expect, it } from "vitest";
import type { Task } from "../../types/task";
import { countdownLabel, nextTasks } from "./dashboardData";

const today = new Date(2026, 11, 6, 12);

function task(overrides: Partial<Task>): Task {
  return {
    id: overrides.title ?? "t",
    title: "Aufgabe",
    category: null,
    owner_id: null,
    status: "open",
    priority: "normal",
    due_date: null,
    notes: "",
    ...overrides,
  };
}

describe("nextTasks", () => {
  it("ranks overdue, then due soon, then high priority, then waiting, skipping done tasks", () => {
    const result = nextTasks(
      [
        task({ title: "waiting", status: "waiting" }),
        task({ title: "done overdue", status: "done", due_date: "2026-11-01" }),
        task({ title: "high", priority: "high" }),
        task({ title: "soon", due_date: "2026-12-10" }),
        task({ title: "overdue", due_date: "2026-12-01" }),
      ],
      today,
    );

    expect(result.map((item) => item.title)).toEqual(["overdue", "soon", "high", "waiting"]);
  });

  it("breaks ties by the earlier due date and limits the list", () => {
    const result = nextTasks(
      [
        task({ title: "later", due_date: "2026-12-12" }),
        task({ title: "earlier", due_date: "2026-12-08" }),
        task({ title: "c" }),
        task({ title: "d" }),
      ],
      today,
      2,
    );

    expect(result.map((item) => item.title)).toEqual(["earlier", "later"]);
  });
});

describe("countdownLabel", () => {
  it("describes the days until the wedding", () => {
    expect(countdownLabel(1)).toBe("noch 1 Tag");
    expect(countdownLabel(30)).toBe("noch 30 Tage");
    expect(countdownLabel(0)).toBe("heute ist es so weit");
    expect(countdownLabel(-2)).toBe("ist schon vorbei");
  });
});
