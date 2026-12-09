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
  needs_partner_review: boolean;
  /** Normalised http(s) URL or null. See utils/url.ts. */
  website: string | null;
  address: string;
  country: string;
  /** Driving time in minutes, entered by hand. */
  drive_minutes: number | null;
  /** Driving distance in km, entered by hand. */
  drive_km: number | null;
  /** Rough planning figure, in EUR. */
  estimated_cost: number | null;
  /** Price from an actual offer, in EUR. */
  quoted_cost: number | null;
  notes: string;
}

export type VendorInput = Omit<Vendor, "id" | "needs_partner_review">;

export const OPINIONS = ["like", "neutral", "dislike"] as const;
export type Opinion = (typeof OPINIONS)[number];

/** One partner's own view of a vendor or location. */
export interface VendorOpinion {
  id: string;
  vendor_id: string;
  user_id: string;
  opinion: Opinion | null;
  /** 1 to 5, or null if not rated. */
  rating: number | null;
  notes: string;
}

/** What a partner enters in the vendor form about their own view. */
export type OpinionDraft = Pick<VendorOpinion, "opinion" | "rating" | "notes">;
