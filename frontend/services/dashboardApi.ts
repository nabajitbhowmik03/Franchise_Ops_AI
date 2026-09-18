export interface DashboardKpis {
  totalNetworkSales: number;
  growthPercentage: number;
  targetAchievement: number;
  totalOutlets: number;
  atRiskOutlets: number;
  overallHealthScore: number;
}

export interface SalesTrend {
  month: string;
  revenue: number;
  orders: number;
}

export interface RegionPerformance {
  region: string;
  revenue: number;
  outlets: number;
}

export interface OutletPerformanceItem {
  id: number;
  name: string;
  location: string;
  region: string;
  revenue: number;
  healthScore: number;
  status: string;
}

export interface DashboardAlert {
  type: "critical" | "warning" | "info";
  title: string;
  message: string;
}

export interface DashboardRecommendation {
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
}

export interface DashboardData {
  kpis: DashboardKpis;

  salesTrend: SalesTrend[];

  regionPerformance: RegionPerformance[];

  outletPerformance: OutletPerformanceItem[];

  inventory: {
    totalItems: number;
    totalUnits: number;
    lowStockItems: number;
    healthyItems: number;
  };

  staff: {
    totalStaff: number;
    averagePerformance: number;
    averageAttendance: number;
    totalOvertimeHours: number;
  };

  audit: {
    complianceScore: number;
    openIssues: number;
    criticalIssues: number;
  };

  marketing: {
    totalRevenue: number;
    totalCost: number;
    roi: number;
    averageConversion: number;
  };

  alerts: DashboardAlert[];

  recommendations: DashboardRecommendation[];
}

export const getDashboardData =
  async (): Promise<DashboardData> => {
    const response =
      await fetch(
        "http://localhost:5000/api/dashboard",
        {
          method: "GET",
          headers: {
            "Content-Type":
              "application/json",
          },
        }
      );

    const result =
      await response.json();

    if (!response.ok) {
      throw new Error(
        result.message ||
          "Failed to fetch dashboard"
      );
    }

    return result.data;
  };