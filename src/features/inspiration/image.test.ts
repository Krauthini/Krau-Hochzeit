import { describe, expect, it } from "vitest";
import { fitDimensions, MAX_INPUT_BYTES, validatePhoto } from "./image";

describe("photo preparation", () => {
  it("limits the longest edge without enlarging small images", () => {
    expect(fitDimensions(4000, 1000)).toEqual({ width: 2000, height: 500 });
    expect(fitDimensions(300, 600)).toEqual({ width: 300, height: 600 });
    expect(() => fitDimensions(0, 1)).toThrow();
  });

  it("rejects oversized and unsupported files while allowing HEIC for browser decoding", () => {
    expect(() => validatePhoto({ name: "photo.jpg", type: "image/jpeg", size: MAX_INPUT_BYTES + 1 })).toThrow("20 MB");
    expect(() => validatePhoto({ name: "file.pdf", type: "application/pdf", size: 10 })).toThrow("JPEG");
    expect(() => validatePhoto({ name: "photo.HEIC", type: "", size: 10 })).not.toThrow();
  });
});
