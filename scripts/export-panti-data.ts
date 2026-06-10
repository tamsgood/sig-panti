import { PrismaClient } from "../src/generated/prisma/client";
import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";

// Load .env file
dotenv.config();

const prisma = new PrismaClient();

async function exportPantiData() {
  console.log("🔍 Mengambil data panti dari database...");

  const pantiData = await prisma.$queryRaw<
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
    ORDER BY "createdAt" ASC;
  `;

  console.log(`✅ Berhasil mengambil ${pantiData.length} data panti`);

  // Format data untuk seed file
  const seedData = pantiData.map((p) => ({
    id: p.id,
    name: p.name,
    type: p.type,
    region: p.region,
    address: p.address,
    description: p.description,
    contactPhone: p.contact_phone,
    residentCount: p.resident_count,
    residentType: p.resident_type,
    photoUrls: p.photo_urls,
    verified: p.verified,
    lat: p.lat,
    lng: p.lng,
  }));

  // Simpan ke file JSON
  const outputPath = path.join(__dirname, "../prisma/panti-backup.json");
  fs.writeFileSync(outputPath, JSON.stringify(seedData, null, 2), "utf-8");

  console.log(`💾 Data berhasil disimpan ke: prisma/panti-backup.json`);
  console.log(`📊 Total: ${seedData.length} panti`);

  // Generate seed.ts content
  const seedContent = `import { PrismaClient } from "../src/generated/prisma/client";
import * as dotenv from "dotenv";

// Load .env file
dotenv.config();

const prisma = new PrismaClient();

const pantiData = ${JSON.stringify(seedData, null, 2)};

async function main() {
  console.log("🌱 Seeding data panti...");

  for (const panti of pantiData) {
    const hasPoint = typeof panti.lat === "number" && typeof panti.lng === "number";

    try {
      await prisma.$executeRaw\`
        INSERT INTO panti (
          id, name, type, region, address, description,
          "contactPhone", "residentCount", "residentType",
          "photoUrls", verified, geom,
          "createdAt", "updatedAt"
        )
        VALUES (
          \${panti.id}::uuid,
          \${panti.name},
          \${panti.type}::"PantiType",
          \${panti.region ?? null}::"Region",
          \${panti.address},
          \${panti.description ?? null},
          \${panti.contactPhone ?? null},
          \${panti.residentCount ?? null},
          \${panti.residentType ?? null}::"ResidentType",
          \${JSON.stringify(panti.photoUrls)}::jsonb,
          \${panti.verified},
          CASE
            WHEN \${hasPoint} = false THEN NULL
            ELSE ST_SetSRID(ST_MakePoint(\${panti.lng ?? 0}, \${panti.lat ?? 0}), 4326)::geography
          END,
          NOW(),
          NOW()
        )
        ON CONFLICT (id) DO UPDATE SET
          name = EXCLUDED.name,
          type = EXCLUDED.type,
          region = EXCLUDED.region,
          address = EXCLUDED.address,
          description = EXCLUDED.description,
          "contactPhone" = EXCLUDED."contactPhone",
          "residentCount" = EXCLUDED."residentCount",
          "residentType" = EXCLUDED."residentType",
          "photoUrls" = EXCLUDED."photoUrls",
          verified = EXCLUDED.verified,
          geom = EXCLUDED.geom,
          "updatedAt" = NOW();
      \`;

      console.log(\`✅ \${panti.name}\`);
    } catch (error) {
      console.error(\`❌ Error seeding \${panti.name}:\`, error);
    }
  }

  console.log(\`🎉 Seeding selesai! Total: \${pantiData.length} panti\`);
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
`;

  const seedPath = path.join(__dirname, "../prisma/seed.ts");
  fs.writeFileSync(seedPath, seedContent, "utf-8");

  console.log(`📝 Seed file berhasil di-generate: prisma/seed.ts`);
  console.log("");
  console.log("📚 Cara menggunakan:");
  console.log("   1. Di laptop baru, clone repository");
  console.log("   2. Install dependencies: npm install");
  console.log("   3. Setup database: npx prisma migrate deploy");
  console.log("   4. Import data: npm run prisma:seed");
  console.log("");

  await prisma.$disconnect();
}

exportPantiData();
