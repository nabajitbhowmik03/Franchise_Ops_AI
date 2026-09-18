export type InventoryStatus =
  | "In Stock"
  | "Low Stock"
  | "Out of Stock"
  | "Overstocked";

export type RiskLevel =
  | "critical"
  | "warning"
  | "info";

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
  expiryDate?: string;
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
  priority: "high" | "medium" | "low";
  productId: number;
}

export interface InventoryAnalysis {
  item: InventoryItem;
  stockStatus: InventoryStatus;
  alerts: InventoryAlert[];
  recommendations: InventoryRecommendation[];
}

interface InventoryApiResponse {
  success: boolean;
  message?: string;
  data: InventoryAnalysis[];
}

const API_BASE_URL =
  "http://localhost:5000/api/inventory";

export const getInventoryAnalysis = async (): Promise<
  InventoryAnalysis[]
> => {
  const response = await fetch(
    `${API_BASE_URL}/analyze`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const result: InventoryApiResponse =
    await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message ||
        "Failed to fetch inventory analysis"
    );
  }

  return result.data ?? [];
};