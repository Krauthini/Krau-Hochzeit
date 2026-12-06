/** Short form for display, e.g. "https://www.example.de/" becomes "www.example.de". */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

/**
 * Turns user input like "www.example.de" into a safe https/http URL.
 * Returns null for anything else (javascript:, mailto:, credentials, no real host).
 */
export function toSafeWebsite(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed);
  let url: URL;
  try {
    url = new URL(hasScheme ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }

  const isWebProtocol = url.protocol === "https:" || url.protocol === "http:";
  const hasCredentials = url.username !== "" || url.password !== "";
  const hasRealHost = url.hostname.includes(".");
  if (!isWebProtocol || hasCredentials || !hasRealHost) return null;

  return url.toString();
}
