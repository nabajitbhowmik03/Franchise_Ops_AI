// ==========================================
// SALES TREND
// ==========================================

export interface SalesRecord {
  month: string;
  sales: number;
  orders: number;
}


// ==========================================
// OUTLET / CITY PERFORMANCE
// ==========================================

export interface OutletSales {
  name: string;
  city?: string;
  region?: string;
  sales: number;
  orders: number;
  averageOrderValue?: number;
  performance?: "high" | "medium" | "low";
}


// ==========================================
// SALES CHANNEL
// ==========================================

export interface SalesChannel {
  name: string;
  value: number;
}


// ==========================================
// AGENT INPUT
// ==========================================

export interface SalesInput {
  salesData: SalesRecord[];
  outletSales: OutletSales[];
  channelData: SalesChannel[];
  target: number;
}


// ==========================================
// KPI
// ==========================================

export interface SalesKPI {
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  target: number;
  targetPercentage: number;
}


// ==========================================
// ALERTS
// ==========================================

export interface SalesAlert {
  type: "critical" | "warning" | "info";
  title: string;
  message: string;
}


// ==========================================
// AI INSIGHT
// ==========================================

export interface SalesInsight {
  id: string;

  type:
    | "critical"
    | "warning"
    | "info"
    | "success";

  priority:
    | "high"
    | "medium"
    | "low";

  category:
    | "Revenue"
    | "Performance"
    | "Risk"
    | "Opportunity"
    | "Achievement";

  city: string;

  outlet: string;

  title: string;

  issue: string;

  rootCause: string;

  businessImpact: string;

  recommendation: string;

  expectedImpact: string;
}


// ==========================================
// AI EXECUTIVE SUMMARY
// ==========================================

export interface SalesExecutiveSummary {
  overallPerformance: string;

  keyFinding: string;

  biggestRisk: string;

  biggestOpportunity: string;

  managementRecommendation: string;
}


// ==========================================
// FINAL SALES ANALYSIS
// ==========================================

export interface SalesAnalysis {
  kpis: SalesKPI;

  salesTrend: SalesRecord[];

  channels: SalesChannel[];

  outletRanking: OutletSales[];

  topOutlet: OutletSales;

  lowOutlet: OutletSales;

  alerts: SalesAlert[];

  insights: SalesInsight[];

  executiveSummary?: SalesExecutiveSummary;
}