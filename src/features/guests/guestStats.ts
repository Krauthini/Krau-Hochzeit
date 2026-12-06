import type { Guest, RsvpStatus } from "../../types/guest";

/** Persons a guest row stands for: the guest, a plus-one and any children. */
export function headcount(guest: Pick<Guest, "plus_one" | "children">): number {
  return 1 + (guest.plus_one ? 1 : 0) + guest.children;
}

export interface GuestSummary {
  total: number;
  byStatus: Record<RsvpStatus, number>;
}

export function summarizeGuests(guests: readonly Guest[]): GuestSummary {
  const byStatus: Record<RsvpStatus, number> = {
    not_invited_yet: 0,
    invited: 0,
    accepted: 0,
    declined: 0,
    pending: 0,
  };
  let total = 0;
  for (const guest of guests) {
    const persons = headcount(guest);
    total += persons;
    byStatus[guest.rsvp_status] += persons;
  }
  return { total, byStatus };
}

export function guestName(guest: Pick<Guest, "first_name" | "last_name">): string {
  return `${guest.first_name} ${guest.last_name}`.trim();
}

export function sortGuests(guests: readonly Guest[]): Guest[] {
  return [...guests].sort(
    (a, b) =>
      a.last_name.localeCompare(b.last_name, "de") ||
      a.first_name.localeCompare(b.first_name, "de"),
  );
}
