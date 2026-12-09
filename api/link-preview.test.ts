import { describe, expect, it } from "vitest";
import { extractLinkMetadata, isPublicIpv4 } from "./link-preview";

describe("isPublicIpv4", () => {
  it("accepts public IPv4 addresses", () => {
    expect(isPublicIpv4("93.184.216.34")).toBe(true);
  });

  it("rejects private, local, and reserved IPv4 addresses", () => {
    for (const address of ["127.0.0.1", "10.0.0.1", "172.20.0.1", "192.168.1.1", "169.254.169.254", "203.0.113.1"]) {
      expect(isPublicIpv4(address)).toBe(false);
    }
  });
});

describe("extractLinkMetadata", () => {
  it("prefers Open Graph fields and decodes HTML entities", () => {
    const metadata = extractLinkMetadata(
      '<meta property="og:title" content="Hochzeit &amp; Mehr"><meta property="og:description" content="Alles &quot;wunderbar&quot;">',
      "example.de",
    );
    expect(metadata).toEqual({
      title: "Hochzeit & Mehr",
      description: 'Alles "wunderbar"',
      imageUrl: null,
    });
  });

  it("falls back to the page title and hostname", () => {
    expect(extractLinkMetadata("<title>Unsere Seite</title>", "example.de")).toEqual({
      title: "Unsere Seite",
      description: null,
      imageUrl: null,
    });
    expect(extractLinkMetadata('<meta property="og:image" content="/preview.jpg">', "example.de")).toEqual({
      title: "example.de",
      description: null,
      imageUrl: "/preview.jpg",
    });
  });

  it("decodes HTML entities only once", () => {
    expect(extractLinkMetadata('<meta property="og:title" content="&amp;lt;venue&amp;gt;">', "example.de").title).toBe(
      "&lt;venue&gt;",
    );
  });
});
