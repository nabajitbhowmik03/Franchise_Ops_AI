import { PrismaClient } from "../generated/prisma/client";
import { analyzeSales } from "../agents/salesAgent";
import {
  SalesInput,
  SalesAnalysis,
  OutletSales,
} from "../types/sales.types";

const prisma = new PrismaClient();

export type SalesPeriod =
  | "All Data"
  | "This Month"
  | "Last Month"
  | "This Year";

export const getSalesAnalysis = async (
  period: SalesPeriod = "All Data"
): Promise<SalesAnalysis> => {

  // ==========================================
  // 1. GET ALL REAL SALES DATA
  // ==========================================

  const allSalesRecords =
    await prisma.salesRecord.findMany({
      include: {
        outlet: true,
      },
      orderBy: {
        saleDate: "asc",
      },
    });

  if (allSalesRecords.length === 0) {
    throw new Error("No sales records found");
  }


  // ==========================================
  // 2. FIND LATEST DATE IN DATABASE
  // ==========================================

  const latestDate = new Date(
    Math.max(
      ...allSalesRecords.map(
        (record) => record.saleDate.getTime()
      )
    )
  );


  // ==========================================
  // 3. PERIOD FILTERING
  // Uses database latest date instead of
  // current system date
  // ==========================================

  let salesRecords = [...allSalesRecords];

  if (period === "This Month") {
    salesRecords = allSalesRecords.filter(
      (record) =>
        record.saleDate.getMonth() ===
          latestDate.getMonth() &&
        record.saleDate.getFullYear() ===
          latestDate.getFullYear()
    );
  }

  if (period === "Last Month") {
    const lastMonthDate = new Date(
      latestDate.getFullYear(),
      latestDate.getMonth() - 1,
      1
    );

    salesRecords = allSalesRecords.filter(
      (record) =>
        record.saleDate.getMonth() ===
          lastMonthDate.getMonth() &&
        record.saleDate.getFullYear() ===
          lastMonthDate.getFullYear()
    );
  }

  if (period === "This Year") {
    salesRecords = allSalesRecords.filter(
      (record) =>
        record.saleDate.getFullYear() ===
        latestDate.getFullYear()
    );
  }


  // ==========================================
  // 4. HANDLE EMPTY PERIOD DATA
  // ==========================================

  if (salesRecords.length === 0) {
    throw new Error(
      `No sales data available for ${period}`
    );
  }


  // ==========================================
  // 5. GROUP SALES TREND BY MONTH
  // ==========================================

  const monthlyMap = new Map<
    string,
    {
      sales: number;
      orders: number;
      dateOrder: number;
    }
  >();

  for (const record of salesRecords) {

    const month = record.saleDate.toLocaleString(
      "en-IN",
      {
        month: "short",
        year: "numeric",
      }
    );

    const dateOrder = new Date(
      record.saleDate.getFullYear(),
      record.saleDate.getMonth(),
      1
    ).getTime();

    const existing = monthlyMap.get(month) || {
      sales: 0,
      orders: 0,
      dateOrder,
    };

    monthlyMap.set(month, {
      sales:
        existing.sales + record.revenue,

      orders:
        existing.orders + 1,

      dateOrder,
    });
  }

  const salesData = Array.from(
    monthlyMap.entries()
  )
    .sort(
      (a, b) =>
        a[1].dateOrder - b[1].dateOrder
    )
    .map(([month, value]) => ({
      month,
      sales: Math.round(value.sales),
      orders: value.orders,
    }));


  // ==========================================
  // 6. CITY / OUTLET PERFORMANCE
  // ==========================================

  const outletMap = new Map<
    number,
    OutletSales
  >();

  for (const record of salesRecords) {

    const outletId = record.outlet.id;

    const existing = outletMap.get(outletId);

    if (existing) {

      existing.sales += record.revenue;

      existing.orders += 1;

    } else {

      outletMap.set(outletId, {
        name: record.outlet.name,

        // SalesRecord city first,
        // fallback to Outlet location
        city:
          record.city ||
          record.outlet.location ||
          "Unknown",

        region:
          record.outlet.region ||
          "Unknown",

        sales: record.revenue,

        orders: 1,
      });
    }
  }


  // ==========================================
  // 7. CALCULATE OUTLET PERFORMANCE
  // ==========================================

  const outletSales = Array.from(
    outletMap.values()
  ).map((outlet) => {

    const averageOrderValue =
      outlet.orders > 0
        ? Math.round(
            outlet.sales / outlet.orders
          )
        : 0;

    return {
      ...outlet,

      sales: Math.round(outlet.sales),

      averageOrderValue,
    };
  });


  // ==========================================
  // 8. ASSIGN PERFORMANCE LEVEL
  // ==========================================

  const averageOutletRevenue =
    outletSales.length > 0
      ? outletSales.reduce(
          (sum, outlet) =>
            sum + outlet.sales,
          0
        ) / outletSales.length
      : 0;

  const outletSalesWithPerformance =
    outletSales.map((outlet) => {

      let performance:
        | "high"
        | "medium"
        | "low" = "medium";

      if (
        outlet.sales >=
        averageOutletRevenue * 1.2
      ) {
        performance = "high";
      }

      if (
        outlet.sales <
        averageOutletRevenue * 0.7
      ) {
        performance = "low";
      }

      return {
        ...outlet,
        performance,
      };
    });


  // ==========================================
  // 9. STORE TYPE DISTRIBUTION
  // ==========================================

  const channelMap =
    new Map<string, number>();

  for (const record of salesRecords) {

    const channel =
      record.storeType || "Unknown";

    const existingRevenue =
      channelMap.get(channel) || 0;

    channelMap.set(
      channel,
      existingRevenue + record.revenue
    );
  }

  const totalChannelRevenue =
    Array.from(channelMap.values()).reduce(
      (sum, value) => sum + value,
      0
    );

  const channelData = Array.from(
    channelMap.entries()
  ).map(([name, revenue]) => ({
    name,

    value:
      totalChannelRevenue > 0
        ? Math.round(
            (revenue /
              totalChannelRevenue) *
              100
          )
        : 0,
  }));


  // ==========================================
  // 10. CALCULATE DYNAMIC TARGET
  // ==========================================

  const totalRevenue =
    salesRecords.reduce(
      (sum, record) =>
        sum + record.revenue,
      0
    );

  /*
    Demo project target strategy:

    Current revenue + 10% growth target.

    In production this would normally come
    from a sales target table.
  */

  const target =
    Math.round(totalRevenue * 1.1);


  // ==========================================
  // 11. PREPARE SALES AGENT INPUT
  // ==========================================

  const data: SalesInput = {

    salesData,

    outletSales:
      outletSalesWithPerformance,

    channelData,

    target,
  };


  // ==========================================
  // 12. RUN SALES AI AGENT
  // ==========================================

  return await analyzeSales(
    data,
    period
  );
};