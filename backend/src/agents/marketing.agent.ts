import {
  CampaignInput,
  MarketingAnalysis,
} from "../types/marketing.types";

import {
  analyzeCampaigns,
  calculateMarketingSummary,
  getTopCampaign,
  getLowPerformingCampaign,
} from "../utils/marketingCalculator";

export const runMarketingAgent = (
  campaigns: CampaignInput[]
): MarketingAnalysis => {
  
  // 1. Analyze all campaigns
  const analyzedCampaigns =
    analyzeCampaigns(campaigns);

  // 2. Calculate overall summary
  const summary =
    calculateMarketingSummary(
      analyzedCampaigns
    );

  // 3. Find best campaign
  const topCampaign =
    getTopCampaign(analyzedCampaigns);

  // 4. Find lowest performing campaign
  const lowPerformingCampaign =
    getLowPerformingCampaign(
      analyzedCampaigns
    );

  // 5. Return complete analysis
  return {
    summary,
    campaigns: analyzedCampaigns,
    topCampaign,
    lowPerformingCampaign,
  };
};