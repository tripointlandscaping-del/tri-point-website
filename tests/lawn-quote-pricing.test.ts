import assert from "node:assert/strict";
import { parseStreetAddress } from "../app/lib/lawnQuote/address";
import {
  quoteFromMeasurements,
  quoteFromTypedTurf,
  turfFromLot,
} from "../app/lib/lawnQuote/pricing";

const parsed = parseStreetAddress("15325 Valerie Dr, Macomb, MI 48044");
assert.equal(parsed?.likePrefix, "15325 VALERIE");

assert.equal(turfFromLot(8575, 2199), 4876);
assert.equal(quoteFromMeasurements({ lotSqFt: 2968, buildingSqFt: 2651 }).kind, "condo");
assert.equal(quoteFromMeasurements({ lotSqFt: 2968, buildingSqFt: 2651 }).message, "$45 per cut, confirmed at first visit.");
assert.equal(quoteFromMeasurements({ lotSqFt: 8575, buildingSqFt: 2199 }).pricePerCut, 45);
assert.equal(quoteFromMeasurements({ lotSqFt: 13231, buildingSqFt: 3204 }).pricePerCut, 50);
assert.equal(quoteFromMeasurements({ lotSqFt: 50000, buildingSqFt: 2000 }).kind, "personal");
assert.equal(quoteFromTypedTurf(4500).pricePerCut, 45);
assert.equal(quoteFromTypedTurf(9000).pricePerCut, 50);
assert.equal(quoteFromTypedTurf(50000).kind, "personal");
assert.equal(quoteFromTypedTurf(1200).kind, "condo");

console.log("lawn-quote pricing tests passed");
