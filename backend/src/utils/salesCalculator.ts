import {
  SalesInput,
  SalesKPI,
  OutletSales,
  SalesAlert,
  SalesInsight,
} from "../types/sales.types";

// ==========================================
// CALCULATE SALES KPIs
// ==========================================

export const calculateSalesKPI = (
  data: SalesInput
): SalesKPI => {
  const totalSales = data.salesData.reduce(
    (sum, item) => sum + item.sales,
    0
  );

  const totalOrders = data.salesData.reduce(
    (sum, item) => sum + item.orders,
    0
  );

  const averageOrderValue =
    totalOrders > 0
      ? Math.round(totalSales / totalOrders)
      : 0;

  const targetPercentage =
    data.target > 0
      ? Math.round((totalSales / data.target) * 100)
      : 0;

  return {
    totalSales: Math.round(totalSales),
    totalOrders,
    averageOrderValue,
    target: Math.round(data.target),
    targetPercentage,
  };
};


// ==========================================
// TOP OUTLET
// ==========================================

export const getTopOutlet = (
  outlets: OutletSales[]
): OutletSales => {
  if (!outlets.length) {
    return {
      name: "No Data",
      sales: 0,
      orders: 0,
    };
  }

  return [...outlets].sort(
    (a, b) => b.sales - a.sales
  )[0];
};


// ==========================================
// LOWEST OUTLET
// ==========================================

export const getLowOutlet = (
  outlets: OutletSales[]
): OutletSales => {
  if (!outlets.length) {
    return {
      name: "No Data",
      sales: 0,
      orders: 0,
    };
  }

  return [...outlets].sort(
    (a, b) => a.sales - b.sales
  )[0];
};


// ==========================================
// OUTLET RANKING
// ==========================================

export const getOutletRanking = (
  outlets: OutletSales[]
): OutletSales[] => {
  return [...outlets].sort(
    (a, b) => b.sales - a.sales
  );
};


// ==========================================
// GENERATE SALES ALERTS
// RULE-BASED — NO GEMINI CALL REQUIRED
// ==========================================

export const generateSalesAlerts = (
  data: SalesInput
): SalesAlert[] => {
  const alerts: SalesAlert[] = [];

  if (!data.outletSales.length) {
    return [
      {
        type: "critical",
        title: "No Sales Data Available",
        message:
          "No sales records were found for the selected period.",
      },
    ];
  }

  const kpis = calculateSalesKPI(data);
  const ranking = getOutletRanking(data.outletSales);
  const topOutlet = ranking[0];
  const lowOutlet = ranking[ranking.length - 1];

  const averageOutletRevenue =
    kpis.totalSales / data.outletSales.length;

  // Target performance
  if (kpis.targetPercentage < 80) {
    alerts.push({
      type: "critical",
      title: "Sales Target Significantly Behind",
      message: `Overall sales achievement is ${kpis.targetPercentage}%, which is significantly below the defined business target.`,
    });
  } else if (kpis.targetPercentage < 100) {
    alerts.push({
      type: "warning",
      title: "Sales Target Gap Detected",
      message: `The business is currently at ${kpis.targetPercentage}% of its sales target and requires additional revenue generation.`,
    });
  }

  // Low-performing outlets
  const weakOutlets = ranking.filter(
    (outlet) =>
      outlet.sales < averageOutletRevenue * 0.6
  );

  if (weakOutlets.length > 0) {
    const cities = weakOutlets
      .slice(0, 3)
      .map(
        (outlet) =>
          outlet.city || outlet.name
      )
      .join(", ");

    alerts.push({
      type: "warning",
      title: "Low Performing Cities Identified",
      message: `${cities} are generating significantly below the network average and require performance review.`,
    });
  }

  // Large performance gap
  if (
    topOutlet.sales > 0 &&
    lowOutlet.sales > 0
  ) {
    const gapPercentage = Math.round(
      ((topOutlet.sales - lowOutlet.sales) /
        topOutlet.sales) *
        100
    );

    if (gapPercentage >= 50) {
      alerts.push({
        type: "warning",
        title: "Large Outlet Performance Gap",
        message: `${lowOutlet.city || lowOutlet.name} is ${gapPercentage}% behind the best-performing outlet, ${topOutlet.city || topOutlet.name}.`,
      });
    }
  }

  // Low transaction activity
  const lowOrderOutlets = ranking.filter(
    (outlet) => outlet.orders <= 1
  );

  if (lowOrderOutlets.length >= 2) {
    alerts.push({
      type: "info",
      title: "Low Transaction Activity",
      message: `${lowOrderOutlets.length} outlets have only one or fewer recorded transactions, indicating possible low customer footfall or limited sales activity.`,
    });
  }

  return alerts;
};


// ==========================================
// GENERATE DETAILED DATA-BASED INSIGHTS
// RULE-BASED FIRST
// GEMINI CAN ENHANCE THESE LATER
// ==========================================

export const generateSalesInsights = (
  data: SalesInput
): SalesInsight[] => {
  const insights: SalesInsight[] = [];

  if (!data.outletSales.length) {
    return insights;
  }

  const kpis = calculateSalesKPI(data);
  const ranking = getOutletRanking(data.outletSales);

  const topOutlet = ranking[0];
  const lowOutlet =
    ranking[ranking.length - 1];

  const averageOutletRevenue =
    kpis.totalSales / ranking.length;

  const getCity = (
    outlet: OutletSales
  ) =>
    outlet.city ||
    outlet.name ||
    "Unknown City";


  // ==========================================
  // 1. TOP PERFORMER / ACHIEVEMENT
  // ==========================================

  insights.push({
    id: "top-performer",

    type: "success",

    priority: "medium",

    category: "Achievement",

    city: getCity(topOutlet),

    outlet: topOutlet.name,

    title: "Highest Performing Outlet Identified",

    issue:
      "This outlet is currently the strongest revenue contributor in the selected sales data.",

    rootCause:
      "Higher revenue generation compared with other outlets, potentially supported by stronger customer demand, product mix, location, or high-value transactions.",

    businessImpact: `${getCity(
      topOutlet
    )} generated ₹${Math.round(
      topOutlet.sales
    ).toLocaleString(
      "en-IN"
    )} in revenue and should be used as a benchmark for other locations.`,

    recommendation:
      "Analyze the successful product categories, pricing, customer profile, and sales strategy of this outlet and replicate suitable practices in similar cities.",

    expectedImpact:
      "Improved sales performance across comparable outlets by applying proven successful strategies.",
  });


  // ==========================================
  // 2. LOW PERFORMING OUTLET
  // ==========================================

  if (lowOutlet.name !== topOutlet.name) {
    const gapFromAverage = Math.round(
      ((averageOutletRevenue - lowOutlet.sales) /
        averageOutletRevenue) *
        100
    );

    insights.push({
      id: "low-performer",

      type: "critical",

      priority: "high",

      category: "Performance",

      city: getCity(lowOutlet),

      outlet: lowOutlet.name,

      title: "Low Sales Performance Requires Attention",

      issue: `${getCity(
        lowOutlet
      )} generated only ₹${Math.round(
        lowOutlet.sales
      ).toLocaleString(
        "en-IN"
      )}, making it the lowest-performing outlet in the network.`,

      rootCause:
        "Possible causes include low customer footfall, weak local demand, unsuitable product mix, insufficient marketing activity, or low transaction frequency.",

      businessImpact:
        gapFromAverage > 0
          ? `Revenue is approximately ${gapFromAverage}% below the average outlet performance, reducing overall franchise growth potential.`
          : "The outlet is performing below the expected network benchmark.",

      recommendation:
        "Review local customer demand, product availability, pricing, inventory mix, and marketing campaigns. Create a targeted city-level sales improvement plan and monitor results weekly.",

      expectedImpact:
        "Higher transaction volume, improved local customer engagement, and movement toward the network average revenue level.",
    });
  }


  // ==========================================
  // 3. TARGET PERFORMANCE
  // ==========================================

  if (kpis.targetPercentage < 100) {
    insights.push({
      id: "target-gap",

      type:
        kpis.targetPercentage < 80
          ? "critical"
          : "warning",

      priority: "high",

      category: "Revenue",

      city: "Network Wide",

      outlet: "All Outlets",

      title: "Overall Sales Target Gap",

      issue: `The franchise network has achieved only ${kpis.targetPercentage}% of its defined sales target.`,

      rootCause:
        "Revenue generation across the outlet network is not sufficient to meet the expected business target for the selected period.",

      businessImpact: `There is a remaining revenue gap of ₹${Math.max(
        0,
        kpis.target - kpis.totalSales
      ).toLocaleString("en-IN")}.`,

      recommendation:
        "Prioritize underperforming cities, increase targeted promotions, improve high-demand product availability, and replicate successful strategies from top-performing outlets.",

      expectedImpact:
        "Improved revenue contribution from weak locations and better probability of achieving the overall sales target.",
    });
  }


  // ==========================================
  // 4. LOW TRANSACTION ACTIVITY
  // ==========================================

  const lowTransactionOutlets =
    ranking.filter(
      (outlet) => outlet.orders <= 1
    );

  if (lowTransactionOutlets.length > 0) {
    const affectedCities =
      lowTransactionOutlets
        .slice(0, 5)
        .map(getCity)
        .join(", ");

    insights.push({
      id: "low-transactions",

      type: "warning",

      priority: "medium",

      category: "Risk",

      city: affectedCities,

      outlet: "Multiple Outlets",

      title: "Low Transaction Activity Detected",

      issue: `${lowTransactionOutlets.length} outlet(s) recorded one or fewer transactions in the selected data.`,

      rootCause:
        "The low transaction count may indicate weak customer footfall, limited market awareness, poor product demand, or insufficient local promotions.",

      businessImpact:
        "Low transaction frequency creates unstable revenue and increases dependency on occasional high-value purchases.",

      recommendation:
        "Introduce local customer acquisition campaigns, loyalty offers, targeted promotions, and regular monitoring of daily transaction volume.",

      expectedImpact:
        "More stable sales performance through increased customer visits and higher transaction frequency.",
    });
  }


  // ==========================================
  // 5. REVENUE DEPENDENCY RISK
  // ==========================================

  const topContribution =
    kpis.totalSales > 0
      ? (topOutlet.sales / kpis.totalSales) * 100
      : 0;

  if (topContribution >= 20) {
    insights.push({
      id: "revenue-dependency",

      type: "warning",

      priority: "medium",

      category: "Risk",

      city: getCity(topOutlet),

      outlet: topOutlet.name,

      title: "Revenue Concentration Risk",

      issue: `${getCity(
        topOutlet
      )} contributes approximately ${Math.round(
        topContribution
      )}% of the total network revenue.`,

      rootCause:
        "A large proportion of sales is concentrated in one outlet while several other locations generate comparatively lower revenue.",

      businessImpact:
        "The overall business becomes more vulnerable if the top-performing outlet experiences a decline in demand or operational disruption.",

      recommendation:
        "Reduce dependency by improving revenue contribution from mid-performing and low-performing cities through localized sales strategies.",

      expectedImpact:
        "A more balanced revenue distribution and lower dependency on individual outlets.",
    });
  }


  // ==========================================
  // 6. SALES CHANNEL OPPORTUNITY
  // ==========================================

  if (data.channelData.length > 0) {
    const topChannel = [
      ...data.channelData,
    ].sort(
      (a, b) => b.value - a.value
    )[0];

    insights.push({
      id: "channel-opportunity",

      type: "info",

      priority: "low",

      category: "Opportunity",

      city: "Network Wide",

      outlet: "All Outlets",

      title: "Leading Sales Channel Opportunity",

      issue: `${topChannel.name} currently contributes ${topChannel.value}% of total recorded sales.`,

      rootCause:
        "Customer purchasing behavior and outlet format performance are currently stronger in this store category.",

      businessImpact:
        "The strongest channel represents an opportunity to identify successful operational patterns and revenue drivers.",

      recommendation:
        `Analyze successful practices in ${topChannel.name} locations and evaluate whether selected strategies can be adapted for weaker store formats.`,

      expectedImpact:
        "Better channel performance and more informed expansion or investment decisions.",
    });
  }


  return insights;
};