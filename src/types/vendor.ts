export const VENDOR_TYPES = [
  "venue",
  "photographer",
  "dj",
  "band",
  "florist",
  "catering",
  "cake",
  "hair_makeup",
  "videographer",
  "shuttle",
  "hotel",
  "planner",
  "other",
] as const;
export type VendorType = (typeof VENDOR_TYPES)[number];

export const VENDOR_STATUSES = [
  "discovered",
  "researching",
  "contact",
  "waiting",
  "visit_planned",
  "offer_received",
  "shortlisted",
  "booked",
  "rejected",
] as const;
export type VendorStatus = (typeof VENDOR_STATUSES)[number];

export interface Vendor {
  id: string;
  name: string;
  vendor_type: VendorType;
  status: VendorStatus;
  /** Normalised http(s) URL or null. See utils/url.ts. */
  website: string | null;
  /** Rough planning figure, in EUR. */
  estimated_cost: number | null;
  /** Price from an actual offer, in EUR. */
  quoted_cost: number | null;
  notes: string;
}

export type VendorInput = Omit<Vendor, "id">;
