import { PrismaClient } from "../generated/prisma/client";
import {
  DashboardData,
  DashboardAlert,
  DashboardRecommendation,
} from "../types/dashboard.types";

const prisma = new PrismaClient();

export const getDashboardData = async (): Promise<DashboardData> => {
  // =========================================================
  // 1. FETCH ALL EXISTING DATA
  // =========================================================

  const [
    outlets,
    salesRecords,
    performances,
    inventoryItems,
    staffMembers,
    auditRecords,
    marketingCampaigns,
  ] = await Promise.all([
    prisma.outlet.findMany(),

    prisma.salesRecord.findMany({
      include: {
        outlet: true,
      },
      orderBy: {
        saleDate: "asc",
      },
    }),

    prisma.outletPerformance.findMany({
      orderBy: {
        createdAt: "desc",
      },
    }),

    prisma.inventoryItem.findMany(),

    prisma.staff.findMany(),

    prisma.auditRecord.findMany(),

    prisma.marketingCampaign.findMany(),
  ]);

  // =========================================================
  // 2. TOTAL SALES
  // =========================================================

  const totalNetworkSales = salesRecords.reduce(
    (sum, item) => sum + item.revenue,
    0
  );

  // =========================================================
  // 3. SALES TREND
  // =========================================================

  const monthMap = new Map<
    string,
    {
      revenue: number;
      orders: number;
      sortDate: Date;
    }
  >();

  salesRecords.forEach((record) => {
    const month = record.saleDate.toLocaleString("default", {
      month: "short",
      year: "numeric",
    });

    const existing = monthMap.get(month);

    if (existing) {
      existing.revenue += record.revenue;
      existing.orders += record.quantity;
    } else {
      monthMap.set(month, {
        revenue: record.revenue,
        orders: record.quantity,
        sortDate: record.saleDate,
      });
    }
  });

  const salesTrend = Array.from(monthMap.entries())
    .sort(
      (a, b) =>
        a[1].sortDate.getTime() -
        b[1].sortDate.getTime()
    )
    .map(([month, data]) => ({
      month,
      revenue: data.revenue,
      orders: data.orders,
    }));

  // =========================================================
  // 4. GROWTH CALCULATION
  // =========================================================

  let growthPercentage = 0;

  if (salesTrend.length >= 2) {
    const current =
      salesTrend[salesTrend.length - 1].revenue;

    const previous =
      salesTrend[salesTrend.length - 2].revenue;

    if (previous > 0) {
      growthPercentage =
        ((current - previous) / previous) * 100;
    }
  }

  // =========================================================
  // 5. REGION PERFORMANCE
  // =========================================================

  const regionMap = new Map<
    string,
    {
      revenue: number;
      outletIds: Set<number>;
    }
  >();

  salesRecords.forEach((record) => {
    const region = record.outlet.region;

    const existing = regionMap.get(region) || {
      revenue: 0,
      outletIds: new Set<number>(),
    };

    existing.revenue += record.revenue;
    existing.outletIds.add(record.outletId);

    regionMap.set(region, existing);
  });

  const regionPerformance = Array.from(
    regionMap.entries()
  )
    .map(([region, data]) => ({
      region,
      revenue: data.revenue,
      outlets: data.outletIds.size,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // =========================================================
  // 6. GET LATEST PERFORMANCE FOR EACH OUTLET
  // =========================================================

  const latestPerformanceMap = new Map<
    number,
    (typeof performances)[number]
  >();

  performances.forEach((performance) => {
    if (!latestPerformanceMap.has(performance.outletId)) {
      latestPerformanceMap.set(
        performance.outletId,
        performance
      );
    }
  });

  const outletRevenueMap = new Map<number, number>();

  salesRecords.forEach((record) => {
    outletRevenueMap.set(
      record.outletId,
      (outletRevenueMap.get(record.outletId) || 0) +
        record.revenue
    );
  });

  const outletPerformance = outlets
    .map((outlet) => {
      const performance =
        latestPerformanceMap.get(outlet.id);

      const healthScore = performance
        ? Math.round(
            25 +
              Math.min(
                Math.max(performance.growth, 0),
                20
              ) +
              (performance.customerRating / 5) * 20 +
              (performance.staffPerformance / 100) *
                20 +
              (performance.inventoryScore / 100) *
                15
          )
        : 0;

      let status = "Poor";

      if (healthScore >= 85) {
        status = "Excellent";
      } else if (healthScore >= 70) {
        status = "Good";
      } else if (healthScore >= 50) {
        status = "Average";
      }

      return {
        id: outlet.id,
        name: outlet.name,
        location: outlet.location,
        region: outlet.region,
        revenue: outletRevenueMap.get(outlet.id) || 0,
        healthScore,
        status,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);

  // =========================================================
  // 7. INVENTORY
  // =========================================================

  const totalItems = inventoryItems.length;

  const totalUnits = inventoryItems.reduce(
    (sum, item) => sum + item.currentStock,
    0
  );

  const lowStockItems = inventoryItems.filter(
    (item) =>
      item.currentStock <= item.reorderLevel
  ).length;

  const healthyItems =
    totalItems - lowStockItems;

  // =========================================================
  // 8. STAFF
  // =========================================================

  const totalStaff = staffMembers.length;

  const averagePerformance =
    totalStaff > 0
      ? staffMembers.reduce(
          (sum, staff) => sum + staff.performance,
          0
        ) / totalStaff
      : 0;

  const averageAttendance =
    totalStaff > 0
      ? staffMembers.reduce(
          (sum, staff) => sum + staff.attendance,
          0
        ) / totalStaff
      : 0;

  const totalOvertimeHours =
    staffMembers.reduce(
      (sum, staff) =>
        sum + staff.overtimeHours,
      0
    );

  // =========================================================
  // 9. AUDIT
  // =========================================================

  const complianceScore =
    auditRecords.length > 0
      ? auditRecords.reduce(
          (sum, audit) => sum + audit.score,
          0
        ) / auditRecords.length
      : 0;

  const openIssues = auditRecords.filter(
    (audit) =>
      audit.status.toLowerCase() !== "closed" &&
      audit.status.toLowerCase() !== "resolved"
  ).length;

  const criticalIssues = auditRecords.filter(
    (audit) =>
      audit.severity.toLowerCase() === "critical"
  ).length;

  // =========================================================
  // 10. MARKETING
  // =========================================================

  const totalMarketingRevenue =
    marketingCampaigns.reduce(
      (sum, campaign) =>
        sum + campaign.revenue,
      0
    );

  const totalMarketingCost =
    marketingCampaigns.reduce(
      (sum, campaign) =>
        sum + campaign.cost,
      0
    );

  const roi =
    totalMarketingCost > 0
      ? ((totalMarketingRevenue -
          totalMarketingCost) /
          totalMarketingCost) *
        100
      : 0;

  const averageConversion =
    marketingCampaigns.length > 0
      ? marketingCampaigns.reduce(
          (sum, campaign) =>
            sum + campaign.conversion,
          0
        ) / marketingCampaigns.length
      : 0;

  // =========================================================
  // 11. OVERALL HEALTH SCORE
  // =========================================================

  const healthScores =
    outletPerformance
      .filter((outlet) => outlet.healthScore > 0)
      .map((outlet) => outlet.healthScore);

  const overallHealthScore =
    healthScores.length > 0
      ? healthScores.reduce(
          (sum, score) => sum + score,
          0
        ) / healthScores.length
      : 0;

  // =========================================================
  // 12. AT RISK OUTLETS
  // =========================================================

  const lowStockOutletIds = new Set(
    inventoryItems
      .filter(
        (item) =>
          item.currentStock <= item.reorderLevel
      )
      .map((item) => item.outletId)
  );

  const criticalAuditOutletIds = new Set(
    auditRecords
      .filter(
        (audit) =>
          audit.severity.toLowerCase() ===
          "critical"
      )
      .map((audit) => audit.outletId)
  );

  const atRiskOutletIds = new Set<number>();

  outletPerformance.forEach((outlet) => {
    if (
      outlet.healthScore > 0 &&
      outlet.healthScore < 50
    ) {
      atRiskOutletIds.add(outlet.id);
    }
  });

  lowStockOutletIds.forEach((id) =>
    atRiskOutletIds.add(id)
  );

  criticalAuditOutletIds.forEach((id) =>
    atRiskOutletIds.add(id)
  );

  const atRiskOutlets =
    atRiskOutletIds.size;

  // =========================================================
  // 13. TARGET ACHIEVEMENT
  // Temporary calculated target
  // =========================================================

  const estimatedTarget =
    totalNetworkSales > 0
      ? totalNetworkSales * 1.1
      : 0;

  const targetAchievement =
    estimatedTarget > 0
      ? (totalNetworkSales /
          estimatedTarget) *
        100
      : 0;

  // =========================================================
  // 14. ALERTS
  // =========================================================

  const alerts: DashboardAlert[] = [];

  if (atRiskOutlets > 0) {
    alerts.push({
      type: "critical",
      title: "At-Risk Outlets Detected",
      message: `${atRiskOutlets} outlet(s) require immediate attention.`,
    });
  }

  if (lowStockItems > 0) {
    alerts.push({
      type: "warning",
      title: "Low Inventory",
      message: `${lowStockItems} inventory item(s) are at or below reorder level.`,
    });
  }

  if (criticalIssues > 0) {
    alerts.push({
      type: "critical",
      title: "Critical Audit Issues",
      message: `${criticalIssues} critical compliance issue(s) detected.`,
    });
  }

  if (averageAttendance < 75 && totalStaff > 0) {
    alerts.push({
      type: "warning",
      title: "Low Staff Attendance",
      message: `Average attendance is ${averageAttendance.toFixed(
        1
      )}%.`,
    });
  }

  if (growthPercentage < 0) {
    alerts.push({
      type: "critical",
      title: "Negative Sales Growth",
      message: `Sales declined by ${Math.abs(
        growthPercentage
      ).toFixed(1)}%.`,
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      type: "info",
      title: "Network Stable",
      message:
        "No major operational risk was detected.",
    });
  }

  // =========================================================
  // 15. RECOMMENDATIONS
  // =========================================================

  const recommendations: DashboardRecommendation[] =
    [];

  if (lowStockItems > 0) {
    recommendations.push({
      priority: "high",
      title: "Review Low Stock Items",
      description:
        "Reorder or transfer inventory for items below the reorder level.",
    });
  }

  if (atRiskOutlets > 0) {
    recommendations.push({
      priority: "high",
      title: "Investigate At-Risk Outlets",
      description:
        "Review outlet health, revenue, inventory and audit performance.",
    });
  }

  if (criticalIssues > 0) {
    recommendations.push({
      priority: "high",
      title: "Resolve Critical Audit Issues",
      description:
        "Assign corrective actions and track resolution immediately.",
    });
  }

  if (
    averagePerformance < 60 &&
    totalStaff > 0
  ) {
    recommendations.push({
      priority: "medium",
      title: "Improve Staff Performance",
      description:
        "Review training and performance improvement plans.",
    });
  }

  if (
    recommendations.length === 0
  ) {
    recommendations.push({
      priority: "low",
      title: "Maintain Current Performance",
      description:
        "Continue monitoring KPIs and identify optimization opportunities.",
    });
  }

  // =========================================================
  // FINAL RESPONSE
  // =========================================================

  return {
    kpis: {
      totalNetworkSales,
      growthPercentage,
      targetAchievement,
      totalOutlets: outlets.length,
      atRiskOutlets,
      overallHealthScore,
    },

    salesTrend,

    regionPerformance,

    outletPerformance,

    inventory: {
      totalItems,
      totalUnits,
      lowStockItems,
      healthyItems,
    },

    staff: {
      totalStaff,
      averagePerformance,
      averageAttendance,
      totalOvertimeHours,
    },

    audit: {
      complianceScore,
      openIssues,
      criticalIssues,
    },

    marketing: {
      totalRevenue: totalMarketingRevenue,
      totalCost: totalMarketingCost,
      roi,
      averageConversion,
    },

    alerts,

    recommendations,
  };
};