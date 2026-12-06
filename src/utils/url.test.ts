import { describe, expect, it } from "vitest";
import { toSafeWebsite } from "./url";

describe("toSafeWebsite", () => {
  it("adds https to a bare domain", () => {
    expect(toSafeWebsite("www.example.de/fotos")).toBe("https://www.example.de/fotos");
  });

  it("keeps an existing http or https URL", () => {
    expect(toSafeWebsite("https://example.com")).toBe("https://example.com/");
    expect(toSafeWebsite("http://example.com")).toBe("http://example.com/");
  });

  it("returns null for empty input", () => {
    expect(toSafeWebsite("   ")).toBeNull();
  });

  it("rejects non-web schemes and credential tricks", () => {
    expect(toSafeWebsite("javascript:alert(1)")).toBeNull();
    expect(toSafeWebsite("mailto:info@example.com")).toBeNull();
    expect(toSafeWebsite("https://user:pass@example.com")).toBeNull();
  });

  it("rejects input without a real host", () => {
    expect(toSafeWebsite("not a url")).toBeNull();
    expect(toSafeWebsite("localhost")).toBeNull();
  });
});
