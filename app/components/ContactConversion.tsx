"use client";

import { useEffect } from "react";
import { captureLandingAttribution } from "../lib/attribution";
import { isJobberOrigin, isJobberSubmit, isQuoteFormWindow, QUOTE_FORM_EMBED_ID } from "../lib/jobberSubmit";
import { buildLeadEvents, type LeadMethod } from "../lib/leadEvents";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const SEND_TO = process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_SEND_TO;
const ADS_SEND_TO = SEND_TO && /^AW-\d+\/[\w-]+$/.test(SEND_TO) ? SEND_TO : undefined;

function track(method: LeadMethod) {
  if (typeof window.gtag !== "function") return;
  const attribution = captureLandingAttribution();
  for (const event of buildLeadEvents(method, attribution, ADS_SEND_TO)) {
    window.gtag("event", event.name, event.params);
  }
}

// quote_request still records a call, text, or confirmed quote-form submit.
// ads_conversion_Contact_Us_1 is only in the form case, and only after Jobber
// reports that the quote form was submitted. Opening the page does not count.
export default function ContactConversion() {
  useEffect(() => {
    const lastFired: Record<string, number> = {};
    const fire = (method: LeadMethod) => {
      const now = Date.now();
      if (lastFired[method] && now - lastFired[method] < 2000) return;
      lastFired[method] = now;
      track(method);
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest("a");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) fire("call");
      else if (href.startsWith("sms:")) fire("text");
    };

    const onMessage = (event: MessageEvent) => {
      if (!isJobberOrigin(event.origin)) return;
      if (!isJobberSubmit(event.data)) return;
      const quoteFrame = document.getElementById(QUOTE_FORM_EMBED_ID)?.querySelector("iframe")?.contentWindow ?? null;
      if (!isQuoteFormWindow(event.source, quoteFrame)) return;
      fire("form");
    };

    document.addEventListener("click", onClick);
    window.addEventListener("message", onMessage);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("message", onMessage);
    };
  }, []);

  return null;
}
