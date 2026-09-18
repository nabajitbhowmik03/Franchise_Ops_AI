import { Request, Response } from "express";
import { intelligenceService } from "../services/intelligence.service";
import { AgentOutput } from "../types/intelligence.types";

export const analyzeFranchise = (
  req: Request,
  res: Response
): void => {
  try {
    const agents = req.body as AgentOutput[];

    // Check that agent data was provided
    if (!Array.isArray(agents) || agents.length === 0) {
      res.status(400).json({
        success: false,
        message: "Agent data is required.",
      });
      return;
    }

    // Run Intelligence Engine
    const result =
      intelligenceService.analyzeFranchise(agents);

    res.status(200).json({
      success: true,
      message: "Franchise intelligence analysis completed.",
      data: result,
    });
  } catch (error) {
    console.error(
      "Intelligence Controller Error:",
      error
    );

    res.status(500).json({
      success: false,
      message: "Failed to analyze franchise intelligence.",
    });
  }
};