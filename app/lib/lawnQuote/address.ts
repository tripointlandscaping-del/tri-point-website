const STREET_SUFFIXES = new Set([
  "ALY",
  "ALLEY",
  "AVE",
  "AVENUE",
  "BLVD",
  "BOULEVARD",
  "CIR",
  "CIRCLE",
  "CT",
  "COURT",
  "CV",
  "COVE",
  "DR",
  "DRIVE",
  "HWY",
  "HIGHWAY",
  "LN",
  "LANE",
  "LOOP",
  "PKWY",
  "PARKWAY",
  "PL",
  "PLACE",
  "PT",
  "POINT",
  "RD",
  "ROAD",
  "SQ",
  "ST",
  "STREET",
  "TER",
  "TERRACE",
  "TRL",
  "TRAIL",
  "WAY",
]);

const DIRECTIONALS = new Set(["N", "S", "E", "W", "NE", "NW", "SE", "SW"]);

export type ParsedAddress = {
  number: string;
  street: string;
  likePrefix: string;
};

export function sanitizeAddressInput(value: string): string {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9#.\-,' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

export function parseStreetAddress(raw: string): ParsedAddress | null {
  const cleaned = sanitizeAddressInput(raw);
  if (!cleaned) return null;

  const beforeComma = cleaned.split(",")[0]?.trim() ?? "";
  const withoutUnit = beforeComma
    .replace(/\b(?:APT|UNIT|STE|SUITE|#)\s*[A-Z0-9-]+\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const match = withoutUnit.match(/^(\d+[A-Z]?)\s+(.+)$/);
  if (!match) return null;

  const number = match[1];
  const tokens = match[2].split(" ").filter(Boolean);
  while (tokens.length > 1 && STREET_SUFFIXES.has(tokens[tokens.length - 1])) {
    tokens.pop();
  }
  while (tokens.length > 1 && DIRECTIONALS.has(tokens[tokens.length - 1])) {
    tokens.pop();
  }
  if (tokens.length > 1 && DIRECTIONALS.has(tokens[0])) {
    tokens.shift();
  }

  const street = tokens.join(" ").replace(/'/g, "''");
  if (!street || street.length < 2) return null;

  return {
    number,
    street,
    likePrefix: `${number} ${street}`,
  };
}

export function sqlSafeLikePrefix(prefix: string): string | null {
  if (!/^[A-Z0-9][A-Z0-9 .'-]{1,80}$/.test(prefix)) return null;
  return prefix.replace(/'/g, "''");
}
