import {
  StaffMember,
  StaffAlert,
  StaffRecommendation,
} from "../types/staff.types";


// ============================================================
// PERFORMANCE STATUS
// ============================================================

export const getPerformanceStatus = (
  staff: StaffMember
): "Excellent" | "Good" | "Needs Improvement" => {

  if (staff.performance >= 85) {
    return "Excellent";
  }

  if (staff.performance >= 60) {
    return "Good";
  }

  return "Needs Improvement";
};


// ============================================================
// STAFF ALERTS
// ============================================================

export const generateStaffAlerts = (
  staff: StaffMember
): StaffAlert[] => {

  const alerts: StaffAlert[] = [];

  // Low performance
  if (staff.performance < 60) {

    alerts.push({
      type: "critical",
      title: "Low Staff Performance",

      message:
        `${staff.name} has a performance score of ` +
        `${staff.performance}% at ${staff.outletName}.`,

      staffId: staff.id,
      staffName: staff.name,

      outletId: staff.outletId,
      outletName: staff.outletName,

      metric: "performance",
      value: staff.performance,
      threshold: 60,
    });
  }

  // Low attendance
  if (staff.attendance < 75) {

    alerts.push({
      type: "warning",
      title: "Low Attendance",

      message:
        `${staff.name} has ${staff.attendance}% attendance ` +
        `at ${staff.outletName}.`,

      staffId: staff.id,
      staffName: staff.name,

      outletId: staff.outletId,
      outletName: staff.outletName,

      metric: "attendance",
      value: staff.attendance,
      threshold: 75,
    });
  }

  // High overtime
  if (staff.overtimeHours > 20) {

    alerts.push({
      type: "warning",
      title: "High Overtime",

      message:
        `${staff.name} has recorded ` +
        `${staff.overtimeHours} overtime hours ` +
        `at ${staff.outletName}.`,

      staffId: staff.id,
      staffName: staff.name,

      outletId: staff.outletId,
      outletName: staff.outletName,

      metric: "overtimeHours",
      value: staff.overtimeHours,
      threshold: 20,
    });
  }

  // Absent staff
  if (staff.status === "Absent") {

    alerts.push({
      type: "critical",
      title: "Staff Absent",

      message:
        `${staff.name} is currently absent ` +
        `from ${staff.outletName}.`,

      staffId: staff.id,
      staffName: staff.name,

      outletId: staff.outletId,
      outletName: staff.outletName,

      metric: "status",
    });
  }

  return alerts;
};


// ============================================================
// STAFF RECOMMENDATIONS
// ============================================================

export const generateStaffRecommendations = (
  staff: StaffMember
): StaffRecommendation[] => {

  const recommendations: StaffRecommendation[] = [];

  const performanceStatus =
    getPerformanceStatus(staff);


  // Performance improvement
  if (
    performanceStatus ===
    "Needs Improvement"
  ) {

    recommendations.push({
      title: "Performance Improvement",

      description:
        `Review ${staff.name}'s workload and provide ` +
        `targeted training or operational support at ` +
        `${staff.outletName}.`,

      priority: "high",

      staffId: staff.id,
      staffName: staff.name,

      outletId: staff.outletId,
      outletName: staff.outletName,
    });
  }


  // Attendance
  if (staff.attendance < 75) {

    recommendations.push({
      title: "Review Attendance",

      description:
        `Review the attendance pattern of ${staff.name} ` +
        `and discuss possible scheduling or attendance issues ` +
        `at ${staff.outletName}.`,

      priority: "medium",

      staffId: staff.id,
      staffName: staff.name,

      outletId: staff.outletId,
      outletName: staff.outletName,
    });
  }


  // Overtime
  if (staff.overtimeHours > 20) {

    recommendations.push({
      title: "Reduce Overtime",

      description:
        `Review workload and shift allocation for ` +
        `${staff.name} to reduce excessive overtime at ` +
        `${staff.outletName}.`,

      priority: "medium",

      staffId: staff.id,
      staffName: staff.name,

      outletId: staff.outletId,
      outletName: staff.outletName,
    });
  }


  // Positive performance
  if (
    staff.performance >= 85 &&
    staff.attendance >= 90
  ) {

    recommendations.push({
      title: "Recognize High Performer",

      description:
        `${staff.name} shows strong performance and attendance ` +
        `at ${staff.outletName}. Consider recognizing the employee ` +
        `and sharing successful working practices.`,

      priority: "low",

      staffId: staff.id,
      staffName: staff.name,

      outletId: staff.outletId,
      outletName: staff.outletName,
    });
  }


  return recommendations;
};