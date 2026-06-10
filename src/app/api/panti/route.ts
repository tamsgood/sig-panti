import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const querySchema = z.object({
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  radius: z.coerce.number().optional(), // meters
  q: z.string().optional(),
  type: z.enum(["ORPHANAGE", "NURSING_HOME"]).optional(),
  region: z.enum(["KABUPATEN_TANGERANG", "KOTA_TANGERANG"]).optional(),
});

export async function GET(req: Request) {
  const url = new URL(req.url);
  const parsed = querySchema.safeParse({
    lat: url.searchParams.get("lat") ?? undefined,
    lng: url.searchParams.get("lng") ?? undefined,
    radius: url.searchParams.get("radius") ?? undefined,
    q: url.searchParams.get("q") ?? undefined,
    type: url.searchParams.get("type") ?? undefined,
    region: url.searchParams.get("region") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid query params", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { lat, lng, radius, q, type, region } = parsed.data;
  const hasNear = typeof lat === "number" && typeof lng === "number";
  const r = radius ?? 5000;

  const qLike = q?.trim() ? `%${q.trim()}%` : null;

  const rows = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      type: "ORPHANAGE" | "NURSING_HOME";
      region: "KABUPATEN_TANGERANG" | "KOTA_TANGERANG" | null;
      address: string;
      description: string | null;
      contact_phone: string | null;
      resident_count: number | null;
      resident_type: "INTERNAL" | "EXTERNAL" | null;
      photo_urls: any;
      verified: boolean;
      lat: number | null;
      lng: number | null;
      distance_m: number | null;
    }>
  >`
    SELECT
      id,
      name,
      type,
      region,
      address,
      description,
      "contactPhone" as contact_phone,
      "residentCount" as resident_count,
      "residentType" as resident_type,
      "photoUrls" as photo_urls,
      verified,
      CASE WHEN geom IS NULL THEN NULL ELSE ST_Y((geom::geometry)) END as lat,
      CASE WHEN geom IS NULL THEN NULL ELSE ST_X((geom::geometry)) END as lng,
      CASE
        WHEN ${hasNear} = false OR geom IS NULL THEN NULL
        ELSE ST_Distance(
          geom,
          ST_SetSRID(ST_MakePoint(${lng ?? 0}, ${lat ?? 0}), 4326)::geography
        )
      END as distance_m
    FROM panti
    WHERE
      (${type ?? null}::"PantiType" IS NULL OR type = ${type ?? null}::"PantiType")
      AND (${region ?? null}::"Region" IS NULL OR region = ${region ?? null}::"Region")
      AND (${qLike}::text IS NULL OR name ILIKE ${qLike} OR address ILIKE ${qLike})
      AND (
        ${hasNear} = false
        OR geom IS NULL
        OR ST_DWithin(
          geom,
          ST_SetSRID(ST_MakePoint(${lng ?? 0}, ${lat ?? 0}), 4326)::geography,
          ${r}
        )
      )
    ORDER BY
      CASE WHEN ${hasNear} = false THEN 0 ELSE 1 END DESC,
      distance_m NULLS LAST,
      "updatedAt" DESC
    LIMIT 200;
  `;

  return NextResponse.json({
    items: rows.map((r) => ({
      id: r.id,
      name: r.name,
      type: r.type,
      region: r.region,
      address: r.address,
      description: r.description,
      contactPhone: r.contact_phone,
      residentCount: r.resident_count,
      residentType: r.resident_type,
      photoUrls: r.photo_urls ?? [],
      verified: r.verified,
      lat: r.lat,
      lng: r.lng,
      distanceM: r.distance_m,
    })),
  });
}

