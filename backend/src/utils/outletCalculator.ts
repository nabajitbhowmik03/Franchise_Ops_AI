import {
  OutletData,
  OutletAlert,
  Recommendation,
} from "../types/outlet.types";

export const calculateHealthScore = (
  outlet: Partial<OutletData>
): number => {
  // Available metrics only
  const scores: number[] = [];

  // Revenue
  if (outlet.revenue !== undefined && outlet.revenue > 0) {
    scores.push(100);
  }

  // Growth
  if (outlet.growth !== undefined) {
    const growthScore = Math.min(
      Math.max(outlet.growth, 0) * 5,
      100
    );

    scores.push(growthScore);
  }

  // Customer rating
  // Only use it when actual data exists
  if (
    outlet.customerRating !== undefined &&
    outlet.customerRating > 0
  ) {
    scores.push((outlet.customerRating / 5) * 100);
  }

  // Staff performance
  if (
    outlet.staffPerformance !== undefined &&
    outlet.staffPerformance > 0
  ) {
    scores.push(
      Math.min(outlet.staffPerformance, 100)
    );
  }

  // Inventory score
  if (
    outlet.inventoryScore !== undefined &&
    outlet.inventoryScore > 0
  ) {
    scores.push(
      Math.min(outlet.inventoryScore, 100)
    );
  }

  if (scores.length === 0) {
    return 0;
  }

  const total = scores.reduce(
    (sum, score) => sum + score,
    0
  );

  return Math.round(total / scores.length);
};

export const getPerformanceStatus = (healthScore: number) => {
  if (healthScore >= 85) return "Excellent";
  if (healthScore >= 70) return "Good";
  if (healthScore >= 50) return "Average";
  return "Poor";
};

export const generateAlerts = (
  outlet: Partial<OutletData>
): OutletAlert[] => {
  const alerts: OutletAlert[] = [];

  if (
    outlet.growth !== undefined &&
    outlet.growth < 0
  ) {
    alerts.push({
      type: "critical",
      title: "Negative Growth",
      message: "Outlet revenue growth is declining.",
    });
  }

  // Only alert if customer rating actually exists
  if (
    outlet.customerRating !== undefined &&
    outlet.customerRating > 0 &&
    outlet.customerRating < 3.5
  ) {
    alerts.push({
      type: "warning",
      title: "Low Customer Rating",
      message: "Customer satisfaction needs improvement.",
    });
  }

  if (
    outlet.inventoryScore !== undefined &&
    outlet.inventoryScore < 50
  ) {
    alerts.push({
      type: "warning",
      title: "Low Inventory Health",
      message: "Some inventory items are below their reorder level.",
    });
  }

  return alerts;
};

export const generateRecommendations = (
  outlet: Partial<OutletData>
): Recommendation[] => {
  const recommendations: Recommendation[] = [];

  if (
    outlet.growth !== undefined &&
    outlet.growth < 0
  ) {
    recommendations.push({
      title: "Improve Sales Strategy",
      description: "Review promotions and local marketing.",
      priority: "high",
    });
  }

  if (
    outlet.staffPerformance !== undefined &&
    outlet.staffPerformance > 0 &&
    outlet.staffPerformance < 60
  ) {
    recommendations.push({
      title: "Staff Training",
      description: "Provide training to improve performance.",
      priority: "medium",
    });
  }

  if (
    outlet.inventoryScore !== undefined &&
    outlet.inventoryScore < 50
  ) {
    recommendations.push({
      title: "Improve Inventory Management",
      description: "Review low-stock items and reorder levels.",
      priority: "high",
    });
  }

  return recommendations;
};