import { Request, Response } from "express";

import {
  getInventoryAnalysis,
} from "../services/inventory.service";

export const analyzeInventoryController = async (
  req: Request,
  res: Response
) => {
  try {
    const analysis =
      await getInventoryAnalysis();

    return res.status(200).json({
      success: true,
      message:
        "Inventory analysis generated successfully",
      data: analysis,
    });
  } catch (error) {
    console.error(
      "Inventory analysis error:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to generate inventory analysis",
    });
  }
};