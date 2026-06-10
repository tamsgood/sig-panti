-- CreateEnum
CREATE TYPE "Region" AS ENUM ('KABUPATEN_TANGERANG', 'KOTA_TANGERANG');

-- AlterTable
ALTER TABLE "panti" ADD COLUMN     "region" "Region";

-- CreateIndex
CREATE INDEX "panti_region_idx" ON "panti"("region");
