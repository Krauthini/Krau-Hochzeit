import { describe, expect, it } from "vitest";
import type { Vendor, VendorOpinion } from "../../types/vendor";
import { filterVendors, type VendorFilters } from "./vendorFilters";

function vendor(id: string, overrides: Partial<Vendor> = {}): Vendor {
  return {
    id,
    name: id,
    vendor_type: "venue",
    status: "discovered",
    needs_partner_review: false,
    website: null,
    address: "",
    country: "",
    drive_minutes: null,
    drive_km: null,
    estimated_cost: null,
    quoted_cost: null,
    notes: "",
    ...overrides,
  };
}

const allFilters: VendorFilters = { type: "all", rating: "all", partnerReview: "all" };

describe("filterVendors", () => {
  const vendors = [
    vendor("liked", { needs_partner_review: true }),
    vendor("starred", { vendor_type: "photographer" }),
    vendor("unreviewed"),
  ];
  const opinions: VendorOpinion[] = [
    {
      id: "1",
      vendor_id: "liked",
      user_id: "partner-1",
      opinion: "like",
      rating: null,
      notes: "",
    },
    {
      id: "2",
      vendor_id: "starred",
      user_id: "partner-2",
      opinion: null,
      rating: 4,
      notes: "",
    },
  ];

  it("filters by opinion or star rating from either partner", () => {
    expect(filterVendors(vendors, opinions, { ...allFilters, rating: "like" }).map(({ id }) => id)).toEqual([
      "liked",
    ]);
    expect(filterVendors(vendors, opinions, { ...allFilters, rating: "stars-4" }).map(({ id }) => id)).toEqual([
      "starred",
    ]);
  });

  it("filters marked and unreviewed vendors", () => {
    expect(filterVendors(vendors, opinions, { ...allFilters, partnerReview: "marked" }).map(({ id }) => id)).toEqual([
      "liked",
    ]);
    expect(filterVendors(vendors, opinions, { ...allFilters, rating: "unrated" }).map(({ id }) => id)).toEqual([
      "unreviewed",
    ]);
  });

  it("combines rating, partner marker, and vendor type filters", () => {
    const result = filterVendors(vendors, opinions, {
      type: "venue",
      rating: "like",
      partnerReview: "marked",
    });
    expect(result.map(({ id }) => id)).toEqual(["liked"]);
  });
});
