/*
  Warnings:

  - A unique constraint covering the columns `[billId]` on the table `SalesRecord` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "SalesRecord" ADD COLUMN     "billId" INTEGER,
ADD COLUMN     "customerName" TEXT,
ADD COLUMN     "discount" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "paymentMethod" TEXT,
ALTER COLUMN "storeType" DROP DEFAULT;

-- CreateIndex
CREATE UNIQUE INDEX "SalesRecord_billId_key" ON "SalesRecord"("billId");
