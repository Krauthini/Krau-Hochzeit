export const RSVP_STATUSES = [
  "not_invited_yet",
  "invited",
  "accepted",
  "declined",
  "pending",
] as const;
export type RsvpStatus = (typeof RSVP_STATUSES)[number];

export interface Guest {
  id: string;
  first_name: string;
  last_name: string;
  rsvp_status: RsvpStatus;
  /** The wedding member the guest comes from, or null for both partners. */
  owner_id: string | null;
  /** Adds one more adult to the head count. */
  plus_one: boolean;
  children: number;
  dietary_requirements: string;
  tags: string[];
  notes: string;
}

export type GuestInput = Omit<Guest, "id">;
