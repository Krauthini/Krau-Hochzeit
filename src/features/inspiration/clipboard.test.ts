import { describe, expect, it, vi } from "vitest";
import { getPastedImages } from "./clipboard";

describe("clipboard image extraction", () => {
  it("collects supported image files and ignores text and unsupported formats", () => {
    const png = new File(["image"], "screenshot.png", { type: "image/png" });
    const jpeg = new File(["image"], "photo.jpg", { type: "image/jpeg" });
    const items = [
      { kind: "string", type: "text/plain", getAsFile: vi.fn() },
      { kind: "file", type: "image/gif", getAsFile: vi.fn() },
      { kind: "file", type: "IMAGE/PNG", getAsFile: () => png },
      { kind: "file", type: "image/jpeg", getAsFile: () => jpeg },
      { kind: "file", type: "image/webp", getAsFile: () => null },
    ] as unknown as DataTransferItemList;

    expect(getPastedImages(items)).toEqual([png, jpeg]);
  });
});
