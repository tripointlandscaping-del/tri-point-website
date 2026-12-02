import { attributionEventParams, type Attribution } from "./attribution";

export type LeadMethod = "call" | "text" | "form";

export type LeadEvent = {
  name: string;
  params: Record<string, unknown>;
};

// Google Ads counts the GA4 event ads_conversion_Contact_Us_1 as "Contact Us".
// That name stays. It is only included after the quote form reports success.
export const ADS_CONVERSION_EVENT = "ads_conversion_Contact_Us_1";

export function buildLeadEvents(
  method: LeadMethod,
  attribution: Attribution,
  adsSendTo?: string,
): LeadEvent[] {
  const campaign = attributionEventParams(attribution);
  const events: LeadEvent[] = [
    {
      name: "quote_request",
      params: {
        method,
        event_category: "lead",
        ...campaign,
      },
    },
  ];
  if (method !== "form") return events;
  events.push({
    name: ADS_CONVERSION_EVENT,
    params: {
      method: "form",
      ...campaign,
    },
  });
  if (adsSendTo) {
    events.push({ name: "conversion", params: { send_to: adsSendTo } });
  }
  return events;
}
