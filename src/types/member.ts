/** A person in the current wedding, as returned by list_wedding_members. */
export interface WeddingMember {
  user_id: string;
  /** Empty until the person sets it in Settings. */
  display_name: string;
  role: "owner" | "member";
  email: string;
}
