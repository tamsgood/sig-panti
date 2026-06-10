import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  type: z.enum(["ORPHANAGE", "NURSING_HOME"]).optional(),
  region: z.enum(["KABUPATEN_TANGERANG", "KOTA_TANGERANG"]).optional().nullable(),
  address: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  contactPhone: z.string().optional().nullable(),
  residentCount: z.number().int().nonnegative().optional().nullable(),
  residentType: z.enum(["INTERNAL", "EXTERNAL"]).optional().nullable(),
  photoUrls: z.array(z.string().url()).optional(),
  verified: z.boolean().optional(),
  lat: z.number().optional().nullable(),
  lng: z.number().optional().nullable(),
});

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await params;
    const body = await req.json().catch(() => null);
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid body", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const data = parsed.data;
    const latProvided = "lat" in data;
    const lngProvided = "lng" in data;
    const updateGeom = latProvided || lngProvided;
    const hasPoint = typeof data.lat === "number" && typeof data.lng === "number";

    await prisma.$executeRaw`
      UPDATE panti
      SET
        name = COALESCE(${data.name ?? null}, name),
        type = COALESCE(${data.type ?? null}::"PantiType", type),
        region = COALESCE(${data.region ?? null}::"Region", region),
        address = COALESCE(${data.address ?? null}, address),
        description = COALESCE(${data.description ?? null}, description),
        "contactPhone" = COALESCE(${data.contactPhone ?? null}, "contactPhone"),
        "residentCount" = COALESCE(${data.residentCount ?? null}, "residentCount"),
        "residentType" = COALESCE(${data.residentType ?? null}::"ResidentType", "residentType"),
        "photoUrls" = COALESCE(${data.photoUrls ? JSON.stringify(data.photoUrls) : null}::jsonb, "photoUrls"),
        verified = COALESCE(${typeof data.verified === "boolean" ? data.verified : null}, verified),
        geom = CASE
          WHEN ${updateGeom} = false THEN geom
          WHEN ${hasPoint} = false THEN NULL
          ELSE ST_SetSRID(ST_MakePoint(${data.lng ?? 0}, ${data.lat ?? 0}), 4326)::geography
        END,
        "updatedAt" = now()
      WHERE id = ${id};
    `;

    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await prisma.panti.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

