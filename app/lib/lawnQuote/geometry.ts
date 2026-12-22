import polygonClipping, {
  type MultiPolygon,
  type Pair,
  type Polygon,
  type Ring,
} from "polygon-clipping";

export type EsriPolygon = {
  rings: number[][][];
};

function closeRing(ring: Pair[]): Ring {
  if (ring.length === 0) return ring;
  const first = ring[0];
  const last = ring[ring.length - 1];
  if (first[0] === last[0] && first[1] === last[1]) return ring;
  return [...ring, [first[0], first[1]]];
}

function ringArea(ring: Ring): number {
  let area = 0;
  for (let i = 0; i < ring.length - 1; i++) {
    area += ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1];
  }
  return area / 2;
}

export function multiPolygonArea(geom: MultiPolygon): number {
  let total = 0;
  for (const polygon of geom) {
    if (!polygon.length) continue;
    total += Math.abs(ringArea(polygon[0]));
    for (let i = 1; i < polygon.length; i++) {
      total -= Math.abs(ringArea(polygon[i]));
    }
  }
  return total;
}

function asPairRing(ring: number[][]): Ring {
  return closeRing(
    ring
      .filter((pt) => Number.isFinite(pt[0]) && Number.isFinite(pt[1]))
      .map((pt) => [pt[0], pt[1]] as Pair),
  );
}

// ArcGIS rings: outer rings are clockwise, holes are counter-clockwise.
export function esriRingsToMultiPolygon(rings: number[][][]): MultiPolygon {
  const polygons: Polygon[] = [];
  for (const raw of rings) {
    const ring = asPairRing(raw);
    if (ring.length < 4) continue;
    const area = ringArea(ring);
    if (area < 0 || polygons.length === 0) {
      polygons.push([ring]);
    } else {
      polygons[polygons.length - 1].push(ring);
    }
  }
  return polygons;
}

export function unionAreaSqFt(polygons: MultiPolygon[]): number {
  const parts = polygons.filter((geom) => geom.length > 0);
  if (parts.length === 0) return 0;
  if (parts.length === 1) return multiPolygonArea(parts[0]);
  try {
    return multiPolygonArea(polygonClipping.union(parts[0], ...parts.slice(1)));
  } catch {
    return parts.reduce((sum, geom) => sum + multiPolygonArea(geom), 0);
  }
}

export function intersectionAreaSqFt(parcel: MultiPolygon, buildings: MultiPolygon): number {
  if (!parcel.length || !buildings.length) return 0;
  try {
    return multiPolygonArea(polygonClipping.intersection(parcel, buildings));
  } catch {
    return 0;
  }
}

export function unionPolygons(polygons: MultiPolygon[]): MultiPolygon {
  const parts = polygons.filter((geom) => geom.length > 0);
  if (parts.length === 0) return [];
  if (parts.length === 1) return parts[0];
  try {
    return polygonClipping.union(parts[0], ...parts.slice(1));
  } catch {
    return parts.flat();
  }
}

export function bboxOfRings(rings: number[][][]): {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
} | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const ring of rings) {
    for (const pt of ring) {
      if (!Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) continue;
      minX = Math.min(minX, pt[0]);
      minY = Math.min(minY, pt[1]);
      maxX = Math.max(maxX, pt[0]);
      maxY = Math.max(maxY, pt[1]);
    }
  }
  if (!Number.isFinite(minX)) return null;
  return { minX, minY, maxX, maxY };
}
