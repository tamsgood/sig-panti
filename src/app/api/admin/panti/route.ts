import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { randomUUID } from "crypto";

const createSchema = z.object({
  name: z.string().min(1),
  type: z.enum(["ORPHANAGE", "NURSING_HOME"]),
  region: z.enum(["KABUPATEN_TANGERANG", "KOTA_TANGERANG"]).optional().nullable(),
  address: z.string().min(1),
  description: z.string().optional().nullable(),
  contactPhone: z.string().optional().nullable(),
  residentCount: z.number().int().nonnegative().optional().nullable(),
  residentType: z.enum(["INTERNAL", "EXTERNAL"]).optional().nullable(),
  photoUrls: z.array(z.string().url()).optional().default([]),
  verified: z.boolean().optional().default(false),
  lat: z.number().optional().nullable(),
  lng: z.number().optional().nullable(),
});

export async function POST(req: Request) {
  const session = await requireAdmin();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid body", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const hasPoint = typeof data.lat === "number" && typeof data.lng === "number";
  const id = randomUUID();

  try {
    const rows = await prisma.$queryRaw<Array<{ id: string }>>`
      INSERT INTO panti (
        id, name, type, region, address, description,
        "contactPhone", "residentCount", "residentType",
        "photoUrls", verified, geom,
        "updatedAt"
      )
      VALUES (
        ${id}::uuid,
        ${data.name},
        ${data.type}::"PantiType",
        ${data.region ?? null}::"Region",
        ${data.address},
        ${data.description ?? null},
        ${data.contactPhone ?? null},
        ${data.residentCount ?? null},
        ${data.residentType ?? null}::"ResidentType",
        ${JSON.stringify(data.photoUrls)}::jsonb,
        ${data.verified},
        CASE
          WHEN ${hasPoint} = false THEN NULL
          ELSE ST_SetSRID(ST_MakePoint(${data.lng ?? 0}, ${data.lat ?? 0}), 4326)::geography
        END,
        NOW()
      )
      RETURNING id;
    `;

    const newId = rows[0]?.id;
    if (!newId) {
      return NextResponse.json({ error: "Failed to create panti" }, { status: 500 });
    }

    return NextResponse.json({ id: newId });
  } catch (e) {
    return NextResponse.json({ error: "Failed to create panti" }, { status: 500 });
  }
}

