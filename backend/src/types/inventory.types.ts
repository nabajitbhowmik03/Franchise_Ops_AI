export type InventoryStatus =
  | "In Stock"
  | "Low Stock"
  | "Out of Stock"
  | "Overstocked";

export type RiskLevel =
  | "critical"
  | "warning"
  | "info";

export type RecommendationPriority =
  | "high"
  | "medium"
  | "low";

export type ProductMovement =
  | "Fast Moving"
  | "Medium Moving"
  | "Slow Moving"
  | "Non-Moving";

export interface InventoryItem {
  id: number;

  name: string;

  sku: string;

  category: string;

  currentStock: number;

  reorderLevel: number;

  maxStock: number;

  unitPrice: number;

  supplier: string;

  batchNumber?: string;

  expiryDate?: Date;

  status?: InventoryStatus;
}

export interface InventoryAlert {
  type: RiskLevel;

  title: string;

  message: string;

  productId: number;
}

export interface InventoryRecommendation {
  title: string;

  description: string;

  priority: RecommendationPriority;

  productId: number;
}

export interface InventoryAnalysis {
  item: InventoryItem;

  stockStatus: InventoryStatus;

  alerts: InventoryAlert[];

  recommendations: InventoryRecommendation[];
}

export interface InventoryMetrics {
  totalSold: number;

  totalRevenue: number;

  averageDailyConsumption: number;

  daysRemaining: number | null;

  inventoryValue: number;

  movement: ProductMovement;

  riskLevel: RiskLevel;

  recommendedOrderQuantity: number;
}

export interface InventoryForecast {
  productId: number;

  productName: string;

  currentStock: number;

  averageDailyConsumption: number;

  forecastDays: 7 | 30 | 90;

  expectedDemand: number;

  estimatedStockoutDays: number | null;

  recommendedOrderQuantity: number;

  confidence: number;
}

export interface InventoryHealth {
  healthy: number;

  lowStock: number;

  criticalStock: number;

  outOfStock: number;

  overstocked: number;

  healthScore: number;
}

export interface InventoryExecutiveSummary {
  totalItems: number;

  totalStockUnits: number;

  totalInventoryValue: number;

  lowStockItems: number;

  outOfStockItems: number;

  overstockedItems: number;

  inventoryHealthScore: number;
}