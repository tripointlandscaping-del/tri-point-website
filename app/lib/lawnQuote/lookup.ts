import { parseStreetAddress, sqlSafeLikePrefix } from "./address";
import {
  bboxOfRings,
  esriRingsToMultiPolygon,
  intersectionAreaSqFt,
  unionAreaSqFt,
  unionPolygons,
  type EsriPolygon,
} from "./geometry";
import { quoteFromMeasurements, type QuoteResult } from "./pricing";

const MACOMB_QUERY =
  "https://services6.arcgis.com/K0qS4r8AEJxrE8em/arcgis/rest/services/Macomb_County_Parcel_Data/FeatureServer/10/query";
const OAKLAND_QUERY =
  "https://gisservices.oakgov.com/arcgis/rest/services/Enterprise/EnterpriseOpenParcelDataMapService/MapServer/1/query";
// Public Esri layer of Microsoft US Building Footprints. The Michigan GeoJSON
// is 1.24 GiB unzipped, so this page queries footprints by parcel instead of
// shipping or downloading the state file.
const BUILDING_QUERY =
  "https://services.arcgis.com/P3ePLMYs2RVChkJx/ArcGIS/rest/services/MSBFP2/FeatureServer/0/query";

const MI_SOUTH_FT = 2253;
const LOOKUP_TIMEOUT_MS = 12000;

export type ParcelHit = {
  county: "Macomb" | "Oakland";
  address: string;
  lotSqFt: number;
  rings2253: number[][][];
  rings4326: number[][][];
};

export type AddressQuote =
  | {
      status: "quoted";
      county: "Macomb" | "Oakland";
      matchedAddress: string;
      lotSqFt: number;
      buildingSqFt: number | null;
      buildingFound: boolean;
      quote: QuoteResult;
    }
  | {
      status: "not_found" | "lookup_failed";
      message: string;
    };

type ArcGisFeature = {
  attributes?: Record<string, unknown>;
  geometry?: EsriPolygon;
};

type ArcGisResponse = {
  error?: { message?: string };
  features?: ArcGisFeature[];
};

async function arcgisQuery(url: string, params: Record<string, string>): Promise<ArcGisResponse> {
  const target = new URL(url);
  for (const [key, value] of Object.entries(params)) {
    target.searchParams.set(key, value);
  }
  const response = await fetch(target, {
    method: "GET",
    cache: "no-store",
    signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
    headers: { Accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Lookup failed (${response.status})`);
  }
  const data = (await response.json()) as ArcGisResponse;
  if (data.error) {
    throw new Error(data.error.message || "Lookup failed");
  }
  return data;
}

function featureAddress(feature: ArcGisFeature, county: "Macomb" | "Oakland"): string {
  const attrs = feature.attributes ?? {};
  const value = county === "Macomb" ? attrs.ADDRESS : attrs.SITEADDRESS;
  return typeof value === "string" ? value : "";
}

function pickBestFeature(
  features: ArcGisFeature[],
  county: "Macomb" | "Oakland",
  likePrefix: string,
): ArcGisFeature | null {
  const withGeometry = features.filter((feature) => feature.geometry?.rings?.length);
  if (withGeometry.length === 0) return null;
  const exact = withGeometry.find((feature) => {
    const address = featureAddress(feature, county).toUpperCase();
    return address === likePrefix || address.startsWith(`${likePrefix} `);
  });
  return exact ?? withGeometry[0];
}

async function queryCounty(
  county: "Macomb" | "Oakland",
  likePrefix: string,
  outSR: number,
): Promise<ArcGisFeature[]> {
  const safe = sqlSafeLikePrefix(likePrefix);
  if (!safe) return [];
  const where =
    county === "Macomb"
      ? `ADDRESS LIKE '${safe}%' OR propstreetcombined LIKE '${safe}%'`
      : `SITEADDRESS LIKE '${safe}%'`;
  const data = await arcgisQuery(county === "Macomb" ? MACOMB_QUERY : OAKLAND_QUERY, {
    where,
    outFields: county === "Macomb" ? "ADDRESS,propstreetcombined,Shape__Area" : "SITEADDRESS",
    returnGeometry: "true",
    outSR: String(outSR),
    f: "json",
  });
  return data.features ?? [];
}

async function findParcel(likePrefix: string): Promise<ParcelHit | null> {
  for (const county of ["Macomb", "Oakland"] as const) {
    const [feet, degrees] = await Promise.all([
      queryCounty(county, likePrefix, MI_SOUTH_FT),
      queryCounty(county, likePrefix, 4326),
    ]);
    const picked = pickBestFeature(feet, county, likePrefix);
    if (!picked?.geometry?.rings?.length) continue;
    const match4326 =
      degrees.find(
        (feature) => featureAddress(feature, county) === featureAddress(picked, county),
      ) ?? degrees[0];
    const parcel = esriRingsToMultiPolygon(picked.geometry.rings);
    const lotSqFt = Math.round(unionAreaSqFt([parcel]));
    if (lotSqFt <= 0) continue;
    return {
      county,
      address: featureAddress(picked, county),
      lotSqFt,
      rings2253: picked.geometry.rings,
      rings4326: match4326?.geometry?.rings ?? [],
    };
  }
  return null;
}

async function buildingFootprintSqFt(parcel: ParcelHit): Promise<number | null> {
  const box = bboxOfRings(parcel.rings4326);
  if (!box) return null;
  const pad = 0.00035;
  const geometry = JSON.stringify({
    xmin: box.minX - pad,
    ymin: box.minY - pad,
    xmax: box.maxX + pad,
    ymax: box.maxY + pad,
    spatialReference: { wkid: 4326 },
  });

  try {
    const data = await arcgisQuery(BUILDING_QUERY, {
      geometry,
      geometryType: "esriGeometryEnvelope",
      inSR: "4326",
      spatialRel: "esriSpatialRelIntersects",
      outFields: "OBJECTID",
      returnGeometry: "true",
      outSR: String(MI_SOUTH_FT),
      f: "json",
    });
    const buildingParts = (data.features ?? [])
      .map((feature) => feature.geometry?.rings)
      .filter((rings): rings is number[][][] => Boolean(rings?.length))
      .map((rings) => esriRingsToMultiPolygon(rings));
    if (buildingParts.length === 0) return null;
    const parcelGeom = esriRingsToMultiPolygon(parcel.rings2253);
    const buildings = unionPolygons(buildingParts);
    const area = Math.round(intersectionAreaSqFt(parcelGeom, buildings));
    return area > 0 ? area : null;
  } catch {
    return null;
  }
}

export async function quoteAddress(rawAddress: string): Promise<AddressQuote> {
  const parsed = parseStreetAddress(rawAddress);
  if (!parsed) {
    return {
      status: "not_found",
      message: "Enter a street number and street name, for example 123 Main St.",
    };
  }

  try {
    const parcel = await findParcel(parsed.likePrefix);
    if (!parcel) {
      return {
        status: "not_found",
        message:
          "We couldn't find that address in the Macomb or Oakland County parcel records. You can type the lawn size instead.",
      };
    }

    const buildingSqFt = await buildingFootprintSqFt(parcel);
    const quote = quoteFromMeasurements({
      lotSqFt: parcel.lotSqFt,
      buildingSqFt,
    });

    return {
      status: "quoted",
      county: parcel.county,
      matchedAddress: parcel.address,
      lotSqFt: parcel.lotSqFt,
      buildingSqFt,
      buildingFound: buildingSqFt != null,
      quote,
    };
  } catch {
    return {
      status: "lookup_failed",
      message:
        "The county lookup is unavailable right now. You can type the lawn size instead.",
    };
  }
}
