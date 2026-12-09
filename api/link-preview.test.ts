import { describe, expect, it } from "vitest";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extractLinkMetadata, isPublicIpv4, requestPage } from "./link-preview";

describe("requestPage", () => {
  it("uses the verified IPv4 address with Node's HTTP lookup contract", async () => {
    const server = createServer((_request, response) => response.end("ok"));
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    try {
      const { port } = server.address() as AddressInfo;
      const response = await requestPage(new URL(`http://example.com:${port}/`), "127.0.0.1", "text/html");
      const chunks: Buffer[] = [];
      for await (const chunk of response) chunks.push(Buffer.from(chunk));
      expect(Buffer.concat(chunks).toString()).toBe("ok");
    } finally {
      await new Promise<void>((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
    }
  });
});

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
