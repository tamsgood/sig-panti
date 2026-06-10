import { PrismaClient } from "../src/generated/prisma/client";
import * as dotenv from "dotenv";

// Load .env file
dotenv.config();

const prisma = new PrismaClient();

async function checkDistribution() {
  console.log("📊 Distribusi Wilayah Panti:\n");

  const allPanti = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      region: string | null;
      address: string;
    }>
  >`
    SELECT id, name, region, address
    FROM panti
    ORDER BY region, name;
  `;

  const kabupaten = allPanti.filter(p => p.region === "KABUPATEN_TANGERANG");
  const kota = allPanti.filter(p => p.region === "KOTA_TANGERANG");
  const nullRegion = allPanti.filter(p => p.region === null);

  console.log(`🏘️  KABUPATEN TANGERANG: ${kabupaten.length} panti`);
  kabupaten.forEach((p, idx) => {
    console.log(`   ${idx + 1}. ${p.name}`);
  });

  console.log(`\n🏙️  KOTA TANGERANG: ${kota.length} panti`);
  kota.forEach((p, idx) => {
    console.log(`   ${idx + 1}. ${p.name}`);
  });

  if (nullRegion.length > 0) {
    console.log(`\n❓ NULL (Belum di-set): ${nullRegion.length} panti`);
    nullRegion.forEach((p, idx) => {
      console.log(`   ${idx + 1}. ${p.name}`);
    });
  }

  console.log(`\n📈 TOTAL: ${allPanti.length} panti`);

  await prisma.$disconnect();
}

checkDistribution();
