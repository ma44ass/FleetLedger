-- AlterTable
ALTER TABLE "maintenances" ADD COLUMN     "date_echeance" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "maintenances_date_echeance_idx" ON "maintenances"("date_echeance");
