/*
  Warnings:

  - You are about to drop the column `growthRate` on the `SalesAnalysis` table. All the data in the column will be lost.
  - You are about to drop the column `outletId` on the `SalesAnalysis` table. All the data in the column will be lost.
  - You are about to drop the column `performance` on the `SalesAnalysis` table. All the data in the column will be lost.
  - You are about to drop the column `recommendation` on the `SalesAnalysis` table. All the data in the column will be lost.
  - You are about to drop the column `salesRecordId` on the `SalesAnalysis` table. All the data in the column will be lost.
  - You are about to drop the column `totalRevenue` on the `SalesAnalysis` table. All the data in the column will be lost.
  - You are about to drop the column `totalSales` on the `SalesAnalysis` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[period,dataHash]` on the table `SalesAnalysis` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `dataHash` to the `SalesAnalysis` table without a default value. This is not possible if the table is not empty.
  - Added the required column `insights` to the `SalesAnalysis` table without a default value. This is not possible if the table is not empty.
  - Added the required column `period` to the `SalesAnalysis` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `SalesAnalysis` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "SalesAnalysis" DROP CONSTRAINT "SalesAnalysis_outletId_fkey";

-- DropForeignKey
ALTER TABLE "SalesAnalysis" DROP CONSTRAINT "SalesAnalysis_salesRecordId_fkey";

-- AlterTable
ALTER TABLE "SalesAnalysis" DROP COLUMN "growthRate",
DROP COLUMN "outletId",
DROP COLUMN "performance",
DROP COLUMN "recommendation",
DROP COLUMN "salesRecordId",
DROP COLUMN "totalRevenue",
DROP COLUMN "totalSales",
ADD COLUMN     "dataHash" TEXT NOT NULL,
ADD COLUMN     "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "insights" JSONB NOT NULL,
ADD COLUMN     "period" TEXT NOT NULL,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "SalesAnalysis_period_dataHash_key" ON "SalesAnalysis"("period", "dataHash");
