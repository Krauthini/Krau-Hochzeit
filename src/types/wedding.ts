export interface Wedding {
  /** Free text, e.g. the couple's names. Empty until set in Settings. */
  name: string;
  /** "YYYY-MM-DD" or null while no date is chosen. */
  date: string | null;
  /** Region or city, for example "Bayern" or "Hamburg". */
  region: string;
}
