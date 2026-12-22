// Same campaign tags PR #4 saves for the live estimate form.
// This hidden page keeps its own copy so the preview hand-off can be tested
// without changing JobberForm or PR #4.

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

export function sanitizeAttributionValue(value: string | null): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim().slice(0, MAX_VALUE_LENGTH);
  if (!trimmed || /[\u0000-\u001f\u007f]/.test(trimmed)) return undefined;
  return trimmed;
}

export function readAttributionFromSearch(search: string): Attribution {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const attribution: Attribution = {};
  for (const key of ATTRIBUTION_KEYS) {
    const value = sanitizeAttributionValue(params.get(key));
    if (value) attribution[key] = value;
  }
  return attribution;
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

export function mergeAttribution(stored: Attribution, incoming: Attribution): Attribution {
  return Object.keys(incoming).length > 0 ? incoming : stored;
}

export function hasAttribution(attribution: Attribution): boolean {
  return Object.keys(attribution).length > 0;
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

// Off by default. Quote details stay out of Jobber until Noah approves that step.
export function includeQuoteDetailsInJobber(): boolean {
  return process.env.LAWN_QUOTE_INCLUDE_DETAILS_IN_JOBBER === "true";
}
