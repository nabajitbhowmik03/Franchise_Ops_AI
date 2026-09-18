import dotenv from "dotenv";
dotenv.config();

import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

async function createInventoryData() {
  try {
    const salesRecords = await prisma.salesRecord.findMany({
      orderBy: {
        saleDate: "asc",
      },
    });

    console.log(`Found ${salesRecords.length} sales records`);

    // Group actual sales by outlet + category
    const inventoryMap = new Map<
      string,
      {
        outletId: number;
        category: string;
        totalSold: number;
        totalRevenue: number;
        transactions: number;
      }
    >();

    for (const sale of salesRecords) {
      const key = `${sale.outletId}-${sale.category}`;

      const existing = inventoryMap.get(key);

      if (existing) {
        existing.totalSold += sale.quantity;
        existing.totalRevenue += sale.revenue;
        existing.transactions += 1;
      } else {
        inventoryMap.set(key, {
          outletId: sale.outletId,
          category: sale.category,
          totalSold: sale.quantity,
          totalRevenue: sale.revenue,
          transactions: 1,
        });
      }
    }

    // Remove old generated inventory
    await prisma.inventoryItem.deleteMany();

    let index = 0;

    for (const item of inventoryMap.values()) {
      index++;

      /*
       * Average quantity sold per transaction.
       * This comes directly from the real sales data.
       */
      const averageDemand =
        item.totalSold / item.transactions;

      /*
       * Estimate unit price from actual sales.
       */
      const unitPrice =
        item.totalSold > 0
          ? Math.round(
              item.totalRevenue / item.totalSold
            )
          : 100;

      /*
       * Base reorder level from actual demand.
       */
      const reorderLevel = Math.max(
        Math.ceil(averageDemand * 3),
        5
      );

      /*
       * Maximum stock.
       */
      const maxStock = Math.max(
        reorderLevel * 4,
        20
      );

      /*
       * Create different realistic stock situations.
       *
       * This is NOT changing the sales data.
       * It represents the current inventory position
       * that is missing from your CSV.
       */
      let currentStock: number;

      const pattern = index % 10;

      if (pattern === 0) {
        // Out of stock
        currentStock = 0;
      } else if (pattern === 1 || pattern === 2) {
        // Low stock
        currentStock = Math.max(
          1,
          Math.floor(reorderLevel * 0.5)
        );
      } else if (pattern === 3) {
        // Overstocked
        currentStock = maxStock + Math.ceil(
          averageDemand * 2
        );
      } else {
        // Normal stock
        currentStock = Math.max(
          reorderLevel + 5,
          Math.ceil(averageDemand * 6)
        );

        currentStock = Math.min(
          currentStock,
          maxStock - 1
        );
      }

      const suppliers: Record<string, string> = {
        Grocery: "FreshMart Suppliers",
        Electronics: "TechWorld Distributors",
        Clothing: "FashionHub Suppliers",
        Stationery: "OfficePlus Suppliers",
      };

      const supplier =
        suppliers[item.category] ||
        "General Business Suppliers";

      await prisma.inventoryItem.create({
        data: {
          name: `${item.category} Stock`,
          sku: `${item.category
            .replace(/\s+/g, "-")
            .toUpperCase()}-${item.outletId}`,

          category: item.category,

          currentStock,
          reorderLevel,
          maxStock,

          unitPrice,

          supplier,

          outletId: item.outletId,
        },
      });

      console.log(
        `${item.category} | Outlet ${item.outletId} | ` +
        `Sold: ${item.totalSold} | ` +
        `Stock: ${currentStock} | ` +
        `Reorder: ${reorderLevel} | ` +
        `Max: ${maxStock}`
      );
    }

    console.log(
      `\nCreated ${inventoryMap.size} inventory records successfully.`
    );
  } catch (error) {
    console.error(
      "Failed to create inventory data:",
      error
    );
  } finally {
    await prisma.$disconnect();
  }
}

createInventoryData();