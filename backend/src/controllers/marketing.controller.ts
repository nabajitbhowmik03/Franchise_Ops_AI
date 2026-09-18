import { Request, Response } from "express";

import { getMarketingCampaigns } from "../services/marketing.service";
import { runMarketingAgent } from "../agents/marketing.agent";

export const getMarketingAnalysis = async (
  req: Request,
  res: Response
) => {
  try {
    // Get campaign data
    const campaigns =
      await getMarketingCampaigns();

    // Run Marketing AI Agent
    const analysis =
      runMarketingAgent(campaigns);

    return res.status(200).json({
      success: true,
      message: "Marketing analysis generated successfully",
      data: analysis,
    });
  } catch (error) {
    console.error(
      "Marketing Agent Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to generate marketing analysis",
    });
  }
};