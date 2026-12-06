const dateFormatter = new Intl.DateTimeFormat("de-DE", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const euroFormatter = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
});

/** Parses "YYYY-MM-DD" as a local calendar date (avoids UTC shifts). */
export function parseDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatDate(iso: string): string {
  return dateFormatter.format(parseDate(iso));
}

export function formatEuro(amount: number): string {
  return euroFormatter.format(amount);
}

/** Whole calendar days from `today` to `iso`. Negative means in the past. */
export function daysUntil(iso: string, today: Date = new Date()): number {
  const [year, month, day] = iso.split("-").map(Number);
  const target = Date.UTC(year, month - 1, day);
  const now = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((target - now) / 86_400_000);
}
