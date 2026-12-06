export const INBOX_TYPES = ["idea", "task", "location", "vendor", "note", "link"] as const;
export type InboxType = (typeof INBOX_TYPES)[number];

export interface InboxItem {
  id: string;
  title: string;
  type: InboxType;
  /** Normalised http(s) URL or null. See utils/url.ts. */
  url: string | null;
  created_at: string;
  /** Set when the item is marked done. Null while it is still open. */
  processed_at: string | null;
}

export type InboxItemInput = Pick<InboxItem, "title" | "type" | "url">;
