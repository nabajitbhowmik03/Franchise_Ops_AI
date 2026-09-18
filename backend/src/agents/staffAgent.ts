import crypto from "crypto";

import {
  StaffMember,
  StaffAnalysis,
  StaffAIInsight,
} from "../types/staff.types";

import { PrismaClient } from "../generated/prisma/client";
import { gemini } from "../config/gemini";

import {
  getPerformanceStatus,
  generateStaffAlerts,
  generateStaffRecommendations,
} from "../utils/staffCalculator";

const prisma = new PrismaClient();


// ============================================================
// CREATE DATA HASH
// ============================================================

const createDataHash = (staff: StaffMember): string => {
  const data = {
    id: staff.id,
    name: staff.name,
    role: staff.role,
    department: staff.department,
    outletId: staff.outletId,
    outletName: staff.outletName,
    region: staff.region,
    attendance: staff.attendance,
    performance: staff.performance,
    overtimeHours: staff.overtimeHours,
    status: staff.status,
  };

  return crypto
    .createHash("sha256")
    .update(JSON.stringify(data))
    .digest("hex");
};


// ============================================================
// GEMINI AI ANALYSIS
// ============================================================

const getGeminiStaffInsights = async (
  staff: StaffMember,
  alerts: ReturnType<typeof generateStaffAlerts>,
  recommendations: ReturnType<typeof generateStaffRecommendations>
): Promise<StaffAIInsight[]> => {

  const performanceStatus = getPerformanceStatus(staff);

  const prompt = `
You are an AI Workforce Intelligence Analyst
for a professional franchise management system.

Analyze ONLY the following staff data.

STAFF DATA:
${JSON.stringify(staff, null, 2)}

PERFORMANCE STATUS:
${performanceStatus}

RULE-BASED ALERTS:
${JSON.stringify(alerts, null, 2)}

RULE-BASED RECOMMENDATIONS:
${JSON.stringify(recommendations, null, 2)}

Identify meaningful workforce insights such as:

1. Performance problems
2. Attendance problems
3. Overtime risks
4. Staff achievements
5. Workforce opportunities
6. Management actions

IMPORTANT:

- Use the actual staff name.
- Use the actual outlet name.
- Use the actual region.
- Do NOT invent information.
- Do NOT assume personal, medical, family, or private reasons.
- If the cause cannot be determined, clearly say so.
- Use the available numbers.
- Recommendations must be practical.
- Do not give generic advice.
- Return exactly 2 insights.
- If there is no serious problem, include an achievement or opportunity.

Return ONLY valid JSON.

Format:

[
  {
    "id": "staff-ai-insight-1",
    "type": "critical",
    "priority": "high",
    "category": "Performance",
    "outletId": 1,
    "outletName": "Actual outlet name",
    "region": "Actual region",
    "staffId": 1,
    "staffName": "Actual staff name",
    "title": "Short specific title",
    "issue": "Specific issue or achievement based on the data",
    "rootCause": "What the available data suggests",
    "businessImpact": "Possible operational impact",
    "recommendation": "Specific management action",
    "expectedImpact": "Expected operational improvement"
  }
]

Allowed type:
critical | warning | info | success

Allowed priority:
high | medium | low

Allowed category:
Performance | Attendance | Overtime | Risk | Opportunity | Achievement
`;

  const response = await gemini.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: prompt,
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error("Gemini returned empty response");
  }

  const cleanText = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const parsed = JSON.parse(cleanText);

  if (!Array.isArray(parsed)) {
    throw new Error("Invalid Gemini staff insight format");
  }

  return parsed as StaffAIInsight[];
};


// ============================================================
// MAIN STAFF AGENT
// ============================================================

export const analyzeStaff = async (
  staff: StaffMember
): Promise<StaffAnalysis> => {

  // ==========================================================
  // 1. RULE-BASED ANALYSIS
  // ==========================================================

  const performanceStatus = getPerformanceStatus(staff);

  const alerts = generateStaffAlerts(staff);

  const recommendations =
    generateStaffRecommendations(staff);


  // ==========================================================
  // 2. CREATE DATA HASH
  // ==========================================================

  const dataHash = createDataHash(staff);

  let aiInsights: StaffAIInsight[] = [];


  try {

    // ========================================================
    // 3. CHECK DATABASE CACHE
    // ========================================================

    const cachedAnalysis =
      await prisma.staffAnalysis.findUnique({
        where: {
          dataHash,
        },
      });


    // ========================================================
    // 4. USE CACHED AI RESULT
    // ========================================================

    if (cachedAnalysis) {

      console.log(
        `♻️ Using cached Staff AI analysis: ${staff.name}`
      );

      aiInsights =
        cachedAnalysis.aiInsights as unknown as StaffAIInsight[];

    } else {

      // ======================================================
      // 5. CALL GEMINI
      // ======================================================

      console.log(
        `🤖 Generating new Staff AI analysis: ${staff.name}`
      );

      aiInsights =
        await getGeminiStaffInsights(
          staff,
          alerts,
          recommendations
        );


      // ======================================================
      // 6. SAVE AI ANALYSIS
      // ======================================================

      await prisma.staffAnalysis.create({
        data: {
          performanceScore: staff.performance,

          status: performanceStatus,

          recommendation:
            recommendations[0]?.description ||
            "Continue monitoring staff performance.",

          aiInsights: aiInsights as any,

          dataHash,

          generatedAt: new Date(),

          staffId: staff.id,
        },
      });

      console.log(
        `💾 Staff AI analysis saved: ${staff.name}`
      );
    }

  } catch (error) {

    // ========================================================
    // 7. SAFE FALLBACK
    // ========================================================

    console.error(
      `⚠️ Staff AI analysis failed for ${staff.name}:`,
      error
    );

    // Rule-based analysis still works
    aiInsights = [];
  }


  // ==========================================================
  // 8. RETURN COMPLETE ANALYSIS
  // ==========================================================

  return {
    staff,
    performanceStatus,
    alerts,
    recommendations,
    aiInsights,
  };
};