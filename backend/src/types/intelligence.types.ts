export type HealthStatus =
  | "HEALTHY"
  | "WATCH"
  | "AT_RISK"
  | "CRITICAL";

export type RiskLevel =
  | "LOW"
  | "MEDIUM"
  | "HIGH"
  | "CRITICAL";

export interface AgentFinding {
  id: string;
  sourceAgent: string;
  franchiseId: string;
  period: string;

  title: string;
  description: string;

  severity: RiskLevel;
  confidence: number;

  affectedKpi?: string;
  evidence?: string;

  timestamp?: string;
}

export interface AgentKpis {
  sales?: {
    revenue?: number;
    salesTrend?: number;
    conversionRate?: number;
    targetAchievement?: number;
  };

  inventory?: {
    stockOutRate?: number;
    overstockRate?: number;
    wastage?: number;
  };

  staff?: {
    attendanceRate?: number;
    productivity?: number;
  };

  audit?: {
    complianceScore?: number;
    violationCount?: number;
  };

  customer?: {
    rating?: number;
    complaintRate?: number;
    retentionRate?: number;
  };

  finance?: {
    margin?: number;
    costRate?: number;
    paymentDelay?: number;
  };
}

export interface AgentOutput {
  franchiseId: string;
  period: string;
  sourceAgent: string;

  kpis: AgentKpis;
  findings: AgentFinding[];
}

export interface HealthScore {
  overall: number;
  status: HealthStatus;

  components: {
    sales: number;
    operations: number;
    audit: number;
    customer: number;
    finance: number;
    inventory: number;
  };
}

export interface PredictedRisk {
  id: string;
  type: string;
  probability: number;
  impact: RiskLevel;
  timeHorizon: string;
  evidence: string;
}

export interface GrowthOpportunity {
  id: string;
  title: string;
  evidence: string;
  estimatedImpact: string;
  confidence: number;
  effort: RiskLevel;
}

export interface StrategicRecommendation {
  id: string;
  priority: RiskLevel;
  action: string;
  owner: string;
  expectedImpact: string;
  deadline: string;
  evidence: string;
}

export interface IntelligenceResult {
  franchiseId: string;
  period: string;

  healthScore: HealthScore;

  topRisks: PredictedRisk[];

  opportunities: GrowthOpportunity[];

  recommendations: StrategicRecommendation[];

  summary: string;

  generatedAt: string;
}