/*
  Warnings:

  - A unique constraint covering the columns `[dataHash]` on the table `StaffAnalysis` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `aiInsights` to the `StaffAnalysis` table without a default value. This is not possible if the table is not empty.
  - Added the required column `dataHash` to the `StaffAnalysis` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `StaffAnalysis` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "StaffAnalysis" ADD COLUMN     "aiInsights" JSONB NOT NULL,
ADD COLUMN     "dataHash" TEXT NOT NULL,
ADD COLUMN     "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "StaffAnalysis_dataHash_key" ON "StaffAnalysis"("dataHash");
