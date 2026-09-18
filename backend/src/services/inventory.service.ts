import { PrismaClient } from "../generated/prisma/client";

import { analyzeInventoryBatch } from "../agents/inventoryAgent";

import {
  InventoryItem,
  InventoryAnalysis,
} from "../types/inventory.types";

const prisma = new PrismaClient();

const CACHE_DURATION = 60 * 60 * 1000;

export const getInventoryAnalysis = async (): Promise<
  InventoryAnalysis[]
> => {
  // =========================================================
  // 1. FETCH INVENTORY WITH OUTLET INFORMATION
  // =========================================================

  const inventoryItems =
    await prisma.inventoryItem.findMany({
      include: {
        outlet: true,
      },
      orderBy: {
        id: "asc",
      },
    });

  if (inventoryItems.length === 0) {
    return [];
  }

  // =========================================================
  // 2. CHECK RECENT CACHED ANALYSIS
  // =========================================================

  const cacheTime = new Date(
    Date.now() - CACHE_DURATION
  );

  const cachedAnalyses =
    await prisma.inventoryAnalysis.findMany({
      where: {
        createdAt: {
          gte: cacheTime,
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

  // Keep only the latest analysis for each item
  const latestCacheMap = new Map<
    number,
    (typeof cachedAnalyses)[number]
  >();

  for (const analysis of cachedAnalyses) {
    if (!latestCacheMap.has(analysis.itemId)) {
      latestCacheMap.set(
        analysis.itemId,
        analysis
      );
    }
  }

  // =========================================================
  // 3. RETURN CACHE ONLY IF ALL ITEMS ARE AVAILABLE
  // =========================================================

  const hasCompleteCache =
    inventoryItems.every((item) =>
      latestCacheMap.has(item.id)
    );

  if (hasCompleteCache) {
    return inventoryItems.map((item) => {
      const cached = latestCacheMap.get(item.id);

      const stockStatus =
        (cached?.stockStatus as
          | "In Stock"
          | "Low Stock"
          | "Out of Stock"
          | "Overstocked") || "In Stock";

      return {
        item: {
          id: item.id,
          name: item.name,
          sku: item.sku ?? "",
          category: item.category,
          currentStock: item.currentStock,
          reorderLevel: item.reorderLevel,
          maxStock: item.maxStock,
          unitPrice: item.unitPrice,
          supplier: item.supplier ?? "",
          status: stockStatus,
        },

        stockStatus,

        alerts: [],

        recommendations: cached?.recommendation
          ? [
              {
                title: "Inventory Recommendation",
                description:
                  cached.recommendation,
                priority:
                  cached.riskLevel === "critical"
                    ? "high"
                    : cached.riskLevel === "warning"
                    ? "medium"
                    : "low",
                productId: item.id,
              },
            ]
          : [],
      };
    });
  }

  // =========================================================
  // 4. PREPARE INVENTORY DATA
  // =========================================================

  const inventoryData: InventoryItem[] =
    inventoryItems.map((item) => ({
      id: item.id,
      name: item.name,
      sku: item.sku ?? "",
      category: item.category,
      currentStock: item.currentStock,
      reorderLevel: item.reorderLevel,
      maxStock: item.maxStock,
      unitPrice: item.unitPrice,
      supplier: item.supplier ?? "",
    }));

  // =========================================================
  // 5. FETCH SALES DATA FOR DEMAND ANALYSIS
  // =========================================================

  const salesRecords =
    await prisma.salesRecord.findMany({
      include: {
        outlet: true,
      },
      orderBy: {
        saleDate: "asc",
      },
    });

  // =========================================================
  // 6. RUN INVENTORY ANALYSIS
  // Deterministic calculations + optimized AI batch analysis
  // =========================================================

  const analyses = await analyzeInventoryBatch(
    inventoryData,
    salesRecords
  );

  // =========================================================
  // 7. SAVE NEW ANALYSIS RESULTS
  // =========================================================

  const existingItemIds = new Set(
    cachedAnalyses.map(
      (analysis) => analysis.itemId
    )
  );

  const newAnalyses = analyses.filter(
    (analysis) =>
      !existingItemIds.has(analysis.item.id)
  );

  if (newAnalyses.length > 0) {
    await prisma.inventoryAnalysis.createMany({
      data: newAnalyses.map((analysis) => ({
        stockStatus: analysis.stockStatus,

        riskLevel:
          analysis.alerts.some(
            (alert) =>
              alert.type === "critical"
          )
            ? "critical"
            : analysis.alerts.some(
                (alert) =>
                  alert.type === "warning"
              )
            ? "warning"
            : "low",

        recommendation:
          analysis.recommendations
            .map(
              (recommendation) =>
                recommendation.description
            )
            .join(" | ") ||
          "No immediate action required.",

        itemId: analysis.item.id,
      })),
    });
  }

  // =========================================================
  // 8. RETURN ANALYSIS
  // =========================================================

  return analyses;
};