// Campaign tags from the landing URL. Jobber's embed script only reads the
// tags on the current page, so a visit that starts on the home page and then
// opens the estimate form would otherwise lose them.

export const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
  "ref",
] as const;

export type AttributionKey = (typeof ATTRIBUTION_KEYS)[number];
export type Attribution = Partial<Record<AttributionKey, string>>;

const STORAGE_KEY = "tpl_campaign";
const MAX_VALUE_LENGTH = 120;

// Jobber's embed script copies these from window.location.search onto the
// form request. `ref` is not in that list, so the site has to add it.
const COPIED_BY_JOBBER_SNIPPET = new Set<AttributionKey>([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
]);

export function readAttributionFromSearch(search: string): Attribution {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const attribution: Attribution = {};
  for (const key of ATTRIBUTION_KEYS) {
    const value = sanitizeAttributionValue(params.get(key));
    if (value) attribution[key] = value;
  }
  return attribution;
}

export function sanitizeAttributionValue(value: string | null): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim().slice(0, MAX_VALUE_LENGTH);
  if (!trimmed || /[\u0000-\u001f\u007f]/.test(trimmed)) return undefined;
  return trimmed;
}

export function serializeAttribution(attribution: Attribution): string {
  const params = new URLSearchParams();
  for (const key of ATTRIBUTION_KEYS) {
    const value = attribution[key];
    if (value) params.set(key, value);
  }
  return params.toString();
}

export function parseStoredAttribution(value: string | null): Attribution {
  if (!value) return {};
  return readAttributionFromSearch(value);
}

// A new tagged landing replaces the saved campaign. A page with no tags
// keeps whatever was already saved, so browsing the site does not wipe it.
export function mergeAttribution(stored: Attribution, incoming: Attribution): Attribution {
  return Object.keys(incoming).length > 0 ? incoming : stored;
}

export function attributionEventParams(attribution: Attribution): Record<string, string> {
  const params: Record<string, string> = {};
  for (const key of ATTRIBUTION_KEYS) {
    const value = attribution[key];
    if (value) params[key] = value;
  }
  return params;
}

export function hasAttribution(attribution: Attribution): boolean {
  return Object.keys(attribution).length > 0;
}

// Adds saved tags to Jobber's form URL. Tags already on this page are left
// for Jobber's script to copy, so they are not sent twice. A QR `ref` with
// no utm_source is also sent as utm_source, which is the field Jobber stores
// as the lead source.
// Full campaign string for a link that opens Jobber directly. Unlike the
// embed URL, nothing else copies the tags, so the page's tags are included.
export function directFormUrl(formUrl: string, stored: Attribution, pageSearch: string): string {
  const url = new URL(formUrl);
  const tags = mergeAttribution(stored, readAttributionFromSearch(pageSearch));
  for (const key of ATTRIBUTION_KEYS) {
    const value = tags[key];
    if (value && !url.searchParams.has(key)) url.searchParams.append(key, value);
  }
  if (tags.ref && !tags.utm_source && !url.searchParams.has("utm_source")) {
    url.searchParams.append("utm_source", tags.ref);
  }
  return url.toString();
}

export function withAttribution(formUrl: string, stored: Attribution, pageSearch: string): string {
  const url = new URL(formUrl);
  const page = readAttributionFromSearch(pageSearch);
  for (const key of ATTRIBUTION_KEYS) {
    const value = page[key] || stored[key];
    if (!value || url.searchParams.has(key)) continue;
    if (COPIED_BY_JOBBER_SNIPPET.has(key) && page[key]) continue;
    url.searchParams.append(key, value);
  }
  const ref = page.ref || stored.ref;
  const sourceWillBeCopied = Boolean(page.utm_source);
  if (ref && !sourceWillBeCopied && !url.searchParams.has("utm_source")) {
    url.searchParams.append("utm_source", ref);
  }
  return url.toString();
}

export function readStoredAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  try {
    const fromSession = parseStoredAttribution(window.sessionStorage.getItem(STORAGE_KEY));
    if (hasAttribution(fromSession)) return fromSession;
  } catch {
    // Session storage can be blocked. The cookie is the backup.
  }
  return parseStoredAttribution(readCookie(STORAGE_KEY));
}

export function captureLandingAttribution(search?: string): Attribution {
  if (typeof window === "undefined") return {};
  const incoming = readAttributionFromSearch(search ?? window.location.search);
  const next = mergeAttribution(readStoredAttribution(), incoming);
  if (!hasAttribution(next)) return next;
  const serialized = serializeAttribution(next);
  try {
    window.sessionStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore quota and privacy-mode errors. The cookie still holds the tags.
  }
  writeCookie(STORAGE_KEY, serialized);
  return next;
}

function readCookie(name: string): string | null {
  const prefix = `${name}=`;
  const match = document.cookie.split("; ").find((part) => part.startsWith(prefix));
  if (!match) return null;
  try {
    return decodeURIComponent(match.slice(prefix.length));
  } catch {
    return null;
  }
}

function writeCookie(name: string, value: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=2592000; SameSite=Lax${secure}`;
}
