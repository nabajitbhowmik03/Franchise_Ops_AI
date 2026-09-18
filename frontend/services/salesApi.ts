// ==========================================
// SALES TREND
// ==========================================

export interface SalesRecord {
  month: string;
  sales: number;
  orders: number;
}


// ==========================================
// CITY / OUTLET PERFORMANCE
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
// ALERT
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
// COMPLETE SALES ANALYSIS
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


// ==========================================
// PERIOD
// ==========================================

export type SalesPeriod =
  | "All Data"
  | "This Month"
  | "Last Month"
  | "This Year";


// ==========================================
// API CALL
// ==========================================

export const getSalesAnalysis = async (
  period: SalesPeriod = "All Data"
): Promise<SalesAnalysis> => {

  const response = await fetch(
    "http://localhost:5000/api/sales/analyze",
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        period,
      }),
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message ||
        "Failed to fetch sales analysis"
    );
  }

  return result.data;
};