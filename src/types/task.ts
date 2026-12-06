export const TASK_STATUSES = [
  "open",
  "next",
  "in_progress",
  "waiting",
  "done",
] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const TASK_PRIORITIES = ["low", "normal", "high"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

export const OWNERS = ["partner_1", "partner_2", "both"] as const;
export type Owner = (typeof OWNERS)[number];

export const TASK_CATEGORIES = [
  "venue",
  "ceremony",
  "catering",
  "music",
  "photo",
  "outfit",
  "decoration",
  "invitations",
  "travel",
  "admin",
  "other",
] as const;
export type TaskCategory = (typeof TASK_CATEGORIES)[number];

export interface Task {
  id: string;
  title: string;
  category: TaskCategory | null;
  owner: Owner;
  status: TaskStatus;
  priority: TaskPriority;
  /** "YYYY-MM-DD", the calendar date as stored in the database. */
  due_date: string | null;
  notes: string;
}

export type TaskInput = Omit<Task, "id">;
