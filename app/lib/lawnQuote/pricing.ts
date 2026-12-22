// Weekly mowing price from mowable turf. Bands are Noah's Dec 9 pick.
// Turf = lot sq ft − building footprint − 1,500 sq ft for driveway, patio, and beds.

export const HARDSCAPE_ALLOWANCE_SQFT = 1500;
export const CONDO_LOT_MINUS_BUILDING_SQFT = 1000;
export const CONDO_TURF_SQFT = 1500;
export const ACRE_SQFT = 43560;
export const PRICE_FLOOR = 45;

export const CONDO_MESSAGE = "$45 per cut, confirmed at first visit.";
export const PERSONAL_QUOTE_MESSAGE = "We'll quote this one personally";
export const ESTIMATE_LABEL = "Estimate, confirmed at first visit.";

export type QuoteKind = "priced" | "condo" | "personal";

export type QuoteResult = {
  kind: QuoteKind;
  pricePerCut: number | null;
  turfSqFt: number | null;
  message: string;
};

export function priceForTurf(turfSqFt: number): number | null {
  if (!Number.isFinite(turfSqFt)) return null;
  if (turfSqFt > ACRE_SQFT) return null;
  if (turfSqFt < 5000) return 45;
  if (turfSqFt < 8000) return 45;
  if (turfSqFt < 12000) return 50;
  if (turfSqFt < 16000) return 60;
  if (turfSqFt < 22000) return 70;
  return 95;
}

export function turfFromLot(lotSqFt: number, buildingSqFt: number | null): number {
  const building = buildingSqFt && buildingSqFt > 0 ? buildingSqFt : 0;
  return lotSqFt - building - HARDSCAPE_ALLOWANCE_SQFT;
}

export function quoteFromMeasurements(input: {
  lotSqFt: number;
  buildingSqFt: number | null;
}): QuoteResult {
  const { lotSqFt, buildingSqFt } = input;
  const turfSqFt = turfFromLot(lotSqFt, buildingSqFt);
  const lotMinusBuilding =
    buildingSqFt != null && buildingSqFt > 0 ? lotSqFt - buildingSqFt : null;

  if (turfSqFt > ACRE_SQFT) {
    return {
      kind: "personal",
      pricePerCut: null,
      turfSqFt,
      message: PERSONAL_QUOTE_MESSAGE,
    };
  }

  const condoByLot =
    lotMinusBuilding != null && lotMinusBuilding < CONDO_LOT_MINUS_BUILDING_SQFT;
  const condoByTurf = turfSqFt < CONDO_TURF_SQFT;
  if (condoByLot || condoByTurf) {
    return {
      kind: "condo",
      pricePerCut: PRICE_FLOOR,
      turfSqFt,
      message: CONDO_MESSAGE,
    };
  }

  const price = priceForTurf(turfSqFt) ?? PRICE_FLOOR;
  return {
    kind: "priced",
    pricePerCut: Math.max(PRICE_FLOOR, price),
    turfSqFt,
    message: ESTIMATE_LABEL,
  };
}

// Typed lawn size is treated as mowable turf. The customer already estimated
// the grass, so the 1,500 sq ft allowance is not subtracted again.
export function quoteFromTypedTurf(turfSqFt: number): QuoteResult {
  if (!Number.isFinite(turfSqFt) || turfSqFt <= 0) {
    return {
      kind: "priced",
      pricePerCut: null,
      turfSqFt: null,
      message: "Enter a lawn size in square feet.",
    };
  }

  if (turfSqFt > ACRE_SQFT) {
    return {
      kind: "personal",
      pricePerCut: null,
      turfSqFt,
      message: PERSONAL_QUOTE_MESSAGE,
    };
  }

  if (turfSqFt < CONDO_TURF_SQFT) {
    return {
      kind: "condo",
      pricePerCut: PRICE_FLOOR,
      turfSqFt,
      message: CONDO_MESSAGE,
    };
  }

  const price = priceForTurf(turfSqFt) ?? PRICE_FLOOR;
  return {
    kind: "priced",
    pricePerCut: Math.max(PRICE_FLOOR, price),
    turfSqFt,
    message: ESTIMATE_LABEL,
  };
}
