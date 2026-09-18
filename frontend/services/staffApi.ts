export interface StaffMember {
  id: number;
  name: string;
  role: string;
  department: string;
  attendance: number;
  performance: number;
  overtimeHours: number;
  status?: "Active" | "On Leave" | "Absent";
}

export interface StaffAlert {
  type: "critical" | "warning" | "info";
  title: string;
  message: string;
  staffId: number;
}

export interface StaffRecommendation {
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  staffId: number;
}

export interface StaffAnalysis {
  staff: StaffMember;
  performanceStatus: "Excellent" | "Good" | "Needs Improvement";
  alerts: StaffAlert[];
  recommendations: StaffRecommendation[];
}

export const getStaffAnalysis = async (): Promise<StaffAnalysis[]> => {
  const response = await fetch(
    "http://localhost:5000/api/staff/analyze",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to fetch staff analysis"
    );
  }

  return result.data;
};