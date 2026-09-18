import { CampaignInput } from "../types/marketing.types";

export const getMarketingCampaigns =
  async (): Promise<CampaignInput[]> => {
    return [
      {
        name: "Summer Mega Sale",
        revenue: 1850000,
        cost: 420000,
        ctr: 8.4,
        conversion: 6.2,
        engagement: 9.1,
      },
      {
        name: "Weekend Combo Offer",
        revenue: 980000,
        cost: 280000,
        ctr: 7.1,
        conversion: 5.4,
        engagement: 8.2,
      },
      {
        name: "Festival Special",
        revenue: 2400000,
        cost: 650000,
        ctr: 9.2,
        conversion: 7.8,
        engagement: 10.5,
      },
      {
        name: "Online Flash Sale",
        revenue: 720000,
        cost: 360000,
        ctr: 4.8,
        conversion: 3.1,
        engagement: 4.6,
      },
      {
        name: "Student Special",
        revenue: 850000,
        cost: 190000,
        ctr: 8.8,
        conversion: 6.8,
        engagement: 9.7,
      },
    ];
  };