/*
  Warnings:

  - Added the required column `boiteVitesse` to the `vehicules` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "BoiteVitesse" AS ENUM ('MANUELLE', 'AUTOMATIQUE');

-- AlterTable
ALTER TABLE "vehicules" ADD COLUMN     "boiteVitesse" "BoiteVitesse" NOT NULL;
