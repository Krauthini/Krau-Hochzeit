import type { WeddingMember } from "../types/member";

// Label for a task that belongs to both partners (owner_id is null).
export const BOTH_LABEL = "Beide";

/** The name to show for a member: their display name, or their email until they set one. */
export function memberName(member: WeddingMember): string {
  return member.display_name.trim() || member.email;
}

/** The label for a task's owner. Null means both partners. */
export function ownerLabel(ownerId: string | null, members: WeddingMember[]): string {
  if (ownerId === null) return BOTH_LABEL;
  const member = members.find((item) => item.user_id === ownerId);
  return member ? memberName(member) : "Unbekannt";
}
