import dotenv from "dotenv";
dotenv.config();

import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient();

async function seedOutletPerformance() {
  try {
    console.log("Starting OutletPerformance seed...");

    const outlets = await prisma.outlet.findMany({
      include: {
        salesRecords: {
          orderBy: {
            saleDate: "asc",
          },
        },
        staffMembers: true,
        inventoryItems: true,
      },
    });

    console.log(`Found ${outlets.length} outlets`);

    for (const outlet of outlets) {
      // -------------------------
      // 1. Calculate Revenue
      // -------------------------
      const revenue = outlet.salesRecords.reduce(
        (sum, sale) => sum + sale.revenue,
        0
      );

      // -------------------------
      // 2. Calculate Orders
      // -------------------------
      const orders = outlet.salesRecords.reduce(
        (sum, sale) => sum + sale.quantity,
        0
      );

      // -------------------------
      // 3. Calculate Growth
      // Compare first half vs second half
      // -------------------------
      const midpoint = Math.floor(
        outlet.salesRecords.length / 2
      );

      const previousRevenue = outlet.salesRecords
        .slice(0, midpoint)
        .reduce((sum, sale) => sum + sale.revenue, 0);

      const currentRevenue = outlet.salesRecords
        .slice(midpoint)
        .reduce((sum, sale) => sum + sale.revenue, 0);

      let growth = 0;

      if (previousRevenue > 0) {
        growth =
          ((currentRevenue - previousRevenue) /
            previousRevenue) *
          100;
      }

      // -------------------------
      // 4. Staff Performance
      // -------------------------
      const staffPerformance =
        outlet.staffMembers.length > 0
          ? outlet.staffMembers.reduce(
              (sum, staff) => sum + staff.performance,
              0
            ) / outlet.staffMembers.length
          : 0;

      // -------------------------
      // 5. Inventory Score
      // -------------------------
      const inventoryScore =
        outlet.inventoryItems.length > 0
          ? outlet.inventoryItems.reduce(
              (sum, item) => {
                if (item.reorderLevel === 0) {
                  return sum + 100;
                }

                const score =
                  (item.currentStock /
                    item.reorderLevel) *
                  100;

                return sum + Math.min(score, 100);
              },
              0
            ) / outlet.inventoryItems.length
          : 0;

      // -------------------------
      // 6. Insert Performance Data
      // -------------------------
      await prisma.outletPerformance.create({
        data: {
          revenue: Math.round(revenue),
          profit: 0, // No profit data currently
          orders,

          growth: Number(growth.toFixed(2)),

          customerRating: 0, // No rating data currently

          staffPerformance: Math.round(
            staffPerformance
          ),

          inventoryScore: Math.round(
            Math.min(inventoryScore, 100)
          ),

          outletId: outlet.id,
        },
      });

      console.log(
        `Created performance for: ${outlet.name}`
      );
    }

    console.log(
      "OutletPerformance data seeded successfully!"
    );
  } catch (error) {
    console.error(
      "Failed to seed OutletPerformance:",
      error
    );
  } finally {
    await prisma.$disconnect();
  }
}

seedOutletPerformance();