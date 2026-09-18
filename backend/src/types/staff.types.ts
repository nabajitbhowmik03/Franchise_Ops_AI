// ============================================================
// STAFF TYPES
// ============================================================

export type StaffStatus =
  | "Active"
  | "On Leave"
  | "Absent";

export type PerformanceStatus =
  | "Excellent"
  | "Good"
  | "Needs Improvement";

export type AlertType =
  | "critical"
  | "warning"
  | "info";

export type RecommendationPriority =
  | "high"
  | "medium"
  | "low";

export type AIInsightType =
  | "critical"
  | "warning"
  | "info"
  | "success";

export type AIInsightCategory =
  | "Performance"
  | "Attendance"
  | "Overtime"
  | "Risk"
  | "Opportunity"
  | "Achievement";


// ============================================================
// STAFF MEMBER
// ============================================================

export interface StaffMember {
  id: number;

  name: string;

  role: string;

  department: string;

  // Outlet context
  outletId: number;

  outletName: string;

  region?: string;

  attendance: number;

  performance: number;

  overtimeHours: number;

  status: StaffStatus;
}


// ============================================================
// RULE-BASED ALERT
// ============================================================

export interface StaffAlert {
  type: AlertType;

  title: string;

  message: string;

  staffId: number;

  staffName: string;

  outletId: number;

  outletName: string;

  metric?: string;

  value?: number;

  threshold?: number;
}


// ============================================================
// RULE-BASED RECOMMENDATION
// ============================================================

export interface StaffRecommendation {
  title: string;

  description: string;

  priority: RecommendationPriority;

  staffId: number;

  staffName: string;

  outletId: number;

  outletName: string;
}


// ============================================================
// AI WORKFORCE INSIGHT
// ============================================================

export interface StaffAIInsight {
  id: string;

  type: AIInsightType;

  priority: RecommendationPriority;

  category: AIInsightCategory;

  outletId: number;

  outletName: string;

  region?: string;

  staffId?: number;

  staffName?: string;

  title: string;

  issue: string;

  rootCause: string;

  businessImpact: string;

  recommendation: string;

  expectedImpact: string;
}


// ============================================================
// STAFF ANALYSIS
// ============================================================

export interface StaffAnalysis {
  staff: StaffMember;

  performanceStatus: PerformanceStatus;

  alerts: StaffAlert[];

  recommendations: StaffRecommendation[];

  // AI-generated intelligence
  aiInsights: StaffAIInsight[];
}


// ============================================================
// OUTLET-LEVEL STAFF SUMMARY
// ============================================================

export interface StaffOutletSummary {
  outletId: number;

  outletName: string;

  region?: string;

  totalStaff: number;

  activeStaff: number;

  onLeaveStaff: number;

  absentStaff: number;

  averagePerformance: number;

  averageAttendance: number;

  totalOvertimeHours: number;

  performanceStatus: PerformanceStatus;

  alerts: StaffAlert[];

  recommendations: StaffRecommendation[];

  aiInsights: StaffAIInsight[];
}


// ============================================================
// EXECUTIVE WORKFORCE SUMMARY
// ============================================================

export interface StaffExecutiveSummary {
  totalStaff: number;

  activeStaff: number;

  onLeaveStaff: number;

  absentStaff: number;

  averagePerformance: number;

  averageAttendance: number;

  totalOvertimeHours: number;

  totalAlerts: number;

  totalRecommendations: number;

  topPerformingOutlet: string;

  lowestPerformingOutlet: string;

  biggestRisk: string;

  biggestOpportunity: string;

  managementRecommendation: string;
}


// ============================================================
// COMPLETE STAFF AGENT RESPONSE
// ============================================================

export interface StaffAgentResult {
  staffAnalyses: StaffAnalysis[];

  outletSummaries: StaffOutletSummary[];

  executiveSummary: StaffExecutiveSummary;

  aiInsights: StaffAIInsight[];
}