import { PrismaClient } from "../src/generated/prisma/client";
import * as dotenv from "dotenv";

// Load .env file
dotenv.config();

const prisma = new PrismaClient();

async function updateRegions() {
  console.log("🔍 Mengambil semua panti...");

  const allPanti = await prisma.$queryRaw<
    Array<{
      id: string;
      name: string;
      region: string | null;
    }>
  >`
    SELECT id, name, region
    FROM panti
    ORDER BY name;
  `;

  console.log(`📊 Total panti: ${allPanti.length}\n`);

  console.log("Data panti yang belum punya region:");
  allPanti.forEach((p, idx) => {
    console.log(`${idx + 1}. ${p.name} - Region: ${p.region || "NULL"}`);
  });

  console.log("\n");
  console.log("🎯 Silakan tentukan region untuk setiap panti:");
  console.log("Pilihan: KABUPATEN_TANGERANG atau KOTA_TANGERANG");
  console.log("\n");

  // Berdasarkan nama dan alamat panti, saya akan membantu kategorisasi
  // Anda bisa update manual jika ada yang salah

  const updates = [
    // Asumsi berdasarkan nama dan lokasi yang umum
    // KABUPATEN TANGERANG = area seperti Balaraja, Cisoka, Pagedangan, dll
    // KOTA TANGERANG = area dalam kota Tangerang

    // Ini contoh - Anda perlu sesuaikan dengan data aktual
    // Format: { id: "uuid", region: "KABUPATEN_TANGERANG" | "KOTA_TANGERANG" }
  ];

  console.log("❓ Apakah Anda ingin saya update semua panti ke KOTA_TANGERANG dulu?");
  console.log("   (Nanti bisa diubah manual satu per satu dari admin panel)");
  console.log("");
  console.log("💡 Atau Anda bisa update manual dari admin panel sekarang dengan edit setiap panti.");

  await prisma.$disconnect();
}

updateRegions();
