export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface AuditInput {
  outletId: string;
  outletName: string;

  inventoryCompliance: number;
  staffCompliance: number;
  documentationCompliance: number;
  safetyCompliance: number;
  hygieneCompliance: number;

  financialCompliance?: number;
  operationalCompliance?: number;

  inventoryVariance?: number;
  stockAdjustments?: number;
  attendanceRate?: number;
  refundCount?: number;
  cashVariance?: number;
  wastagePercentage?: number;

  documents?: AuditDocument[];
}

export interface AuditDocument {
  id: string;
  name: string;
  type: string;
  status: "Verified" | "Needs Review" | "Missing" | "Expired" | "Suspicious";
  aiScore: number;
  uploadDate?: string;
  details?: string;
}

export interface RiskCategory {
  category: string;
  score: number;
  level: RiskLevel;
}

export interface AuditIssue {
  id: string;
  title: string;
  category: string;
  severity: RiskLevel;
  confidence: number;
  details: string;
  recommendedAction: string;
}

export interface AuditRecommendation {
  id: string;
  priority: "Critical" | "High" | "Medium" | "Low";
  text: string;
  impact: string;
  confidence: number;
  action: string;
}

export interface AuditResult {
  outletId: string;
  outletName: string;

  riskScore: number;
  riskLevel: RiskLevel;

  readinessScore: number;
  expectedViolations: number;

  riskBreakdown: RiskCategory[];

  issues: AuditIssue[];

  recommendations: AuditRecommendation[];

  summary: string;

  analyzedAt: string;
}