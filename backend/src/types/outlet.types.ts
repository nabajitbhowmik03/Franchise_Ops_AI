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