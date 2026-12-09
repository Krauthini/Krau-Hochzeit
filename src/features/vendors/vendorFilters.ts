import type { Opinion, Vendor, VendorOpinion, VendorType } from "../../types/vendor";

export type VendorRatingFilter = "all" | Opinion | "unrated" | `stars-${1 | 2 | 3 | 4 | 5}`;
export type PartnerReviewFilter = "all" | "marked";

export interface VendorFilters {
  type: VendorType | "all";
  rating: VendorRatingFilter;
  partnerReview: PartnerReviewFilter;
}

export function filterVendors<T extends Pick<Vendor, "id" | "vendor_type" | "needs_partner_review">>(
  vendors: readonly T[],
  opinions: readonly Pick<VendorOpinion, "vendor_id" | "opinion" | "rating">[],
  filters: VendorFilters,
): T[] {
  return vendors.filter((vendor) => {
    if (filters.type !== "all" && vendor.vendor_type !== filters.type) return false;
    if (filters.partnerReview === "marked" && !vendor.needs_partner_review) return false;

    const vendorOpinions = opinions.filter((opinion) => opinion.vendor_id === vendor.id);
    if (filters.rating === "all") return true;
    if (filters.rating === "unrated") {
      return !vendorOpinions.some((opinion) => opinion.opinion !== null || opinion.rating !== null);
    }
    if (filters.rating.startsWith("stars-")) {
      const rating = Number(filters.rating.slice("stars-".length));
      return vendorOpinions.some((opinion) => opinion.rating === rating);
    }
    return vendorOpinions.some((opinion) => opinion.opinion === filters.rating);
  });
}
