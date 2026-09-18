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

export interface InventorySummary {
  totalItems: number;
  totalUnits: number;
  lowStockItems: number;
  healthyItems: number;
}

export interface StaffSummary {
  totalStaff: number;
  averagePerformance: number;
  averageAttendance: number;
  totalOvertimeHours: number;
}

export interface AuditSummary {
  complianceScore: number;
  openIssues: number;
  criticalIssues: number;
}

export interface MarketingSummary {
  totalRevenue: number;
  totalCost: number;
  roi: number;
  averageConversion: number;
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
  inventory: InventorySummary;
  staff: StaffSummary;
  audit: AuditSummary;
  marketing: MarketingSummary;
  alerts: DashboardAlert[];
  recommendations: DashboardRecommendation[];
}