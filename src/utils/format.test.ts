import { describe, expect, it } from "vitest";
import { daysUntil, formatDate, formatEuro } from "./format";

describe("daysUntil", () => {
  it("counts calendar days across the DST change (29 March 2026)", () => {
    expect(daysUntil("2026-04-01", new Date(2026, 2, 28, 23, 30))).toBe(4);
  });

  it("is negative for past dates and zero for today", () => {
    expect(daysUntil("2026-12-05", new Date(2026, 11, 6, 9))).toBe(-1);
    expect(daysUntil("2026-12-06", new Date(2026, 11, 6, 23, 59))).toBe(0);
  });
});

describe("German formatting", () => {
  it("formats dates as DD.MM.YYYY", () => {
    expect(formatDate("2027-06-19")).toBe("19.06.2027");
  });

  it("formats euros with a dot for thousands and a comma for cents", () => {
    expect(formatEuro(1234.5)).toBe("1.234,50\u00a0€");
  });
});
