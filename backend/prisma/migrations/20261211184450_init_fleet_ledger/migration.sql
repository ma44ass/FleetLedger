-- CreateEnum
CREATE TYPE "Carburant" AS ENUM ('DIESEL', 'ESSENCE', 'HYBRIDE', 'ELECTRIQUE');

-- CreateEnum
CREATE TYPE "EtatAchat" AS ENUM ('NEUF', 'OCCASION');

-- CreateEnum
CREATE TYPE "VehiculeStatut" AS ENUM ('ACTIVE', 'IN_MAINTENANCE', 'OUT_OF_SERVICE', 'ARCHIVED');

-- CreateTable
CREATE TABLE "vehicules" (
    "id" TEXT NOT NULL,
    "immatriculation" TEXT NOT NULL,
    "marque" TEXT NOT NULL,
    "modele" TEXT NOT NULL,
    "annee" INTEGER NOT NULL,
    "couleur" TEXT,
    "carburant" "Carburant" NOT NULL,
    "etat_achat" "EtatAchat" NOT NULL,
    "date_achat" TIMESTAMP(3) NOT NULL,
    "garantie_expire_le" TIMESTAMP(3),
    "assurance_expire_le" TIMESTAMP(3) NOT NULL,
    "kilometrage" INTEGER NOT NULL DEFAULT 0,
    "prochaine_vidange_km" INTEGER,
    "statut" "VehiculeStatut" NOT NULL DEFAULT 'ACTIVE',
    "archived_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vehicules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "maintenances" (
    "id" TEXT NOT NULL,
    "vehicule_id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "date_intervention" TIMESTAMP(3) NOT NULL,
    "kilometrage_intervention" INTEGER NOT NULL,
    "cout" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "maintenances_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "vehicules_immatriculation_key" ON "vehicules"("immatriculation");

-- CreateIndex
CREATE INDEX "vehicules_statut_idx" ON "vehicules"("statut");

-- CreateIndex
CREATE INDEX "vehicules_assurance_expire_le_idx" ON "vehicules"("assurance_expire_le");

-- CreateIndex
CREATE INDEX "maintenances_vehicule_id_idx" ON "maintenances"("vehicule_id");

-- CreateIndex
CREATE INDEX "maintenances_date_intervention_idx" ON "maintenances"("date_intervention");

-- AddForeignKey
ALTER TABLE "maintenances" ADD CONSTRAINT "maintenances_vehicule_id_fkey" FOREIGN KEY ("vehicule_id") REFERENCES "vehicules"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
