export const QUOTE_FORM_EMBED_ID = "ba649197-6964-43ad-a933-86b6459afbf6-1714768";

export const QUOTE_FORM_URL =
  "https://clienthub.getjobber.com/client_hubs/ba649197-6964-43ad-a933-86b6459afbf6/public/work_request/embedded_work_request_form?form_id=1714768";

export const JOBBER_ORIGINS = new Set([
  "https://clienthub.getjobber.com",
  "https://secure.getjobber.com",
  "https://getjobber.com",
  "https://www.getjobber.com",
]);

export function isJobberOrigin(origin: string): boolean {
  return JOBBER_ORIGINS.has(origin);
}

function isSubmitText(value: string): boolean {
  const text = value.trim().toLowerCase();
  if (!text || text.length > 160) return false;
  if (text === "close" || text === "scrolltop" || text === "recaptcha-setup") return false;
  if (/^\d+(\.\d+)?(px)?$/.test(text)) return false;
  return (
    text === "submitted" ||
    text === "work_request_submitted" ||
    text === "form_submitted" ||
    text === "request_submitted" ||
    /^work request submitted[.!]?$/.test(text) ||
    /^form submitted[.!]?$/.test(text) ||
    /^thank you[.!]?$/.test(text) ||
    /^thank you for (your |submitting )/.test(text)
  );
}

export function isJobberSubmit(data: unknown): boolean {
  if (typeof data === "string") return isSubmitText(data);
  if (!data || typeof data !== "object") return false;
  const record = data as Record<string, unknown>;
  if (record.submitted === true) return true;
  const eventName = [record.type, record.event, record.name, record.action]
    .filter((value): value is string => typeof value === "string")
    .join(" ")
    .toLowerCase();
  if (!eventName) return false;
  if (record.success === true && /submit|work_request|request_submitted/.test(eventName)) return true;
  return (
    eventName === "submitted" ||
    eventName === "work_request_submitted" ||
    eventName === "form_submitted" ||
    eventName === "request_submitted"
  );
}

export function isQuoteFormWindow(source: MessageEventSource | null, quoteFrame: Window | null): boolean {
  return Boolean(quoteFrame) && source === quoteFrame;
}
