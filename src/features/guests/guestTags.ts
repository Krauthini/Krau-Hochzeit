import type { Guest } from "../../types/guest";

export function normalizeGuestTags(tags: readonly string[]): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const rawTag of tags) {
    const tag = rawTag.trim().slice(0, 40);
    const key = tag.toLocaleLowerCase("de");
    if (!tag || seen.has(key)) continue;
    seen.add(key);
    normalized.push(tag);
  }

  return normalized;
}

export function getGuestTagSuggestions(guests: readonly Pick<Guest, "tags">[]): string[] {
  return normalizeGuestTags(guests.flatMap((guest) => guest.tags)).sort((a, b) => a.localeCompare(b, "de"));
}
