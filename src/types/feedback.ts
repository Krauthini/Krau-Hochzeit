export const FEEDBACK_KINDS = ["idea", "bug"] as const;
export type FeedbackKind = (typeof FEEDBACK_KINDS)[number];

export const FEEDBACK_STATUSES = ["open", "done"] as const;
export type FeedbackStatus = (typeof FEEDBACK_STATUSES)[number];

export interface FeedbackItem {
  id: string;
  kind: FeedbackKind;
  title: string;
  details: string;
  status: FeedbackStatus;
  created_at: string;
}

export type FeedbackInput = Pick<FeedbackItem, "kind" | "title" | "details">;
