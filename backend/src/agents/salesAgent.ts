import crypto from "crypto";

import {
  SalesInput,
  SalesAnalysis,
  SalesInsight,
  SalesExecutiveSummary,
} from "../types/sales.types";

import { PrismaClient } from "../generated/prisma/client";
import { gemini } from "../config/gemini";

import {
  calculateSalesKPI,
  getTopOutlet,
  getLowOutlet,
  getOutletRanking,
  generateSalesAlerts,
  generateSalesInsights,
} from "../utils/salesCalculator";

const prisma = new PrismaClient();


// ==========================================
// CREATE DATA HASH
// ==========================================

const createDataHash = (
  data: SalesInput
): string => {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(data))
    .digest("hex");
};


// ==========================================
// CREATE EXECUTIVE SUMMARY
// FREE RULE-BASED ANALYSIS
// ==========================================

const generateExecutiveSummary = (
  data: SalesInput
): SalesExecutiveSummary => {

  const kpis = calculateSalesKPI(data);

  const topOutlet = getTopOutlet(
    data.outletSales
  );

  const lowOutlet = getLowOutlet(
    data.outletSales
  );

  const topCity =
    topOutlet.city || topOutlet.name;

  const lowCity =
    lowOutlet.city || lowOutlet.name;

  return {
    overallPerformance:
      kpis.targetPercentage >= 100
        ? "Sales performance is meeting or exceeding the defined business target."
        : `Sales performance requires improvement, with only ${kpis.targetPercentage}% of the target currently achieved.`,

    keyFinding: `${topCity} is the strongest performing city with ₹${Math.round(
      topOutlet.sales
    ).toLocaleString("en-IN")} in sales revenue.`,

    biggestRisk:
      lowOutlet.name !== topOutlet.name
        ? `${lowCity} is the lowest-performing location and requires immediate performance review.`
        : "No major outlet performance gap was detected.",

    biggestOpportunity: `Successful sales strategies from ${topCity} can be analyzed and adapted for lower-performing cities.`,

    managementRecommendation:
      "Prioritize low-performing cities, increase transaction activity, review local product demand, and replicate successful practices from top-performing outlets.",
  };
};


// ==========================================
// GEMINI AI ANALYSIS
// ONLY CALLED WHEN DATA CHANGES
// ==========================================

const getGeminiInsights = async (
  data: SalesInput
): Promise<SalesInsight[]> => {

  const kpis = calculateSalesKPI(data);

  const topOutlet = getTopOutlet(
    data.outletSales
  );

  const lowOutlet = getLowOutlet(
    data.outletSales
  );

  const prompt = `
You are an expert AI Retail Sales Intelligence Analyst for a franchise management company.

Your job is to analyze sales data and provide SPECIFIC, CITY-WISE business intelligence.

IMPORTANT:
This is an AI business analysis system. Your response must be highly specific and actionable.

Analyze the following franchise sales data.

==============================
OVERALL KPI
==============================

Total Revenue: ₹${kpis.totalSales}

Total Orders: ${kpis.totalOrders}

Average Order Value: ₹${kpis.averageOrderValue}

Target Achievement: ${kpis.targetPercentage}%

Sales Target: ₹${kpis.target}


==============================
TOP PERFORMING OUTLET
==============================

${JSON.stringify(topOutlet)}


==============================
LOWEST PERFORMING OUTLET
==============================

${JSON.stringify(lowOutlet)}


==============================
CITY / OUTLET PERFORMANCE DATA
==============================

${JSON.stringify(data.outletSales, null, 2)}


==============================
SALES CHANNEL DATA
==============================

${JSON.stringify(data.channelData, null, 2)}


YOUR TASK:

Identify the most important business situations from the data.

Focus on:

1. Specific low-performing cities
2. Revenue gaps between cities
3. Low transaction activity
4. Revenue concentration risk
5. High-performing cities and achievements
6. Growth opportunities

For every insight clearly explain:

- Which city is affected
- Which outlet is affected
- What exactly is the issue
- What data pattern caused this conclusion
- What is the likely business impact
- What management should do
- What result is expected

DO NOT give generic advice like:
"Improve marketing"
"Increase sales"
"Focus on customers"

Instead give specific actionable recommendations.

Example:

BAD:
"Patna outlet has low sales. Improve marketing."

GOOD:
"Patna outlet generated ₹600 compared to the network average. The outlet also recorded only one transaction, indicating low transaction activity. Management should review local demand, product availability, and customer acquisition campaigns. A weekly transaction target should be introduced."

Return ONLY valid JSON.

Return exactly 3 insights.

Use this exact structure:

[
  {
    "id": "ai-insight-1",

    "type": "critical",

    "priority": "high",

    "category": "Performance",

    "city": "City name",

    "outlet": "Outlet name",

    "title": "Short specific title",

    "issue": "Clearly explain exactly what problem or achievement exists using the available data.",

    "rootCause": "Explain the likely cause based only on the available data. Do not invent facts.",

    "businessImpact": "Explain how this affects revenue, growth, risk, or operations.",

    "recommendation": "Give a specific actionable management recommendation.",

    "expectedImpact": "Explain the expected positive business outcome."
  }
]

Allowed values:

type:
critical
warning
info
success

priority:
high
medium
low

category:
Revenue
Performance
Risk
Opportunity
Achievement

RULES:

- Exactly 3 insights.
- Use actual city and outlet names from the data.
- Do not invent cities or outlets.
- Use only provided data.
- Make each insight different.
- At least one insight must identify a problem.
- At least one insight must identify an opportunity or achievement.
- No markdown.
- No explanation outside JSON.
`;

  const response =
    await gemini.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

  const text = response.text || "";

  const cleanText = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const parsedData = JSON.parse(cleanText);

  if (!Array.isArray(parsedData)) {
    throw new Error(
      "Gemini returned invalid insight format"
    );
  }

  return parsedData as SalesInsight[];
};


// ==========================================
// MAIN SALES AGENT
// ==========================================

export const analyzeSales = async (
  data: SalesInput,
  period: string = "All Data"
): Promise<SalesAnalysis> => {

  // ==========================================
  // 1. FREE DATA CALCULATIONS
  // ==========================================

  const kpis = calculateSalesKPI(data);

  const topOutlet = getTopOutlet(
    data.outletSales
  );

  const lowOutlet = getLowOutlet(
    data.outletSales
  );

  const outletRanking = getOutletRanking(
    data.outletSales
  );

  const alerts = generateSalesAlerts(data);


  // ==========================================
  // 2. RULE-BASED DETAILED INSIGHTS
  // ALWAYS AVAILABLE
  // ==========================================

  const ruleBasedInsights =
    generateSalesInsights(data);


  // ==========================================
  // 3. EXECUTIVE SUMMARY
  // FREE - NO GEMINI CALL
  // ==========================================

  const executiveSummary =
    generateExecutiveSummary(data);


  // ==========================================
  // 4. CREATE DATA HASH
  // ==========================================

  const dataHash = createDataHash(data);


  // ==========================================
  // 5. CHECK AI CACHE
  // ==========================================

  const cachedAnalysis =
    await prisma.salesAnalysis.findUnique({
      where: {
        period_dataHash: {
          period,
          dataHash,
        },
      },
    });


  let insights: SalesInsight[];


  // ==========================================
  // 6. USE CACHED AI RESULT
  // ==========================================

  if (cachedAnalysis) {

    console.log(
      "✅ Using cached AI analysis - Gemini not called"
    );

    const cachedInsights =
      cachedAnalysis.insights as unknown as SalesInsight[];

    // Combine rule-based analysis with AI analysis
    insights = [
      ...ruleBasedInsights,
      ...cachedInsights,
    ];

  } else {

    console.log(
      "🤖 New data detected - Calling Gemini AI"
    );

    try {

      // ======================================
      // CALL GEMINI
      // ======================================

      const aiInsights =
        await getGeminiInsights(data);


      // ======================================
      // SAVE ONLY AI INSIGHTS TO CACHE
      // ======================================

      await prisma.salesAnalysis.create({
        data: {
          period,
          insights:
            aiInsights as unknown as any,
          dataHash,
        },
      });


      console.log(
        "💾 AI analysis saved to database"
      );


      // ======================================
      // COMBINE FREE + AI ANALYSIS
      // ======================================

      insights = [
        ...ruleBasedInsights,
        ...aiInsights,
      ];

    } catch (error) {

      console.error(
        "Gemini AI failed. Using rule-based analysis:",
        error
      );

      insights = ruleBasedInsights;
    }
  }


  // ==========================================
  // 7. RETURN COMPLETE SALES INTELLIGENCE
  // ==========================================

  return {
    kpis,

    salesTrend:
      data.salesData,

    channels:
      data.channelData,

    outletRanking,

    topOutlet,

    lowOutlet,

    alerts,

    insights,

    executiveSummary,
  };
};