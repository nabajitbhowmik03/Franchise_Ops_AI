"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowUpRight,
  Brain,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Clock,
  DollarSign,
  Lightbulb,
  Package,
  RefreshCw,
  ShieldAlert,
  ShoppingCart,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
  Wallet,
  Wrench,
} from "lucide-react";

type Tab =
  | "overview"
  | "health"
  | "risks"
  | "opportunities"
  | "recommendations"
  | "findings";

type Severity = "Critical" | "High" | "Medium" | "Low";

type AgentFinding = {
  id: number;
  agent: string;
  title: string;
  description: string;
  severity: Severity;
  affectedKpi: string;
  timestamp: string;
  evidence: string;
};

type Risk = {
  id: number;
  title: string;
  probability: number;
  impact: "High" | "Medium" | "Low";
  timeHorizon: string;
  severity: Severity;
  evidence: string[];
};

type Opportunity = {
  id: number;
  title: string;
  description: string;
  impact: string;
  confidence: number;
  effort: "Low" | "Medium" | "High";
  evidence: string;
};

type Recommendation = {
  id: number;
  title: string;
  priority: Severity;
  owner: string;
  deadline: string;
  expectedImpact: string;
  description: string;
  evidence: string[];
};

const findings: AgentFinding[] = [
  {
    id: 1,
    agent: "Sales Agent",
    title: "Weekend sales growth opportunity",
    description:
      "Weekend traffic is strong, but beverage conversion remains below potential.",
    severity: "Medium",
    affectedKpi: "Sales Conversion",
    timestamp: "10 minutes ago",
    evidence:
      "Weekend footfall increased 18%, while beverage conversion improved only 3%.",
  },
  {
    id: 2,
    agent: "Inventory Agent",
    title: "Repeated beverage stock-outs",
    description:
      "Popular beverage products are running out during peak weekend periods.",
    severity: "High",
    affectedKpi: "Inventory Availability",
    timestamp: "18 minutes ago",
    evidence:
      "3 stock-out events detected during the last 2 weekends.",
  },
  {
    id: 3,
    agent: "Audit Agent",
    title: "Recurring compliance issue",
    description:
      "The same audit issue has appeared in multiple inspections.",
    severity: "High",
    affectedKpi: "Compliance Score",
    timestamp: "35 minutes ago",
    evidence:
      "The same violation appeared in 3 consecutive audit reports.",
  },
  {
    id: 4,
    agent: "Customer Agent",
    title: "Service delay complaints",
    description:
      "Customer complaints about service time increased during peak hours.",
    severity: "Medium",
    affectedKpi: "Customer Satisfaction",
    timestamp: "1 hour ago",
    evidence:
      "Service-delay complaints increased by 14% this month.",
  },
  {
    id: 5,
    agent: "Finance Agent",
    title: "Healthy profit margin",
    description:
      "Profitability remains stable despite operational issues.",
    severity: "Low",
    affectedKpi: "Profit Margin",
    timestamp: "2 hours ago",
    evidence:
      "Profit margin is currently 2.4% above the regional average.",
  },
];

const risks: Risk[] = [
  {
    id: 1,
    title: "Inventory disruption",
    probability: 72,
    impact: "High",
    timeHorizon: "Next 14 days",
    severity: "Critical",
    evidence: [
      "Repeated stock-outs detected",
      "Weekend demand is increasing",
      "Current safety stock is below recommended level",
    ],
  },
  {
    id: 2,
    title: "Audit non-compliance",
    probability: 64,
    impact: "High",
    timeHorizon: "Next 30 days",
    severity: "High",
    evidence: [
      "Same violation repeated 3 times",
      "Corrective action is still pending",
      "Compliance score is below target",
    ],
  },
  {
    id: 3,
    title: "Customer satisfaction decline",
    probability: 48,
    impact: "Medium",
    timeHorizon: "Next 30 days",
    severity: "Medium",
    evidence: [
      "Peak-hour complaints increased",
      "Service delays detected",
    ],
  },
];

const opportunities: Opportunity[] = [
  {
    id: 1,
    title: "Weekend beverage sales potential",
    description:
      "High weekend demand exists, but product availability is limiting sales.",
    impact: "+12% estimated sales",
    confidence: 91,
    effort: "Low",
    evidence:
      "High demand combined with repeated beverage stock-outs.",
  },
  {
    id: 2,
    title: "Improve peak-hour conversion",
    description:
      "Better staffing and faster service can improve customer conversion.",
    impact: "+8% estimated conversion",
    confidence: 84,
    effort: "Medium",
    evidence:
      "High traffic periods show increased service delays.",
  },
  {
    id: 3,
    title: "Recover compliance score",
    description:
      "Fixing the repeated audit issue can improve operational reliability.",
    impact: "+15 compliance points",
    confidence: 96,
    effort: "Medium",
    evidence:
      "One recurring issue is responsible for multiple audit findings.",
  },
];

const recommendations: Recommendation[] = [
  {
    id: 1,
    title: "Increase weekend beverage inventory by 15%",
    priority: "Critical",
    owner: "Inventory Manager",
    deadline: "Within 7 days",
    expectedImpact: "Reduce stock-outs and capture +12% sales potential",
    description:
      "Increase safety stock for high-demand beverages before the next four weekends.",
    evidence: [
      "72% inventory disruption probability",
      "Repeated weekend stock-outs",
      "Strong weekend demand",
    ],
  },
  {
    id: 2,
    title: "Fix the recurring audit violation",
    priority: "High",
    owner: "Outlet Manager",
    deadline: "Within 14 days",
    expectedImpact: "Improve compliance score and reduce operational risk",
    description:
      "Assign a corrective action owner and verify completion before the next audit.",
    evidence: [
      "Same violation detected 3 consecutive times",
      "64% compliance risk probability",
    ],
  },
  {
    id: 3,
    title: "Add staffing support during peak hours",
    priority: "Medium",
    owner: "Operations Manager",
    deadline: "Within 21 days",
    expectedImpact: "Reduce service delays and improve customer satisfaction",
    description:
      "Adjust staffing schedules based on peak-hour traffic patterns.",
    evidence: [
      "Service complaints increased 14%",
      "Peak traffic is causing operational delays",
    ],
  },
];

function getSeverityStyle(severity: Severity) {
  switch (severity) {
    case "Critical":
      return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30";
    case "High":
      return "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30";
    case "Medium":
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30";
    default:
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30";
  }
}

function getHealthStatus(score: number) {
  if (score >= 80)
    return {
      label: "HEALTHY",
      color: "text-emerald-500",
      bg: "bg-emerald-500",
    };

  if (score >= 60)
    return {
      label: "WATCH",
      color: "text-amber-500",
      bg: "bg-amber-500",
    };

  if (score >= 40)
    return {
      label: "AT RISK",
      color: "text-orange-500",
      bg: "bg-orange-500",
    };

  return {
    label: "CRITICAL",
    color: "text-red-500",
    bg: "bg-red-500",
  };
}

export default function IntelligenceAgent() {
  const [activeTab, setActiveTab] =
    useState<Tab>("overview");

  const [selectedRisk, setSelectedRisk] =
    useState<number | null>(null);

  const [selectedFinding, setSelectedFinding] =
    useState<number | null>(null);

  const [completedRecommendations, setCompletedRecommendations] =
    useState<number[]>([]);

  const healthScore = 68;

  const healthStatus =
    getHealthStatus(healthScore);

  const scoreComponents = [
    {
      name: "Sales",
      score: 76,
      weight: "30%",
      icon: ShoppingCart,
    },
    {
      name: "Operations",
      score: 62,
      weight: "20%",
      icon: Activity,
    },
    {
      name: "Compliance",
      score: 55,
      weight: "15%",
      icon: ShieldAlert,
    },
    {
      name: "Customer",
      score: 71,
      weight: "15%",
      icon: Users,
    },
    {
      name: "Finance",
      score: 82,
      weight: "10%",
      icon: Wallet,
    },
    {
      name: "Inventory",
      score: 58,
      weight: "10%",
      icon: Package,
    },
  ];

  const criticalCount = useMemo(
    () =>
      findings.filter(
        (item) =>
          item.severity === "Critical" ||
          item.severity === "High"
      ).length,
    []
  );

  const tabs = [
    {
      id: "overview",
      label: "Overview",
      icon: Brain,
    },
    {
      id: "health",
      label: "Health Analysis",
      icon: Activity,
    },
    {
      id: "risks",
      label: "Risk Predictions",
      icon: AlertTriangle,
    },
    {
      id: "opportunities",
      label: "Growth Opportunities",
      icon: TrendingUp,
    },
    {
      id: "recommendations",
      label: "Recommendations",
      icon: Lightbulb,
    },
    {
      id: "findings",
      label: "Agent Findings",
      icon: Target,
    },
  ];

  return (
    <div className="space-y-6">
      {/* HEADER */}

      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-600 to-cyan-500 shadow-lg shadow-indigo-500/20">
            <Brain className="h-7 w-7 text-white" />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-500">
              Final Decision Intelligence Layer
            </p>

            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Franchise Intelligence Engine
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Bengaluru – JP Nagar · Consolidated multi-agent intelligence
            </p>
          </div>
        </div>

        <button className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
          <RefreshCw className="h-4 w-4" />
          Refresh Intelligence
        </button>
      </div>

      {/* MAIN HEALTH CARD */}

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-indigo-50/70 p-6 shadow-sm dark:border-slate-800 dark:from-slate-950 dark:to-indigo-950/30">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1.5fr]">
          <div className="flex flex-col justify-center">
            <p className="text-sm font-semibold text-slate-500">
              Overall Franchise Health
            </p>

            <div className="mt-3 flex items-end gap-3">
              <span className="text-6xl font-bold tracking-tight text-slate-900 dark:text-white">
                {healthScore}
              </span>

              <span className="mb-2 text-xl text-slate-400">
                /100
              </span>
            </div>

            <div
              className={`mt-3 inline-flex w-fit items-center rounded-full px-3 py-1.5 text-sm font-bold ${healthStatus.color} bg-white shadow-sm dark:bg-slate-900`}
            >
              <span
                className={`mr-2 h-2.5 w-2.5 rounded-full ${healthStatus.bg}`}
              />
              {healthStatus.label}
            </div>

            <p className="mt-5 max-w-md text-sm leading-6 text-slate-500">
              The franchise is operational but requires attention due to
              inventory disruption and recurring audit compliance issues.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {scoreComponents.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.name}
                  className="rounded-2xl border border-white/70 bg-white/70 p-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="h-4 w-4 text-indigo-500" />
                    <span className="text-xs text-slate-400">
                      {item.weight}
                    </span>
                  </div>

                  <p className="mt-4 text-xs text-slate-500">
                    {item.name}
                  </p>

                  <p className="text-2xl font-bold text-slate-900 dark:text-white">
                    {item.score}
                  </p>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{
                        width: `${item.score}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* TABS */}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          return (
            <button
              key={tab.id}
              onClick={() =>
                setActiveTab(tab.id as Tab)
              }
              className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                  : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}

      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                <span className="text-xs text-red-500">
                  Needs attention
                </span>
              </div>

              <p className="mt-4 text-sm text-slate-500">
                Active High-Priority Issues
              </p>

              <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
                {criticalCount}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <TrendingDown className="h-5 w-5 text-orange-500" />

              <p className="mt-4 text-sm text-slate-500">
                Top Risk Probability
              </p>

              <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
                72%
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <TrendingUp className="h-5 w-5 text-emerald-500" />

              <p className="mt-4 text-sm text-slate-500">
                Best Growth Opportunity
              </p>

              <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
                +12%
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <Brain className="h-5 w-5 text-indigo-500" />

              <p className="mt-4 text-sm text-slate-500">
                Agent Findings Consolidated
              </p>

              <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
                {findings.length}
              </p>
            </div>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-900 dark:text-white">
                    What Is Happening?
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Consolidated franchise situation
                  </p>
                </div>

                <Activity className="h-5 w-5 text-indigo-500" />
              </div>

              <div className="mt-6 space-y-4">
                {findings.slice(0, 4).map((finding) => (
                  <div
                    key={finding.id}
                    className="flex gap-3 border-b border-slate-100 pb-4 last:border-0 dark:border-slate-800"
                  >
                    <div
                      className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                        finding.severity === "High"
                          ? "bg-orange-500"
                          : "bg-amber-500"
                      }`}
                    />

                    <div>
                      <p className="font-semibold text-slate-800 dark:text-slate-100">
                        {finding.title}
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        {finding.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-violet-50 p-6 shadow-sm dark:border-indigo-900 dark:from-indigo-950/50 dark:to-violet-950/30">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-indigo-600 p-2">
                  <Lightbulb className="h-5 w-5 text-white" />
                </div>

                <div>
                  <h2 className="font-bold text-slate-900 dark:text-white">
                    Priority Decision
                  </h2>

                  <p className="text-sm text-slate-500">
                    Most important action right now
                  </p>
                </div>
              </div>

              <h3 className="mt-6 text-xl font-bold text-slate-900 dark:text-white">
                Increase weekend inventory and fix recurring audit issues.
              </h3>

              <p className="mt-3 leading-6 text-slate-600 dark:text-slate-300">
                Inventory problems can directly affect revenue growth, while
                repeated audit violations increase operational and compliance
                risk.
              </p>

              <button
                onClick={() =>
                  setActiveTab("recommendations")
                }
                className="mt-6 flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                View Action Plan
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HEALTH ANALYSIS */}

      {activeTab === "health" && (
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1.4fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Health Score Breakdown
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Weighted contribution from all franchise areas.
            </p>

            <div className="mt-6 space-y-5">
              {scoreComponents.map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {item.name}
                    </span>

                    <span className="text-slate-500">
                      {item.score}/100 · Weight {item.weight}
                    </span>
                  </div>

                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{
                        width: `${item.score}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Why Is The Score 68?
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Explainable intelligence behind the health score.
            </p>

            <div className="mt-6 space-y-4">
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/20">
                <div className="flex gap-3">
                  <Package className="h-5 w-5 text-red-500" />

                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Inventory score is weak
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Repeated stock-outs reduce availability during
                      high-demand periods.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-900 dark:bg-orange-950/20">
                <div className="flex gap-3">
                  <ShieldAlert className="h-5 w-5 text-orange-500" />

                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Compliance score is below target
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      The same audit issue has appeared repeatedly.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/20">
                <div className="flex gap-3">
                  <DollarSign className="h-5 w-5 text-emerald-500" />

                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Finance is a positive factor
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      Current profitability is above the regional benchmark.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RISKS */}

      {activeTab === "risks" && (
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Predicted Operational Risks
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Probability, impact, time horizon and supporting evidence.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {risks.map((risk) => (
              <div
                key={risk.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs font-bold ${getSeverityStyle(
                      risk.severity
                    )}`}
                  >
                    {risk.severity}
                  </span>

                  <AlertTriangle className="h-5 w-5 text-red-500" />
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                  {risk.title}
                </h3>

                <div className="mt-5">
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">
                      Probability
                    </span>

                    <span className="font-bold text-slate-900 dark:text-white">
                      {risk.probability}%
                    </span>
                  </div>

                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-red-500"
                      style={{
                        width: `${risk.probability}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                    <p className="text-xs text-slate-500">
                      Impact
                    </p>
                    <p className="mt-1 font-semibold">
                      {risk.impact}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                    <p className="text-xs text-slate-500">
                      Horizon
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {risk.timeHorizon}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() =>
                    setSelectedRisk(
                      selectedRisk === risk.id
                        ? null
                        : risk.id
                    )
                  }
                  className="mt-5 flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold dark:border-slate-700"
                >
                  View Evidence
                  <ChevronDown
                    className={`h-4 w-4 transition ${
                      selectedRisk === risk.id
                        ? "rotate-180"
                        : ""
                    }`}
                  />
                </button>

                {selectedRisk === risk.id && (
                  <div className="mt-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                    <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Supporting Evidence
                    </p>

                    <ul className="space-y-2">
                      {risk.evidence.map((item) => (
                        <li
                          key={item}
                          className="flex gap-2 text-sm text-slate-600 dark:text-slate-300"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* OPPORTUNITIES */}

      {activeTab === "opportunities" && (
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Growth Opportunities
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Opportunities ranked using impact, confidence and effort.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            {opportunities.map((opportunity) => (
              <div
                key={opportunity.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-xl bg-emerald-500/10 p-2.5">
                    <TrendingUp className="h-5 w-5 text-emerald-500" />
                  </div>

                  <span className="rounded-full bg-indigo-500/10 px-2.5 py-1 text-xs font-bold text-indigo-500">
                    {opportunity.confidence}% confidence
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-900 dark:text-white">
                  {opportunity.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {opportunity.description}
                </p>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-emerald-500/5 p-3">
                    <p className="text-xs text-slate-500">
                      Potential Impact
                    </p>

                    <p className="mt-1 font-bold text-emerald-600">
                      {opportunity.impact}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                    <p className="text-xs text-slate-500">
                      Effort
                    </p>

                    <p className="mt-1 font-bold">
                      {opportunity.effort}
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Evidence
                  </p>

                  <p className="mt-2 text-sm text-slate-500">
                    {opportunity.evidence}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RECOMMENDATIONS */}

      {activeTab === "recommendations" && (
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Strategic Recommendations
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Specific actions with owner, deadline, impact and evidence.
            </p>
          </div>

          <div className="space-y-4">
            {recommendations.map((recommendation, index) => {
              const completed =
                completedRecommendations.includes(
                  recommendation.id
                );

              return (
                <div
                  key={recommendation.id}
                  className={`rounded-2xl border p-6 shadow-sm transition ${
                    completed
                      ? "border-emerald-300 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/10"
                      : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  }`}
                >
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex gap-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white">
                        {index + 1}
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-1 text-xs font-bold ${getSeverityStyle(
                              recommendation.priority
                            )}`}
                          >
                            {recommendation.priority} Priority
                          </span>

                          {completed && (
                            <span className="flex items-center gap-1 text-xs font-bold text-emerald-600">
                              <CheckCircle2 className="h-4 w-4" />
                              Action Completed
                            </span>
                          )}
                        </div>

                        <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                          {recommendation.title}
                        </h3>

                        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-500">
                          {recommendation.description}
                        </p>
                      </div>
                    </div>

                    <button
                      disabled={completed}
                      onClick={() =>
                        setCompletedRecommendations((previous) =>
                          completed
                            ? previous
                            : [
                                ...previous,
                                recommendation.id,
                              ]
                        )
                      }
                      className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold ${
                        completed
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                          : "bg-indigo-600 text-white hover:bg-indigo-500"
                      }`}
                    >
                      {completed
                        ? "Completed"
                        : "Mark as Actioned"}
                    </button>
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                      <p className="flex items-center gap-1 text-xs text-slate-500">
                        <Users className="h-3.5 w-3.5" />
                        Owner
                      </p>

                      <p className="mt-1 text-sm font-semibold">
                        {recommendation.owner}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                      <p className="flex items-center gap-1 text-xs text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        Deadline
                      </p>

                      <p className="mt-1 text-sm font-semibold">
                        {recommendation.deadline}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
                      <p className="flex items-center gap-1 text-xs text-slate-500">
                        <TrendingUp className="h-3.5 w-3.5" />
                        Expected Impact
                      </p>

                      <p className="mt-1 text-sm font-semibold text-emerald-600">
                        {recommendation.expectedImpact}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Why this action?
                    </p>

                    <div className="mt-2 flex flex-wrap gap-2">
                      {recommendation.evidence.map((item) => (
                        <span
                          key={item}
                          className="rounded-lg bg-indigo-500/10 px-3 py-1.5 text-xs text-indigo-600 dark:text-indigo-400"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AGENT FINDINGS */}

      {activeTab === "findings" && (
        <div className="space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Consolidated Agent Findings
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Raw findings normalized into one franchise intelligence view.
            </p>
          </div>

          <div className="space-y-3">
            {findings.map((finding) => (
              <div
                key={finding.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="flex gap-4">
                    <div className="rounded-xl bg-indigo-500/10 p-3">
                      {finding.agent === "Inventory Agent" ? (
                        <Package className="h-5 w-5 text-indigo-500" />
                      ) : finding.agent === "Audit Agent" ? (
                        <ShieldAlert className="h-5 w-5 text-indigo-500" />
                      ) : finding.agent === "Customer Agent" ? (
                        <Users className="h-5 w-5 text-indigo-500" />
                      ) : finding.agent === "Finance Agent" ? (
                        <Wallet className="h-5 w-5 text-indigo-500" />
                      ) : (
                        <ShoppingCart className="h-5 w-5 text-indigo-500" />
                      )}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">
                          {finding.agent}
                        </span>

                        <span
                          className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${getSeverityStyle(
                            finding.severity
                          )}`}
                        >
                          {finding.severity}
                        </span>
                      </div>

                      <h3 className="mt-2 font-bold text-slate-900 dark:text-white">
                        {finding.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {finding.description}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-400">
                        <span>
                          KPI: {finding.affectedKpi}
                        </span>
                        <span>•</span>
                        <span>{finding.timestamp}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      setSelectedFinding(
                        selectedFinding === finding.id
                          ? null
                          : finding.id
                      )
                    }
                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold dark:border-slate-700"
                  >
                    Evidence
                    <ChevronDown
                      className={`h-4 w-4 transition ${
                        selectedFinding === finding.id
                          ? "rotate-180"
                          : ""
                      }`}
                    />
                  </button>
                </div>

                {selectedFinding === finding.id && (
                  <div className="mt-4 rounded-xl bg-slate-50 p-4 dark:bg-slate-800">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <CircleAlert className="h-4 w-4" />
                      Supporting Evidence
                    </p>

                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {finding.evidence}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FOOTER */}

      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-xs text-slate-500 md:flex-row md:items-center dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <Brain className="h-4 w-4 text-indigo-500" />
          Intelligence Engine combines findings from specialized franchise agents.
        </div>

        <div className="flex items-center gap-1">
          <Wrench className="h-3.5 w-3.5" />
          Demo data · Ready for backend API integration
        </div>
      </div>
    </div>
  );
}