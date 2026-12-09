import { describe, expect, it } from "vitest";
import { getGuestTagSuggestions, normalizeGuestTags } from "./guestTags";

describe("normalizeGuestTags", () => {
  it("trims empty tags and removes duplicates without changing the first spelling", () => {
    expect(normalizeGuestTags([" Familie ", "freunde", "FAMILIE", "", "  "])).toEqual(["Familie", "freunde"]);
  });

  it("limits tags to 40 characters", () => {
    expect(normalizeGuestTags(["a".repeat(45)])).toEqual(["a".repeat(40)]);
  });
});

describe("getGuestTagSuggestions", () => {
  it("returns a sorted, unique list of tags already used by guests", () => {
    expect(getGuestTagSuggestions([{ tags: ["Freunde", "Familie"] }, { tags: ["freunde", "Kollegen"] }])).toEqual([
      "Familie",
      "Freunde",
      "Kollegen",
    ]);
  });
});
