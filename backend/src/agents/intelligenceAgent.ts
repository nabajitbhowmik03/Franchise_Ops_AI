import {
  AgentOutput,
  HealthScore,
  HealthStatus,
  PredictedRisk,
  GrowthOpportunity,
  StrategicRecommendation,
  IntelligenceResult,
} from "../types/intelligence.types";

/* -----------------------------
   HEALTH STATUS
----------------------------- */

function getHealthStatus(score: number): HealthStatus {
  if (score >= 80) return "HEALTHY";
  if (score >= 60) return "WATCH";
  if (score >= 40) return "AT_RISK";
  return "CRITICAL";
}

/* -----------------------------
   SAFE NUMBER
----------------------------- */

function safe(value: number | undefined, defaultValue = 0): number {
  return value ?? defaultValue;
}

/* -----------------------------
   CALCULATE HEALTH SCORE
----------------------------- */

function calculateHealthScore(
  agents: AgentOutput[]
): HealthScore {

  const sales = agents.find(
    (agent) => agent.sourceAgent === "sales"
  );

  const inventory = agents.find(
    (agent) => agent.sourceAgent === "inventory"
  );

  const staff = agents.find(
    (agent) => agent.sourceAgent === "staff"
  );

  const audit = agents.find(
    (agent) => agent.sourceAgent === "audit"
  );

  const customer = agents.find(
    (agent) => agent.sourceAgent === "customer"
  );

  const finance = agents.find(
    (agent) => agent.sourceAgent === "finance"
  );

  /*
   * Convert agent KPIs into 0-100 scores.
   */

  const salesScore = safe(
    sales?.kpis.sales?.targetAchievement,
    70
  );

  const operationsScore =
    (
      safe(staff?.kpis.staff?.attendanceRate, 80) +
      (100 -
        safe(inventory?.kpis.inventory?.stockOutRate, 10))
    ) / 2;

  const auditScore = safe(
    audit?.kpis.audit?.complianceScore,
    80
  );

  const customerScore =
    safe(customer?.kpis.customer?.rating, 4) * 20;

  const financeScore =
    100 -
    safe(finance?.kpis.finance?.costRate, 20);

  const inventoryScore =
    100 -
    safe(inventory?.kpis.inventory?.wastage, 10);

  /*
   * Weighting from the project specification:
   *
   * Sales       = 30%
   * Operations  = 20%
   * Audit       = 15%
   * Customer    = 15%
   * Finance     = 10%
   * Inventory   = 10%
   */

  const overall = Math.round(
    salesScore * 0.30 +
    operationsScore * 0.20 +
    auditScore * 0.15 +
    customerScore * 0.15 +
    financeScore * 0.10 +
    inventoryScore * 0.10
  );

  return {
    overall,
    status: getHealthStatus(overall),

    components: {
      sales: Math.round(salesScore),
      operations: Math.round(operationsScore),
      audit: Math.round(auditScore),
      customer: Math.round(customerScore),
      finance: Math.round(financeScore),
      inventory: Math.round(inventoryScore),
    },
  };
}

/* -----------------------------
   RISK DETECTION
----------------------------- */

function detectRisks(
  agents: AgentOutput[]
): PredictedRisk[] {

  const risks: PredictedRisk[] = [];

  const inventory = agents.find(
    (agent) => agent.sourceAgent === "inventory"
  );

  const sales = agents.find(
    (agent) => agent.sourceAgent === "sales"
  );

  const audit = agents.find(
    (agent) => agent.sourceAgent === "audit"
  );

  /*
   * Inventory disruption
   */

  const stockOutRate = safe(
    inventory?.kpis.inventory?.stockOutRate
  );

  if (stockOutRate > 10) {
    risks.push({
      id: "RISK-INV-001",
      type: "Inventory Disruption",
      probability: Math.min(
        95,
        50 + stockOutRate * 2
      ),
      impact: "HIGH",
      timeHorizon: "Next 14 days",
      evidence:
        `Stock-out rate is ${stockOutRate}%.`,
    });
  }

  /*
   * Sales decline
   */

  const salesTrend = safe(
    sales?.kpis.sales?.salesTrend
  );

  if (salesTrend < 0) {
    risks.push({
      id: "RISK-SALES-001",
      type: "Revenue Decline",
      probability: Math.min(
        90,
        50 + Math.abs(salesTrend) * 3
      ),
      impact: "HIGH",
      timeHorizon: "Next 30 days",
      evidence:
        `Sales trend is ${salesTrend}%.`,
    });
  }

  /*
   * Audit compliance
   */

  const compliance = safe(
    audit?.kpis.audit?.complianceScore,
    100
  );

  if (compliance < 70) {
    risks.push({
      id: "RISK-AUDIT-001",
      type: "Audit Non-Compliance",
      probability: Math.min(
        95,
        100 - compliance + 40
      ),
      impact: "HIGH",
      timeHorizon: "Next audit cycle",
      evidence:
        `Audit compliance score is ${compliance}%.`,
    });
  }

  return risks;
}

/* -----------------------------
   OPPORTUNITY DETECTION
----------------------------- */

function detectOpportunities(
  agents: AgentOutput[]
): GrowthOpportunity[] {

  const opportunities: GrowthOpportunity[] = [];

  const sales = agents.find(
    (agent) => agent.sourceAgent === "sales"
  );

  const inventory = agents.find(
    (agent) => agent.sourceAgent === "inventory"
  );

  const salesTrend = safe(
    sales?.kpis.sales?.salesTrend
  );

  const stockOutRate = safe(
    inventory?.kpis.inventory?.stockOutRate
  );

  /*
   * High demand + low availability
   */

  if (salesTrend > 10 && stockOutRate > 5) {
    opportunities.push({
      id: "OPP-001",
      title: "Increase inventory for high-demand products",

      evidence:
        `Sales are growing ${salesTrend}% while stock-out rate is ${stockOutRate}%.`,

      estimatedImpact: "+10% to +15% potential sales",

      confidence: 88,

      effort: "MEDIUM",
    });
  }

  /*
   * Strong sales growth
   */

  if (salesTrend > 15) {
    opportunities.push({
      id: "OPP-002",
      title: "Scale high-performing sales channels",

      evidence:
        `Sales trend increased by ${salesTrend}%.`,

      estimatedImpact: "+8% potential revenue",

      confidence: 82,

      effort: "LOW",
    });
  }

  return opportunities;
}

/* -----------------------------
   RECOMMENDATIONS
----------------------------- */

function generateRecommendations(
  risks: PredictedRisk[],
  opportunities: GrowthOpportunity[]
): StrategicRecommendation[] {

  const recommendations: StrategicRecommendation[] = [];

  risks.forEach((risk, index) => {

    recommendations.push({
      id: `REC-RISK-${index + 1}`,

      priority:
        risk.impact === "CRITICAL"
          ? "CRITICAL"
          : risk.impact === "HIGH"
          ? "HIGH"
          : "MEDIUM",

      action:
        risk.type === "Inventory Disruption"
          ? "Increase safety stock and review stock replenishment."
          : risk.type === "Revenue Decline"
          ? "Analyze declining products and launch targeted sales actions."
          : risk.type === "Audit Non-Compliance"
          ? "Fix recurring audit violations and complete corrective actions."
          : "Investigate the identified franchise risk.",

      owner:
        risk.type === "Inventory Disruption"
          ? "Inventory Manager"
          : risk.type === "Audit Non-Compliance"
          ? "Operations Manager"
          : "Franchise Manager",

      expectedImpact:
        `Reduce ${risk.type.toLowerCase()} risk.`,

      deadline: risk.timeHorizon,

      evidence: risk.evidence,
    });
  });

  opportunities.forEach((opportunity, index) => {

    recommendations.push({
      id: `REC-OPP-${index + 1}`,

      priority: "MEDIUM",

      action:
        opportunity.title,

      owner: "Franchise Manager",

      expectedImpact:
        opportunity.estimatedImpact,

      deadline: "Next 30 days",

      evidence:
        opportunity.evidence,
    });
  });

  return recommendations;
}

/* -----------------------------
   MAIN INTELLIGENCE ENGINE
----------------------------- */

export function runIntelligenceEngine(
  agents: AgentOutput[]
): IntelligenceResult {

  if (agents.length === 0) {
    throw new Error(
      "No agent data provided to Intelligence Engine."
    );
  }

  const franchiseId =
    agents[0].franchiseId;

  const period =
    agents[0].period;

  /*
   * 1. Calculate overall health
   */

  const healthScore =
    calculateHealthScore(agents);

  /*
   * 2. Detect future risks
   */

  const topRisks =
    detectRisks(agents);

  /*
   * 3. Find growth opportunities
   */

  const opportunities =
    detectOpportunities(agents);

  /*
   * 4. Generate strategic actions
   */

  const recommendations =
    generateRecommendations(
      topRisks,
      opportunities
    );

  /*
   * 5. Final management summary
   */

  const summary =
    `Franchise health score is ${healthScore.overall}/100 (${healthScore.status}). ` +
    `${topRisks.length} risk(s) and ` +
    `${opportunities.length} growth opportunity(ies) detected.`;

  return {
    franchiseId,
    period,

    healthScore,

    topRisks,

    opportunities,

    recommendations,

    summary,

    generatedAt:
      new Date().toISOString(),
  };
}