/*
  Warnings:

  - Changed the type of `type` on the `maintenances` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "TypeMaintenance" AS ENUM ('VIDANGE', 'PNEUS', 'FREINS', 'BATTERIE', 'DISTRIBUTION', 'CLIMATISATION', 'VISITE_TECHNIQUE', 'ASSURANCE', 'VIGNETTE', 'REPARATION', 'AUTRE');

-- AlterTable
ALTER TABLE "maintenances" ADD COLUMN     "sous_type" TEXT,
DROP COLUMN "type",
ADD COLUMN     "type" "TypeMaintenance" NOT NULL;

-- CreateIndex
CREATE INDEX "maintenances_type_idx" ON "maintenances"("type");
