export interface CampaignInput {
  name: string;
  revenue: number;
  cost: number;
  ctr: number;
  conversion: number;
  engagement: number;
}

export interface CampaignAnalysis extends CampaignInput {
  roi: number;
}

export interface MarketingSummary {
  totalRevenue: number;
  totalCost: number;
  overallROI: number;
  averageCTR: number;
  averageConversion: number;
  averageEngagement: number;
}

export interface MarketingAnalysis {
  summary: MarketingSummary;
  campaigns: CampaignAnalysis[];
  topCampaign: CampaignAnalysis | null;
  lowPerformingCampaign: CampaignAnalysis | null;
}