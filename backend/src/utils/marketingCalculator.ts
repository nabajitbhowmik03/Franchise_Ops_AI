import {
  CampaignInput,
  CampaignAnalysis,
  MarketingSummary,
} from "../types/marketing.types";

export const calculateROI = (
  revenue: number,
  cost: number
): number => {
  if (cost === 0) return 0;

  return Number(
    (((revenue - cost) / cost) * 100).toFixed(2)
  );
};

export const analyzeCampaigns = (
  campaigns: CampaignInput[]
): CampaignAnalysis[] => {
  return campaigns.map((campaign) => ({
    ...campaign,
    roi: calculateROI(
      campaign.revenue,
      campaign.cost
    ),
  }));
};

export const calculateMarketingSummary = (
  campaigns: CampaignAnalysis[]
): MarketingSummary => {
  if (campaigns.length === 0) {
    return {
      totalRevenue: 0,
      totalCost: 0,
      overallROI: 0,
      averageCTR: 0,
      averageConversion: 0,
      averageEngagement: 0,
    };
  }

  const totalRevenue = campaigns.reduce(
    (sum, campaign) =>
      sum + campaign.revenue,
    0
  );

  const totalCost = campaigns.reduce(
    (sum, campaign) =>
      sum + campaign.cost,
    0
  );

  const averageCTR =
    campaigns.reduce(
      (sum, campaign) =>
        sum + campaign.ctr,
      0
    ) / campaigns.length;

  const averageConversion =
    campaigns.reduce(
      (sum, campaign) =>
        sum + campaign.conversion,
      0
    ) / campaigns.length;

  const averageEngagement =
    campaigns.reduce(
      (sum, campaign) =>
        sum + campaign.engagement,
      0
    ) / campaigns.length;

  return {
    totalRevenue,
    totalCost,
    overallROI: calculateROI(
      totalRevenue,
      totalCost
    ),
    averageCTR: Number(
      averageCTR.toFixed(2)
    ),
    averageConversion: Number(
      averageConversion.toFixed(2)
    ),
    averageEngagement: Number(
      averageEngagement.toFixed(2)
    ),
  };
};

export const getTopCampaign = (
  campaigns: CampaignAnalysis[]
): CampaignAnalysis | null => {
  if (campaigns.length === 0) return null;

  return [...campaigns].sort(
    (a, b) => b.roi - a.roi
  )[0];
};

export const getLowPerformingCampaign = (
  campaigns: CampaignAnalysis[]
): CampaignAnalysis | null => {
  if (campaigns.length === 0) return null;

  return [...campaigns].sort(
    (a, b) => a.roi - b.roi
  )[0];
};