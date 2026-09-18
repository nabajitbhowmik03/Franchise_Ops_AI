export interface OutletData {
  id: number;
  name: string;
  location: string;
  region: string;
  revenue: number;
  profit: number;
  orders: number;
  growth: number;
  customerRating: number;
  staffPerformance: number;
  inventoryScore: number;
  healthScore: number;
}

export interface OutletAlert {
  type: "critical" | "warning" | "info";
  title: string;
  message: string;
}

export interface Recommendation {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
}

export interface OutletAnalysis {
  outlet: OutletData;
  alerts: OutletAlert[];
  recommendations: Recommendation[];
  forecastRevenue: number;
  performanceStatus: "Excellent" | "Good" | "Average" | "Poor";
}

export const getOutletAnalysis = async (): Promise<OutletAnalysis[]> => {
  const response = await fetch(
    "http://localhost:5000/api/outlet/analyze",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Failed to fetch outlet analysis");
  }

  return result.data;
};