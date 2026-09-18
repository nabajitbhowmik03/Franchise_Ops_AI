import { PrismaClient } from "../generated/prisma/client";
import { analyzeOutlet } from "../agents/outletAgent";
import { OutletData, OutletAnalysis } from "../types/outlet.types";

const prisma = new PrismaClient();

export const getOutletAnalysis = async (): Promise<OutletAnalysis[]> => {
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

  const analyses: OutletAnalysis[] = [];

  for (const outlet of outlets) {
    // 1. Total Revenue
    const totalRevenue = outlet.salesRecords.reduce(
      (sum, record) => sum + record.revenue,
      0
    );

    // 2. Total Orders
    const totalOrders = outlet.salesRecords.reduce(
      (sum, record) => sum + record.quantity,
      0
    );

    // 3. Calculate Growth from sales history
    const salesRecords = outlet.salesRecords;

    const midpoint = Math.floor(salesRecords.length / 2);

    const previousRevenue = salesRecords
      .slice(0, midpoint)
      .reduce((sum, record) => sum + record.revenue, 0);

    const currentRevenue = salesRecords
      .slice(midpoint)
      .reduce((sum, record) => sum + record.revenue, 0);

    let growth = 0;

    if (previousRevenue > 0) {
      growth =
        ((currentRevenue - previousRevenue) / previousRevenue) * 100;
    }

    // 4. OutletPerformance table currently has no data
    const profit = 0;
    const customerRating = 0;

    // 5. Average Staff Performance
    const staffPerformance =
      outlet.staffMembers.length > 0
        ? outlet.staffMembers.reduce(
            (sum, staff) => sum + staff.performance,
            0
          ) / outlet.staffMembers.length
        : 0;

    // 6. Calculate Inventory Score
    const inventoryScore =
      outlet.inventoryItems.length > 0
        ? outlet.inventoryItems.reduce((sum, item) => {
            if (item.reorderLevel === 0) {
              return sum + 100;
            }

            if (item.currentStock >= item.reorderLevel) {
              return sum + 100;
            }

            return (
              sum +
              Math.min(
                (item.currentStock / item.reorderLevel) * 100,
                100
              )
            );
          }, 0) / outlet.inventoryItems.length
        : 0;

    // 7. Prepare data for Outlet Agent
    const outletData: OutletData = {
      id: outlet.id,
      name: outlet.name,
      location: outlet.location,
      region: outlet.region,

      revenue: totalRevenue,
      profit: profit,
      orders: totalOrders,

      growth: Math.round(growth * 100) / 100,

      customerRating: customerRating,

      staffPerformance: Math.round(staffPerformance),

      inventoryScore: Math.round(inventoryScore),

      healthScore: 0,
    };

    // 8. Send data to Outlet Performance Agent
    const analysis = analyzeOutlet(outletData);

    analyses.push(analysis);
  }

  return analyses;
};