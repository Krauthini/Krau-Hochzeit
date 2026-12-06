import { describe, expect, it } from "vitest";
import type { Guest } from "../../types/guest";
import { headcount, summarizeGuests } from "./guestStats";

function guest(overrides: Partial<Guest>): Guest {
  return {
    id: "g",
    owner_id: null,
    first_name: "Anna",
    last_name: "Test",
    rsvp_status: "invited",
    plus_one: false,
    children: 0,
    dietary_requirements: "",
    notes: "",
    ...overrides,
  };
}

describe("headcount", () => {
  it("counts the guest, a plus-one and children", () => {
    expect(headcount(guest({}))).toBe(1);
    expect(headcount(guest({ plus_one: true }))).toBe(2);
    expect(headcount(guest({ plus_one: true, children: 2 }))).toBe(4);
  });
});

describe("summarizeGuests", () => {
  it("sums persons overall and per RSVP status", () => {
    const summary = summarizeGuests([
      guest({ rsvp_status: "accepted", plus_one: true }),
      guest({ rsvp_status: "accepted", children: 2 }),
      guest({ rsvp_status: "declined" }),
      guest({ rsvp_status: "not_invited_yet", plus_one: true }),
    ]);

    expect(summary.total).toBe(2 + 3 + 1 + 2);
    expect(summary.byStatus.accepted).toBe(5);
    expect(summary.byStatus.declined).toBe(1);
    expect(summary.byStatus.not_invited_yet).toBe(2);
    expect(summary.byStatus.pending).toBe(0);
  });
});
