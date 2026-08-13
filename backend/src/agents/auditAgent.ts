import {
  AuditInput,
  AuditResult,
  AuditIssue,
  AuditRecommendation,
  RiskCategory,
  RiskLevel,
} from "../types/audit.types";

function getRiskLevel(score: number): RiskLevel {
  if (score >= 85) return "CRITICAL";
  if (score >= 70) return "HIGH";
  if (score >= 45) return "MEDIUM";
  return "LOW";
}

function complianceToRisk(compliance: number): number {
  return Math.max(0, Math.min(100, 100 - compliance));
}

export function runAudit(input: AuditInput): AuditResult {
  const inventoryRisk = complianceToRisk(input.inventoryCompliance);
  const staffRisk = complianceToRisk(input.staffCompliance);
  const documentationRisk = complianceToRisk(
    input.documentationCompliance
  );
  const safetyRisk = complianceToRisk(input.safetyCompliance);
  const hygieneRisk = complianceToRisk(input.hygieneCompliance);

  const financialRisk = complianceToRisk(
    input.financialCompliance ?? 80
  );

  const operationalRisk = complianceToRisk(
    input.operationalCompliance ?? 80
  );

  /*
   * Risk weighting based on the areas
   * displayed by your Audit Agent frontend.
   */
  const riskScore = Math.round(
    inventoryRisk * 0.20 +
      staffRisk * 0.15 +
      documentationRisk * 0.20 +
      safetyRisk * 0.15 +
      hygieneRisk * 0.15 +
      financialRisk * 0.10 +
      operationalRisk * 0.05
  );

  const readinessScore = Math.max(
    0,
    Math.min(100, 100 - riskScore)
  );

  const riskBreakdown: RiskCategory[] = [
    {
      category: "Inventory Risk",
      score: inventoryRisk,
      level: getRiskLevel(inventoryRisk),
    },
    {
      category: "Staff Compliance Risk",
      score: staffRisk,
      level: getRiskLevel(staffRisk),
    },
    {
      category: "Documentation Risk",
      score: documentationRisk,
      level: getRiskLevel(documentationRisk),
    },
    {
      category: "Safety Risk",
      score: safetyRisk,
      level: getRiskLevel(safetyRisk),
    },
    {
      category: "Hygiene Risk",
      score: hygieneRisk,
      level: getRiskLevel(hygieneRisk),
    },
    {
      category: "Financial Risk",
      score: financialRisk,
      level: getRiskLevel(financialRisk),
    },
    {
      category: "Operational Risk",
      score: operationalRisk,
      level: getRiskLevel(operationalRisk),
    },
  ];

  const issues: AuditIssue[] = [];

  // Inventory checks
  if (inventoryRisk >= 30) {
    issues.push({
      id: "INV-001",
      title: "Inventory compliance issue",
      category: "Inventory",
      severity: getRiskLevel(inventoryRisk),
      confidence: 92,
      details:
        "Inventory compliance is below the recommended audit threshold.",
      recommendedAction:
        "Perform physical stock verification and review manual adjustments.",
    });
  }

  // Staff checks
  if (staffRisk >= 30) {
    issues.push({
      id: "STAFF-001",
      title: "Staff compliance declining",
      category: "Staff",
      severity: getRiskLevel(staffRisk),
      confidence: 88,
      details:
        "Staff attendance or shift compliance requires attention.",
      recommendedAction:
        "Review attendance records and shift rosters.",
    });
  }

  // Documentation checks
  if (documentationRisk >= 30) {
    issues.push({
      id: "DOC-001",
      title: "Documentation compliance issue",
      category: "Documentation",
      severity: getRiskLevel(documentationRisk),
      confidence: 95,
      details:
        "Required outlet documentation is incomplete, expired, or requires verification.",
      recommendedAction:
        "Verify and renew missing or expired compliance documents.",
    });
  }

  // Safety checks
  if (safetyRisk >= 30) {
    issues.push({
      id: "SAFE-001",
      title: "Safety compliance issue",
      category: "Safety",
      severity: getRiskLevel(safetyRisk),
      confidence: 94,
      details:
        "Safety compliance is below the recommended audit threshold.",
      recommendedAction:
        "Perform a safety inspection and verify certificates.",
    });
  }

  // Hygiene checks
  if (hygieneRisk >= 30) {
    issues.push({
      id: "HYG-001",
      title: "Hygiene compliance issue",
      category: "Hygiene",
      severity: getRiskLevel(hygieneRisk),
      confidence: 90,
      details:
        "Hygiene compliance requires corrective action.",
      recommendedAction:
        "Perform a hygiene inspection and review sanitation logs.",
    });
  }

  // Extra anomaly checks
  if ((input.inventoryVariance ?? 0) > 10) {
    issues.push({
      id: "ANO-INV",
      title: "Unusual inventory variance",
      category: "Inventory",
      severity: "HIGH",
      confidence: 96,
      details:
        `Inventory variance is ${input.inventoryVariance}%.`,
      recommendedAction:
        "Perform an immediate physical stock count.",
    });
  }

  if ((input.stockAdjustments ?? 0) >= 5) {
    issues.push({
      id: "ANO-ADJ",
      title: "Repeated manual stock adjustments",
      category: "Inventory",
      severity: "HIGH",
      confidence: 91,
      details:
        `${input.stockAdjustments} manual adjustments were detected.`,
      recommendedAction:
        "Review adjustment history and require manager approval.",
    });
  }

  if ((input.refundCount ?? 0) >= 15) {
    issues.push({
      id: "ANO-REF",
      title: "Abnormal refund activity",
      category: "Financial",
      severity: "HIGH",
      confidence: 92,
      details:
        `${input.refundCount} refunds were detected.`,
      recommendedAction:
        "Reconcile refunds with POS records and supporting bills.",
    });
  }

  if ((input.wastagePercentage ?? 0) > 4) {
    issues.push({
      id: "ANO-WASTE",
      title: "High product wastage",
      category: "Inventory",
      severity: "MEDIUM",
      confidence: 86,
      details:
        `Product wastage is ${input.wastagePercentage}%.`,
      recommendedAction:
        "Review FIFO usage and daily preparation quantities.",
    });
  }

  const recommendations: AuditRecommendation[] =
    issues.slice(0, 5).map((issue, index) => ({
      id: `REC-${index + 1}`,
      priority:
        issue.severity === "CRITICAL"
          ? "Critical"
          : issue.severity === "HIGH"
          ? "High"
          : issue.severity === "MEDIUM"
          ? "Medium"
          : "Low",
      text: issue.title,
      impact: issue.details,
      confidence: issue.confidence,
      action: issue.recommendedAction,
    }));

  const expectedViolations = Math.max(
    0,
    Math.round((riskScore - 20) / 15)
  );

  const riskLevel = getRiskLevel(riskScore);

  return {
    outletId: input.outletId,
    outletName: input.outletName,

    riskScore,
    riskLevel,

    readinessScore,
    expectedViolations,

    riskBreakdown,

    issues,

    recommendations,

    summary:
      riskLevel === "LOW"
        ? "Outlet is operating within acceptable audit compliance levels."
        : `Outlet requires attention. ${issues.length} audit issue(s) detected.`,

    analyzedAt: new Date().toISOString(),
  };
}