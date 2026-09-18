import {
  InventoryItem,
  InventoryAnalysis,
  InventoryStatus,
} from "../types/inventory.types";

import { gemini } from "../config/gemini";
import { InventoryAIResultSchema } from "../schemas/inventoryAI.schema";

type SalesRecordInput = {
  id: number;
  category: string;
  outletId: number;
  createdAt: Date;
  updatedAt: Date;
  product: string;
  quantity: number;
  revenue: number;
  saleDate: Date;
  storeType: string;
};

type InventoryMetrics = {
  status: InventoryStatus;
  totalSold: number;
  totalRevenue: number;
  averageDailyConsumption: number;
  daysRemaining: number | null;
  inventoryValue: number;
  movement: "Fast Moving" | "Medium Moving" | "Slow Moving" | "Non-Moving";
  riskLevel: "critical" | "warning" | "info";
  recommendedOrderQuantity: number;
};

const calculateInventoryMetrics = (
  item: InventoryItem,
  salesRecords: SalesRecordInput[]
): InventoryMetrics => {
  const relevantSales = salesRecords.filter(
    (sale) =>
      sale.category === item.category
  );

  const totalSold = relevantSales.reduce(
    (sum, sale) => sum + sale.quantity,
    0
  );

  const totalRevenue = relevantSales.reduce(
    (sum, sale) => sum + sale.revenue,
    0
  );

  const inventoryValue =
    item.currentStock * item.unitPrice;

  let averageDailyConsumption = 0;

  if (relevantSales.length > 0) {
    const firstDate = relevantSales[0].saleDate;
    const lastDate =
      relevantSales[
        relevantSales.length - 1
      ].saleDate;

    const daysDifference = Math.max(
      1,
      Math.ceil(
        (lastDate.getTime() -
          firstDate.getTime()) /
          (1000 * 60 * 60 * 24)
      ) + 1
    );

    averageDailyConsumption =
      totalSold / daysDifference;
  }

  const daysRemaining =
    averageDailyConsumption > 0
      ? Number(
          (
            item.currentStock /
            averageDailyConsumption
          ).toFixed(1)
        )
      : null;

  let status: InventoryStatus = "In Stock";

  if (item.currentStock <= 0) {
    status = "Out of Stock";
  } else if (
    item.currentStock <= item.reorderLevel
  ) {
    status = "Low Stock";
  } else if (
    item.maxStock > 0 &&
    item.currentStock >= item.maxStock
  ) {
    status = "Overstocked";
  }

  let movement:
    | "Fast Moving"
    | "Medium Moving"
    | "Slow Moving"
    | "Non-Moving" = "Non-Moving";

  if (totalSold === 0) {
    movement = "Non-Moving";
  } else if (
    averageDailyConsumption >=
    Math.max(item.reorderLevel / 7, 1)
  ) {
    movement = "Fast Moving";
  } else if (
    averageDailyConsumption >=
    Math.max(item.reorderLevel / 30, 0.5)
  ) {
    movement = "Medium Moving";
  } else {
    movement = "Slow Moving";
  }

  let riskLevel:
    | "critical"
    | "warning"
    | "info" = "info";

  if (status === "Out of Stock") {
    riskLevel = "critical";
  } else if (
    status === "Low Stock" &&
    daysRemaining !== null &&
    daysRemaining <= 3
  ) {
    riskLevel = "critical";
  } else if (status === "Low Stock") {
    riskLevel = "warning";
  } else if (status === "Overstocked") {
    riskLevel = "warning";
  }

  const targetStock =
    item.maxStock > 0
      ? item.maxStock
      : Math.max(
          item.reorderLevel * 2,
          item.currentStock
        );

  const recommendedOrderQuantity =
    status === "Out of Stock" ||
    status === "Low Stock"
      ? Math.max(
          0,
          Math.ceil(targetStock - item.currentStock)
        )
      : 0;

  return {
    status,
    totalSold,
    totalRevenue,
    averageDailyConsumption: Number(
      averageDailyConsumption.toFixed(2)
    ),
    daysRemaining,
    inventoryValue,
    movement,
    riskLevel,
    recommendedOrderQuantity,
  };
};

export const analyzeInventoryBatch = async (
  items: InventoryItem[],
  salesRecords: SalesRecordInput[]
): Promise<InventoryAnalysis[]> => {
  if (items.length === 0) {
    return [];
  }

  // =========================================================
  // 1. DETERMINISTIC BACKEND ANALYSIS
  // No Gemini needed for stock calculations.
  // =========================================================

  const calculatedData = items.map((item) => ({
    item,
    metrics: calculateInventoryMetrics(
      item,
      salesRecords
    ),
  }));

  // =========================================================
  // 2. SEND ONLY IMPORTANT SUMMARY TO GEMINI
  // =========================================================

  const aiInput = calculatedData
    .filter(
      ({ metrics }) =>
        metrics.status !== "In Stock" ||
        metrics.movement === "Slow Moving" ||
        metrics.movement === "Non-Moving"
    )
    .map(({ item, metrics }) => ({
      id: item.id,
      name: item.name,
      category: item.category,
      stockStatus: metrics.status,
      currentStock: item.currentStock,
      reorderLevel: item.reorderLevel,
      maxStock: item.maxStock,
      averageDailyConsumption:
        metrics.averageDailyConsumption,
      daysRemaining: metrics.daysRemaining,
      movement: metrics.movement,
      inventoryValue: metrics.inventoryValue,
      riskLevel: metrics.riskLevel,
      recommendedOrderQuantity:
        metrics.recommendedOrderQuantity,
    }));

  let aiResults: Array<{
    id: number;
    status: InventoryStatus;
    alertType?: "critical" | "warning" | "info";
    recommendationPriority?: "high" | "medium" | "low";
  }> = [];

  // =========================================================
  // 3. GEMINI IS USED ONLY FOR BUSINESS PRIORITIZATION
  // =========================================================

  if (aiInput.length > 0) {
    const prompt = `
You are an enterprise Inventory Intelligence AI.

The backend has already calculated all inventory data.
Do not recalculate stock values and do not invent information.

Your task is only to determine business priority.

Analyze the following inventory risks and return:
- id
- status
- alertType
- recommendationPriority

Priority rules:

critical:
Immediate stockout or severe business risk.

warning:
Requires management attention soon.

info:
No immediate risk.

Use:
- stock status
- days remaining
- consumption rate
- movement
- inventory value
- recommended order quantity

Return one result for every inventory ID.

Data:
${JSON.stringify(aiInput)}
`;

    try {
      const response =
        await gemini.models.generateContent({
          model: "gemini-3.5-flash-lite",

          contents: prompt,

          config: {
            responseMimeType:
              "application/json",

            responseSchema: {
              type: "array",

              items: {
                type: "object",

                properties: {
                  id: {
                    type: "integer",
                  },

                  status: {
                    type: "string",
                    enum: [
                      "In Stock",
                      "Low Stock",
                      "Out of Stock",
                      "Overstocked",
                    ],
                  },

                  alertType: {
                    type: "string",
                    enum: [
                      "critical",
                      "warning",
                      "info",
                    ],
                  },

                  recommendationPriority: {
                    type: "string",
                    enum: [
                      "high",
                      "medium",
                      "low",
                    ],
                  },
                },

                required: [
                  "id",
                  "status",
                  "alertType",
                  "recommendationPriority",
                ],
              },
            },

            temperature: 0.1,

            maxOutputTokens: 1500,
          },
        });

      const text = response.text;

      if (text) {
        const parsedResponse =
          JSON.parse(text);

        aiResults =
          InventoryAIResultSchema.parse(
            parsedResponse
          );
      }
    } catch (error) {
      console.error(
        "Inventory AI analysis failed. Using backend analysis:",
        error
      );
    }
  }

  // =========================================================
  // 4. BUILD FINAL RESPONSE
  // =========================================================

  return calculatedData.map(
    ({ item, metrics }) => {
      const aiResult = aiResults.find(
        (result) => result.id === item.id
      );

      const alertType =
        aiResult?.alertType ??
        metrics.riskLevel;

      const recommendationPriority =
        aiResult?.recommendationPriority ??
        (metrics.riskLevel === "critical"
          ? "high"
          : metrics.riskLevel === "warning"
          ? "medium"
          : "low");

      const alerts = [];

      if (
        metrics.status === "Out of Stock"
      ) {
        alerts.push({
          type: "critical" as const,
          title: "Out of Stock",
          message: `${item.name} is currently out of stock and may affect sales.`,
          productId: item.id,
        });
      } else if (
        metrics.status === "Low Stock"
      ) {
        alerts.push({
          type: alertType,
          title:
            metrics.daysRemaining !== null &&
            metrics.daysRemaining <= 3
              ? "Critical Stock Risk"
              : "Low Stock",
          message:
            metrics.daysRemaining !== null
              ? `${item.name} has approximately ${metrics.daysRemaining} days of inventory remaining.`
              : `${item.name} is below its reorder level.`,
          productId: item.id,
        });
      } else if (
        metrics.status === "Overstocked"
      ) {
        alerts.push({
          type: "warning" as const,
          title: "Overstock Detected",
          message: `${item.name} has reached or exceeded its maximum stock level.`,
          productId: item.id,
        });
      } else if (
        metrics.movement === "Non-Moving"
      ) {
        alerts.push({
          type: "warning" as const,
          title: "Non-Moving Inventory",
          message: `${item.name} has no recorded sales movement in the available period.`,
          productId: item.id,
        });
      }

      const recommendations = [];

      if (
        metrics.status === "Out of Stock"
      ) {
        recommendations.push({
          title: "Urgent Reorder",
          description: `Immediately reorder approximately ${metrics.recommendedOrderQuantity} units of ${item.name} to prevent further sales disruption.`,
          priority: "high" as const,
          productId: item.id,
        });
      } else if (
        metrics.status === "Low Stock"
      ) {
        recommendations.push({
          title: "Reorder Inventory",
          description: `Plan a reorder of approximately ${metrics.recommendedOrderQuantity} units. Current demand indicates a possible stockout risk.`,
          priority:
            recommendationPriority,
          productId: item.id,
        });
      } else if (
        metrics.status === "Overstocked"
      ) {
        recommendations.push({
          title: "Reduce Excess Inventory",
          description: `Review future procurement for ${item.name}. Consider stock transfer, promotion, or reduced purchase quantity.`,
          priority:
            recommendationPriority,
          productId: item.id,
        });
      } else if (
        metrics.movement === "Non-Moving"
      ) {
        recommendations.push({
          title: "Review Dead Stock Risk",
          description: `${item.name} shows no sales movement. Review demand, promotion opportunities, or inventory redistribution.`,
          priority: "medium" as const,
          productId: item.id,
        });
      } else if (
        metrics.movement === "Slow Moving"
      ) {
        recommendations.push({
          title: "Monitor Slow Movement",
          description: `${item.name} is moving slowly compared with its inventory level. Consider reducing future purchase quantity.`,
          priority: "low" as const,
          productId: item.id,
        });
      }

      return {
        item: {
          ...item,
          status: metrics.status,
        },

        stockStatus: metrics.status,

        alerts,

        recommendations,
      };
    }
  );
};