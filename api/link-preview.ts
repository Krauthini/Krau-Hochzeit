import { lookup } from "node:dns/promises";
import { request as httpRequest, type IncomingMessage, type ServerResponse } from "node:http";
import { isIP } from "node:net";
import { request as httpsRequest } from "node:https";

const MAX_HTML_BYTES = 512 * 1024;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const REQUEST_TIMEOUT_MS = 5_000;

interface LinkMetadata {
  title: string;
  description: string | null;
  imageUrl: string | null;
}

export function isPublicIpv4(address: string): boolean {
  if (isIP(address) !== 4) return false;
  const [first, second, third] = address.split(".").map(Number);

  return !(
    first === 0 ||
    first === 10 ||
    first === 127 ||
    first >= 224 ||
    (first === 100 && second >= 64 && second <= 127) ||
    (first === 169 && second === 254) ||
    (first === 172 && second >= 16 && second <= 31) ||
    (first === 192 && second === 0 && third === 0) ||
    (first === 192 && second === 0 && third === 2) ||
    (first === 192 && second === 88 && third === 99) ||
    (first === 192 && second === 168) ||
    (first === 198 && (second === 18 || second === 19)) ||
    (first === 198 && second === 51 && third === 100) ||
    (first === 203 && second === 0 && third === 113)
  );
}

async function publicAddress(hostname: string): Promise<string> {
  if (isIP(hostname) !== 0 || !hostname.includes(".")) throw new Error("Invalid hostname");

  const addresses = await lookup(hostname, { all: true, family: 4, verbatim: true });
  if (addresses.length === 0 || addresses.some(({ address }) => !isPublicIpv4(address))) {
    throw new Error("Unsafe hostname");
  }
  return addresses[0].address;
}

export function requestPage(url: URL, address: string, accept: string): Promise<IncomingMessage> {
  const request = url.protocol === "https:" ? httpsRequest : httpRequest;

  return new Promise((resolve, reject) => {
    const outgoing = request(
      url,
      {
        family: 4,
        headers: {
          accept,
          "accept-encoding": "identity",
          "user-agent": "Krau-Hochzeit-Linkvorschau/1.0",
        },
        lookup: (_hostname, _options, callback) => callback(null, address, 4),
        maxHeaderSize: 16 * 1024,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
      resolve,
    );
    outgoing.on("error", reject);
    outgoing.end();
  });
}

async function fetchResource(
  url: URL,
  accept: string,
  contentTypePattern: RegExp,
  maxBytes: number,
  redirects = 0,
): Promise<{ body: Buffer; contentType: string; url: URL }> {
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username !== "" ||
    url.password !== "" ||
    (url.port !== "" && url.port !== (url.protocol === "https:" ? "443" : "80"))
  ) {
    throw new Error("Unsupported URL");
  }

  const address = await publicAddress(url.hostname);
  const response = await requestPage(url, address, accept);

  if (response.statusCode && response.statusCode >= 300 && response.statusCode < 400) {
    const location = response.headers.location;
    response.destroy();
    if (!location || redirects >= MAX_REDIRECTS) throw new Error("Too many redirects");
    const nextUrl = new URL(location, url);
    if (url.protocol === "https:" && nextUrl.protocol !== "https:") throw new Error("Insecure redirect");
    return fetchResource(nextUrl, accept, contentTypePattern, maxBytes, redirects + 1);
  }

  const contentType = response.headers["content-type"]?.split(";")[0].trim().toLowerCase() ?? "";
  if (response.statusCode !== 200 || !contentTypePattern.test(contentType)) {
    response.destroy();
    throw new Error("Unsupported response");
  }

  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of response) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    bytes += buffer.length;
    if (bytes > maxBytes) {
      response.destroy();
      throw new Error("Page is too large");
    }
    chunks.push(buffer);
  }
  return { body: Buffer.concat(chunks), contentType, url };
}

async function fetchHtml(url: URL): Promise<{ html: string; url: URL }> {
  const result = await fetchResource(url, "text/html", /^text\/html$/, MAX_HTML_BYTES);
  return { html: result.body.toString("utf8"), url: result.url };
}

async function fetchPreviewImage(url: URL): Promise<string> {
  const result = await fetchResource(
    url,
    "image/png,image/jpeg,image/webp,image/gif",
    /^image\/(png|jpeg|webp|gif)$/,
    MAX_IMAGE_BYTES,
  );
  return `data:${result.contentType};base64,${result.body.toString("base64")}`;
}

function decodeEntities(value: string): string {
  return value
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_match, decimal: string) => String.fromCodePoint(Number(decimal)))
    .replace(/&#x([\da-f]+);/gi, (_match, hex: string) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&amp;/gi, "&")
    .trim();
}

function extractAttribute(tag: string, name: string): string | null {
  const match = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return match ? decodeEntities(match[1] ?? match[2] ?? match[3] ?? "") : null;
}

function extractMeta(html: string, names: string[]): string | null {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = (extractAttribute(tag, "property") ?? extractAttribute(tag, "name"))?.toLowerCase();
    if (key && names.includes(key)) {
      const content = extractAttribute(tag, "content");
      if (content) return content;
    }
  }
  return null;
}

export function extractLinkMetadata(html: string, fallbackTitle: string): LinkMetadata {
  const titleTag = html.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1];
  const title = extractMeta(html, ["og:title", "twitter:title"]) ?? (titleTag ? decodeEntities(titleTag) : null);
  const description = extractMeta(html, ["og:description", "twitter:description", "description"]);
  const imageUrl = extractMeta(html, ["og:image", "twitter:image"]);
  return {
    title: (title || fallbackTitle).slice(0, 200),
    description: description ? description.slice(0, 400) : null,
    imageUrl,
  };
}

function respond(response: ServerResponse, status: number, body: unknown) {
  response.writeHead(status, {
    "cache-control": status === 200 ? "public, max-age=3600, stale-while-revalidate=86400" : "no-store",
    "content-type": "application/json; charset=utf-8",
    "x-content-type-options": "nosniff",
  });
  response.end(JSON.stringify(body));
}

export default async function handler(
  request: { method?: string; url?: string },
  response: ServerResponse,
) {
  if (request.method !== "GET") {
    response.setHeader("allow", "GET");
    return respond(response, 405, { error: "method_not_allowed" });
  }

  const query = new URL(request.url ?? "/", "http://localhost").searchParams;
  const rawUrl = query.get("url");
  if (!rawUrl || rawUrl.length > 2048) return respond(response, 400, { error: "invalid_url" });

  try {
    const url = new URL(rawUrl);
    const { html, url: finalUrl } = await fetchHtml(url);
    const metadata = extractLinkMetadata(html, url.hostname);
    let image: string | null = null;
    if (metadata.imageUrl) {
      try {
        image = await fetchPreviewImage(new URL(metadata.imageUrl, finalUrl));
      } catch {
        // A missing or unsafe image does not prevent the text preview from working.
      }
    }
    return respond(response, 200, { title: metadata.title, description: metadata.description, image });
  } catch {
    return respond(response, 502, { error: "preview_unavailable" });
  }
}
