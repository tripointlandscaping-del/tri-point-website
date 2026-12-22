import { quoteAddress } from "../../lib/lawnQuote/lookup";
import { quoteFromTypedTurf } from "../../lib/lawnQuote/pricing";

export const dynamic = "force-dynamic";

const NOINDEX = { "X-Robots-Tag": "noindex, nofollow" };

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: NOINDEX });
}

export async function POST(request: Request) {
  let payload: { address?: unknown; lawnSqFt?: unknown };
  try {
    payload = (await request.json()) as { address?: unknown; lawnSqFt?: unknown };
  } catch {
    return json({ status: "lookup_failed", message: "Enter an address or a lawn size." }, 400);
  }

  if (payload.lawnSqFt != null && payload.lawnSqFt !== "") {
    const turf = typeof payload.lawnSqFt === "number" ? payload.lawnSqFt : Number(payload.lawnSqFt);
    const quote = quoteFromTypedTurf(turf);
    if (quote.pricePerCut == null && quote.kind !== "personal") {
      return json({ status: "invalid", message: quote.message }, 400);
    }
    return json({
      status: "quoted",
      source: "typed",
      turfSqFt: quote.turfSqFt,
      quote,
    });
  }

  const address = typeof payload.address === "string" ? payload.address : "";
  if (!address.trim()) {
    return json({ status: "not_found", message: "Enter a street address." }, 400);
  }

  const result = await quoteAddress(address);
  return json(result, result.status === "quoted" ? 200 : 200);
}
