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
  /** Adds one more adult to the head count. */
  plus_one: boolean;
  children: number;
  dietary_requirements: string;
  notes: string;
}

export type GuestInput = Omit<Guest, "id">;
