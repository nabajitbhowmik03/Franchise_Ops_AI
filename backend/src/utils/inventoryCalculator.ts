import {
  InventoryItem,
  InventoryAlert,
  InventoryRecommendation,
  InventoryStatus,
  RiskLevel,
  ProductMovement,
} from "../types/inventory.types";

export const getStockStatus = (
  item: InventoryItem
): InventoryStatus => {
  if (item.currentStock <= 0) {
    return "Out of Stock";
  }

  if (
    item.maxStock > 0 &&
    item.currentStock >= item.maxStock
  ) {
    return "Overstocked";
  }

  if (
    item.currentStock <= item.reorderLevel
  ) {
    return "Low Stock";
  }

  return "In Stock";
};

export const getDaysUntilExpiry = (
  expiryDate?: Date
): number | null => {
  if (!expiryDate) {
    return null;
  }

  const today = new Date();

  const expiry = new Date(expiryDate);

  const difference =
    expiry.getTime() - today.getTime();

  return Math.ceil(
    difference / (1000 * 60 * 60 * 24)
  );
};

export const getInventoryRiskLevel = (
  item: InventoryItem,
  daysRemaining?: number | null
): RiskLevel => {
  const status = getStockStatus(item);

  if (status === "Out of Stock") {
    return "critical";
  }

  if (
    status === "Low Stock" &&
    daysRemaining !== null &&
    daysRemaining !== undefined &&
    daysRemaining <= 3
  ) {
    return "critical";
  }

  if (
    status === "Low Stock" ||
    status === "Overstocked"
  ) {
    return "warning";
  }

  const daysUntilExpiry =
    getDaysUntilExpiry(item.expiryDate);

  if (
    daysUntilExpiry !== null &&
    daysUntilExpiry <= 7
  ) {
    return "warning";
  }

  return "info";
};

export const getProductMovement = (
  totalSold: number,
  averageDailyConsumption: number
): ProductMovement => {
  if (totalSold <= 0) {
    return "Non-Moving";
  }

  if (averageDailyConsumption >= 10) {
    return "Fast Moving";
  }

  if (averageDailyConsumption >= 3) {
    return "Medium Moving";
  }

  return "Slow Moving";
};

export const calculateDaysRemaining = (
  currentStock: number,
  averageDailyConsumption: number
): number | null => {
  if (averageDailyConsumption <= 0) {
    return null;
  }

  return Number(
    (
      currentStock /
      averageDailyConsumption
    ).toFixed(1)
  );
};

export const calculateRecommendedOrderQuantity = (
  item: InventoryItem
): number => {
  if (item.currentStock > item.reorderLevel) {
    return 0;
  }

  const targetStock =
    item.maxStock > 0
      ? item.maxStock
      : item.reorderLevel * 2;

  return Math.max(
    0,
    Math.ceil(
      targetStock - item.currentStock
    )
  );
};

export const generateInventoryAlerts = (
  item: InventoryItem,
  daysRemaining?: number | null
): InventoryAlert[] => {
  const alerts: InventoryAlert[] = [];

  const stockStatus =
    getStockStatus(item);

  const riskLevel =
    getInventoryRiskLevel(
      item,
      daysRemaining
    );

  if (stockStatus === "Out of Stock") {
    alerts.push({
      type: "critical",
      title: "Out of Stock",
      message: `${item.name} is currently out of stock and may impact sales.`,
      productId: item.id,
    });
  }

  if (stockStatus === "Low Stock") {
    alerts.push({
      type: riskLevel === "critical"
        ? "critical"
        : "warning",
      title:
        daysRemaining !== null &&
        daysRemaining !== undefined &&
        daysRemaining <= 3
          ? "Critical Stock Risk"
          : "Low Stock",
      message:
        daysRemaining !== null &&
        daysRemaining !== undefined
          ? `${item.name} has approximately ${daysRemaining} days of inventory remaining.`
          : `${item.name} is below its reorder level.`,
      productId: item.id,
    });
  }

  if (stockStatus === "Overstocked") {
    alerts.push({
      type: "warning",
      title: "Overstock Detected",
      message: `${item.name} has reached or exceeded its maximum stock level.`,
      productId: item.id,
    });
  }

  const daysUntilExpiry =
    getDaysUntilExpiry(item.expiryDate);

  if (
    daysUntilExpiry !== null &&
    daysUntilExpiry < 0
  ) {
    alerts.push({
      type: "critical",
      title: "Expired Inventory",
      message: `${item.name} has already expired and requires immediate review.`,
      productId: item.id,
    });
  } else if (
    daysUntilExpiry !== null &&
    daysUntilExpiry <= 7
  ) {
    alerts.push({
      type: "warning",
      title: "Product Expiring Soon",
      message: `${item.name} will expire within ${daysUntilExpiry} day(s).`,
      productId: item.id,
    });
  }

  return alerts;
};

export const generateInventoryRecommendations = (
  item: InventoryItem,
  daysRemaining?: number | null
): InventoryRecommendation[] => {
  const recommendations: InventoryRecommendation[] =
    [];

  const stockStatus =
    getStockStatus(item);

  const orderQuantity =
    calculateRecommendedOrderQuantity(item);

  if (stockStatus === "Out of Stock") {
    recommendations.push({
      title: "Urgent Reorder",
      description: `Immediately order approximately ${orderQuantity} units of ${item.name} to restore stock availability.`,
      priority: "high",
      productId: item.id,
    });
  }

  if (stockStatus === "Low Stock") {
    recommendations.push({
      title: "Reorder Product",
      description:
        daysRemaining !== null &&
        daysRemaining !== undefined
          ? `Restock ${item.name} soon. Estimated inventory remaining is ${daysRemaining} days. Recommended order quantity is ${orderQuantity} units.`
          : `Restock ${item.name} soon to avoid a potential stockout.`,
      priority:
        daysRemaining !== null &&
        daysRemaining !== undefined &&
        daysRemaining <= 3
          ? "high"
          : "medium",
      productId: item.id,
    });
  }

  if (stockStatus === "Overstocked") {
    recommendations.push({
      title: "Reduce Excess Inventory",
      description: `Review future procurement for ${item.name}. Consider promotions, stock transfers, or reducing future purchase orders.`,
      priority: "medium",
      productId: item.id,
    });
  }

  const daysUntilExpiry =
    getDaysUntilExpiry(item.expiryDate);

  if (
    daysUntilExpiry !== null &&
    daysUntilExpiry >= 0 &&
    daysUntilExpiry <= 7
  ) {
    recommendations.push({
      title: "Prioritize Expiring Stock",
      description: `Prioritize selling or transferring ${item.name} before expiry to reduce wastage risk.`,
      priority: "high",
      productId: item.id,
    });
  }

  return recommendations;
};