/*
  Warnings:

  - You are about to drop the column `minimumStock` on the `InventoryItem` table. All the data in the column will be lost.
  - You are about to drop the column `unitCost` on the `InventoryItem` table. All the data in the column will be lost.
  - Added the required column `maxStock` to the `InventoryItem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `reorderLevel` to the `InventoryItem` table without a default value. This is not possible if the table is not empty.
  - Added the required column `unitPrice` to the `InventoryItem` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "InventoryItem" DROP COLUMN "minimumStock",
DROP COLUMN "unitCost",
ADD COLUMN     "maxStock" INTEGER NOT NULL,
ADD COLUMN     "reorderLevel" INTEGER NOT NULL,
ADD COLUMN     "sku" TEXT,
ADD COLUMN     "supplier" TEXT,
ADD COLUMN     "unitPrice" DOUBLE PRECISION NOT NULL;
