/*
  Warnings:

  - You are about to drop the column `capacity` on the `panti` table. All the data in the column will be lost.
  - You are about to drop the column `contactEmail` on the `panti` table. All the data in the column will be lost.
  - You are about to drop the column `contactWa` on the `panti` table. All the data in the column will be lost.
  - You are about to drop the column `established` on the `panti` table. All the data in the column will be lost.
  - You are about to drop the column `facilities` on the `panti` table. All the data in the column will be lost.
  - You are about to drop the column `operatingHours` on the `panti` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "ResidentType" AS ENUM ('INTERNAL', 'EXTERNAL');

-- AlterTable
ALTER TABLE "panti" DROP COLUMN "capacity",
DROP COLUMN "contactEmail",
DROP COLUMN "contactWa",
DROP COLUMN "established",
DROP COLUMN "facilities",
DROP COLUMN "operatingHours",
ADD COLUMN     "residentType" "ResidentType";
