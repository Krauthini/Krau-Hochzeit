import type { Task } from "../../types/task";
import { daysUntil } from "../../utils/format";

const SOON_DAYS = 14;

// Lower rank means more urgent: overdue, then due soon, then high priority, then waiting.
function urgencyRank(task: Task, today: Date): number {
  if (task.due_date !== null) {
    const days = daysUntil(task.due_date, today);
    if (days < 0) return 0;
    if (days <= SOON_DAYS) return 1;
  }
  if (task.priority === "high") return 2;
  if (task.status === "waiting") return 3;
  return 4;
}

// ISO "YYYY-MM-DD" strings sort correctly as text. Tasks without a date go last.
function compareDueDates(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a < b ? -1 : 1;
}

export function nextTasks(tasks: readonly Task[], today: Date, limit = 5): Task[] {
  return tasks
    .filter((task) => task.status !== "done")
    .sort(
      (a, b) =>
        urgencyRank(a, today) - urgencyRank(b, today) || compareDueDates(a.due_date, b.due_date),
    )
    .slice(0, limit);
}

/** Short German text for the wedding countdown. */
export function countdownLabel(days: number): string {
  if (days > 0) return `noch ${days} ${days === 1 ? "Tag" : "Tage"}`;
  if (days === 0) return "heute ist es so weit";
  return "ist schon vorbei";
}
