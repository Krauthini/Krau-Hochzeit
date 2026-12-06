import { describe, expect, it } from "vitest";
import { ownerLabel } from "./members";

const members = [
  { user_id: "a", display_name: "Anna", role: "owner" as const, email: "anna@example.com" },
  { user_id: "b", display_name: "", role: "member" as const, email: "ben@example.com" },
];

describe("ownerLabel", () => {
  it("shows Beide when no owner is set", () => {
    expect(ownerLabel(null, members)).toBe("Beide");
  });

  it("uses the display name, and the email when no name is set", () => {
    expect(ownerLabel("a", members)).toBe("Anna");
    expect(ownerLabel("b", members)).toBe("ben@example.com");
  });

  it("does not crash for a member who is no longer in the wedding", () => {
    expect(ownerLabel("gone", members)).toBe("Unbekannt");
  });
});
