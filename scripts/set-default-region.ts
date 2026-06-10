import { PrismaClient } from "../src/generated/prisma/client";
import * as dotenv from "dotenv";

// Load .env file
dotenv.config();

const prisma = new PrismaClient();

async function setDefaultRegion() {
  console.log("🔍 Mengecek panti tanpa region...");

  const pantiWithoutRegion = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      address: string;
      region: string | null;
    }>
  >`
    SELECT id, name, address, region
    FROM panti
    WHERE region IS NULL
    ORDER BY name;
  `;

  console.log(`📊 Ditemukan ${pantiWithoutRegion.length} panti tanpa region\n`);

  if (pantiWithoutRegion.length === 0) {
    console.log("✅ Semua panti sudah memiliki region!");
    await prisma.$disconnect();
    return;
  }

  console.log("Daftar panti yang akan diupdate:\n");
  pantiWithoutRegion.forEach((p, idx) => {
    console.log(`${idx + 1}. ${p.name}`);
    console.log(`   Alamat: ${p.address.substring(0, 60)}...`);
  });

  console.log("\n🔄 Mengupdate semua panti NULL ke KOTA_TANGERANG...");
  console.log("   (Anda bisa edit satu per satu nanti dari admin panel)\n");

  let updated = 0;
  
  for (const panti of pantiWithoutRegion) {
    try {
      await prisma.$executeRaw`
        UPDATE panti
        SET region = 'KOTA_TANGERANG'::"Region"
        WHERE id = ${panti.id}
      `;
      console.log(`✅ ${panti.name}`);
      updated++;
    } catch (error) {
      console.error(`❌ Error updating ${panti.name}:`, error);
    }
  }

  console.log(`\n🎉 Selesai! ${updated} panti berhasil diupdate ke KOTA_TANGERANG`);
  console.log("\n📝 Langkah selanjutnya:");
  console.log("   1. Buka admin panel di http://localhost:3000/admin");
  console.log("   2. Edit setiap panti yang sebenarnya di KABUPATEN_TANGERANG");
  console.log("   3. Ubah region-nya ke KABUPATEN_TANGERANG");
  console.log("   4. Setelah selesai, jalankan: npm run export:data");

  await prisma.$disconnect();
}

setDefaultRegion();
