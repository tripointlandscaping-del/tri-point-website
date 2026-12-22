"use client";

import { FormEvent, useMemo, useState } from "react";
import { PHONE_DISPLAY, PHONE_TEL } from "../lib/business";
import { ATTRIBUTION_KEYS, type Attribution } from "../lib/lawnQuote/attribution";

type Props = {
  attribution: Attribution;
};

export default function LawnQuotePreviewForm({ attribution }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const tags = useMemo(
    () => ATTRIBUTION_KEYS.filter((key) => attribution[key]).map((key) => [key, attribution[key]!] as const),
    [attribution],
  );

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    const digits = phone.replace(/\D/g, "");
    if (trimmedName.length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (digits.length < 10) {
      setError("Please enter a phone number with area code.");
      return;
    }
    setError("");
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="border border-green-800/20 bg-[#f5f0e8] p-5 sm:p-6">
        <p className="font-bold text-gray-900 mb-2">Preview saved on this page only</p>
        <p className="text-gray-700 text-sm leading-relaxed mb-3">
          Thanks, {name.trim()}. This test form does not send a request to Jobber. Call or text{" "}
          {PHONE_DISPLAY} if you want a real estimate.
        </p>
        {tags.length > 0 && (
          <p className="text-gray-600 text-sm">
            Campaign tags kept with this preview: {tags.map(([key, value]) => `${key}=${value}`).join(", ")}
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-2 mt-4">
          <a
            href={`tel:${PHONE_TEL}`}
            className="inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-white"
            style={{ backgroundColor: "#2C5F2E" }}
          >
            Call {PHONE_DISPLAY}
          </a>
          <a
            href={`sms:${PHONE_TEL}`}
            className="inline-flex items-center justify-center border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-900"
          >
            Text {PHONE_DISPLAY}
          </a>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="border border-gray-200 p-5 sm:p-6 space-y-4">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest mb-2" style={{ color: "#2C5F2E" }}>
          Test request form
        </p>
        <h2
          style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
          className="text-2xl font-bold text-gray-900 mb-2"
        >
          Leave your name and phone
        </h2>
        <p className="text-gray-600 text-sm leading-relaxed">
          This preview lets the team test the hand-off. It does not send a lead to the live Jobber form.
        </p>
      </div>

      <label className="block">
        <span className="block text-sm font-semibold text-gray-900 mb-1">Name</span>
        <input
          type="text"
          name="name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full border border-gray-300 px-3 py-3 text-base"
        />
      </label>

      <label className="block">
        <span className="block text-sm font-semibold text-gray-900 mb-1">Phone</span>
        <input
          type="tel"
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="w-full border border-gray-300 px-3 py-3 text-base"
        />
      </label>

      {tags.length > 0 ? (
        <p className="text-gray-600 text-sm">
          Campaign tags from your link: {tags.map(([key, value]) => `${key}=${value}`).join(", ")}
        </p>
      ) : (
        <p className="text-gray-500 text-sm">No campaign tags on this visit.</p>
      )}

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      <button
        type="submit"
        className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 text-sm font-bold text-white"
        style={{ backgroundColor: "#2C5F2E" }}
      >
        Send preview request
      </button>
    </form>
  );
}
