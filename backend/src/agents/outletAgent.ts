import {
  OutletData,
  OutletAnalysis,
} from "../types/outlet.types";

import {
  calculateHealthScore,
  getPerformanceStatus,
  generateAlerts,
  generateRecommendations,
} from "../utils/outletCalculator";

export const analyzeOutlet = (
  outlet: OutletData
): OutletAnalysis => {

  // 1. Calculate health score
  const healthScore = calculateHealthScore(outlet);

  // 2. Find performance status
  const performanceStatus = getPerformanceStatus(healthScore);

  // 3. Generate alerts
  const alerts = generateAlerts(outlet);

  // 4. Generate recommendations
  const recommendations = generateRecommendations(outlet);

  // 5. Simple revenue forecast
  const forecastRevenue =
    outlet.revenue + (outlet.revenue * outlet.growth) / 100;

  // Return complete analysis
  return {
    outlet: {
      ...outlet,
      healthScore,
    },
    alerts,
    recommendations,
    forecastRevenue: Math.round(forecastRevenue),
    performanceStatus,
  };
};