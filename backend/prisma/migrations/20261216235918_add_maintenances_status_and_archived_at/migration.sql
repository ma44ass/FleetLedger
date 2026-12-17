-- CreateEnum
CREATE TYPE "MaintenanceStatut" AS ENUM ('ACTIVE', 'ARCHIVED');

-- AlterTable
ALTER TABLE "maintenances" ADD COLUMN     "archivedAt" TIMESTAMP(3),
ADD COLUMN     "statut" "MaintenanceStatut" NOT NULL DEFAULT 'ACTIVE';
