import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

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
      created_at: Date;
      updated_at: Date;
      lat: number | null;
      lng: number | null;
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
      "createdAt" as created_at,
      "updatedAt" as updated_at,
      CASE WHEN geom IS NULL THEN NULL ELSE ST_Y((geom::geometry)) END as lat,
      CASE WHEN geom IS NULL THEN NULL ELSE ST_X((geom::geometry)) END as lng
    FROM panti
    WHERE id = ${id}
    LIMIT 1;
  `;

  const p = rows[0];
  if (!p) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    id: p.id,
    name: p.name,
    type: p.type,
    region: p.region,
    address: p.address,
    description: p.description,
    contactPhone: p.contact_phone,
    residentCount: p.resident_count,
    residentType: p.resident_type,
    photoUrls: p.photo_urls ?? [],
    verified: p.verified,
    createdAt: p.created_at,
    updatedAt: p.updated_at,
    lat: p.lat,
    lng: p.lng,
  });
}

