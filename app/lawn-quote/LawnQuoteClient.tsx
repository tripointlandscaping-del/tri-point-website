"use client";

import { FormEvent, useEffect, useState } from "react";
import { PHONE_DISPLAY, PHONE_TEL } from "../lib/business";
import { captureLandingAttribution, type Attribution } from "../lib/lawnQuote/attribution";
import {
  CONDO_MESSAGE,
  ESTIMATE_LABEL,
  PERSONAL_QUOTE_MESSAGE,
  type QuoteResult,
} from "../lib/lawnQuote/pricing";
import LawnQuotePreviewForm from "./LawnQuotePreviewForm";

type AddressQuoteResponse =
  | {
      status: "quoted";
      source?: "typed";
      county?: string;
      matchedAddress?: string;
      lotSqFt?: number;
      buildingSqFt?: number | null;
      buildingFound?: boolean;
      turfSqFt?: number | null;
      quote: QuoteResult;
    }
  | {
      status: "not_found" | "lookup_failed" | "invalid";
      message: string;
    };

type Props = {
  mapsKeyPresent: boolean;
};

function formatSqFt(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "—";
  return `${Math.round(value).toLocaleString("en-US")} sq ft`;
}

export default function LawnQuoteClient({ mapsKeyPresent }: Props) {
  const [address, setAddress] = useState("");
  const [lawnSqFt, setLawnSqFt] = useState("");
  const [busy, setBusy] = useState(false);
  const [showFallback, setShowFallback] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AddressQuoteResponse | null>(null);
  const [attribution, setAttribution] = useState<Attribution>({});

  useEffect(() => {
    setAttribution(captureLandingAttribution());
  }, []);

  async function lookupAddress(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/lawn-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      });
      const data = (await response.json()) as AddressQuoteResponse;
      if (data.status !== "quoted") {
        setShowFallback(true);
        setError(data.message);
        return;
      }
      setShowFallback(false);
      setResult(data);
    } catch {
      setShowFallback(true);
      setError("The lookup did not go through. You can type the lawn size instead.");
    } finally {
      setBusy(false);
    }
  }

  async function priceTypedLawn(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/lawn-quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lawnSqFt: Number(lawnSqFt) }),
      });
      const data = (await response.json()) as AddressQuoteResponse;
      if (data.status !== "quoted") {
        setError(data.message);
        return;
      }
      setResult(data);
    } catch {
      setError("Could not price that lawn size. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const quote = result?.status === "quoted" ? result.quote : null;

  return (
    <div className="space-y-8">
      <form onSubmit={lookupAddress} className="space-y-3">
        <label className="block">
          <span className="block text-sm font-semibold text-gray-900 mb-1">Property address</span>
          <input
            type="text"
            name="address"
            autoComplete="street-address"
            placeholder="Street number and street name"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            className="w-full border border-gray-300 px-3 py-3 text-base"
          />
        </label>
        <p className="text-gray-500 text-sm">
          Type the address. We look up the lot in free Macomb and Oakland County parcel records.
          {mapsKeyPresent
            ? " A Google Maps key is present, but map search stays off on this test page."
            : " Address autocomplete and the satellite map stay off until a Google Maps key is added."}
        </p>
        <button
          type="submit"
          disabled={busy}
          className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
          style={{ backgroundColor: "#2C5F2E" }}
        >
          {busy ? "Looking up the lot…" : "See weekly price"}
        </button>
      </form>

      {error ? <p className="text-sm text-red-700">{error}</p> : null}

      {showFallback && (
        <form onSubmit={priceTypedLawn} className="border border-gray-200 bg-[#f5f0e8] p-5 space-y-3">
          <p className="font-semibold text-gray-900">Type the lawn size instead</p>
          <p className="text-gray-600 text-sm leading-relaxed">
            Enter the mowable lawn in square feet. We price that size on the same weekly tiers.
          </p>
          <label className="block">
            <span className="block text-sm font-semibold text-gray-900 mb-1">Lawn size (sq ft)</span>
            <input
              type="number"
              name="lawnSqFt"
              min={1}
              inputMode="numeric"
              value={lawnSqFt}
              onChange={(event) => setLawnSqFt(event.target.value)}
              className="w-full border border-gray-300 px-3 py-3 text-base bg-white"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
            style={{ backgroundColor: "#2C5F2E" }}
          >
            Price this lawn
          </button>
        </form>
      )}

      {result?.status === "quoted" && quote && (
        <section className="border border-gray-200 p-5 sm:p-6 space-y-4">
          {result.source !== "typed" && (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-gray-500">Matched address</dt>
                <dd className="font-semibold text-gray-900">{result.matchedAddress}</dd>
              </div>
              <div>
                <dt className="text-gray-500">County parcel</dt>
                <dd className="font-semibold text-gray-900">{result.county} County</dd>
              </div>
              <div>
                <dt className="text-gray-500">Lot size</dt>
                <dd className="font-semibold text-gray-900">{formatSqFt(result.lotSqFt)}</dd>
              </div>
              <div>
                <dt className="text-gray-500">Building footprint</dt>
                <dd className="font-semibold text-gray-900">
                  {result.buildingFound ? formatSqFt(result.buildingSqFt) : "Not found, skipped"}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Mowable turf estimate</dt>
                <dd className="font-semibold text-gray-900">{formatSqFt(quote.turfSqFt)}</dd>
              </div>
            </dl>
          )}

          {result.source === "typed" && (
            <p className="text-sm text-gray-600">Lawn size entered: {formatSqFt(quote.turfSqFt)}</p>
          )}

          {quote.kind === "personal" ? (
            <div>
              <p
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                className="text-3xl font-bold text-gray-900 mb-3"
              >
                {PERSONAL_QUOTE_MESSAGE}
              </p>
              <p className="text-gray-600 text-sm mb-4">
                Lots with more than an acre of mowable turf need a personal quote.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <a
                  href={`tel:${PHONE_TEL}`}
                  className="inline-flex items-center justify-center px-5 py-3 text-sm font-bold text-white"
                  style={{ backgroundColor: "#2C5F2E" }}
                >
                  Call {PHONE_DISPLAY}
                </a>
                <a
                  href={`sms:${PHONE_TEL}`}
                  className="inline-flex items-center justify-center border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-900"
                >
                  Text {PHONE_DISPLAY}
                </a>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest mb-1" style={{ color: "#2C5F2E" }}>
                Weekly cut
              </p>
              <p
                style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                className="text-4xl font-bold text-gray-900"
              >
                ${quote.pricePerCut}
                <span className="text-lg font-semibold text-gray-600"> / cut</span>
              </p>
              <p className="text-gray-700 text-sm mt-2">
                {quote.kind === "condo" ? CONDO_MESSAGE : ESTIMATE_LABEL}
              </p>
            </div>
          )}

          {result.source !== "typed" && result.buildingFound === false && quote.kind !== "personal" && (
            <p className="text-gray-600 text-sm">
              We could not match a building outline for this lot, so the estimate uses the lot size minus
              the driveway, patio, and bed allowance only.
            </p>
          )}
        </section>
      )}

      {quote && quote.kind !== "personal" && <LawnQuotePreviewForm attribution={attribution} />}
      {quote && quote.kind === "personal" && <LawnQuotePreviewForm attribution={attribution} />}
    </div>
  );
}
