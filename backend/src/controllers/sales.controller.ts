import { Request, Response } from "express";
import {
  getSalesAnalysis,
  SalesPeriod,
} from "../services/sales.service";

export const analyzeSalesController = async (
  req: Request,
  res: Response
) => {
  try {
    const period =
      (req.body?.period || "This Month") as SalesPeriod;

    const analysis = await getSalesAnalysis(period);

    res.status(200).json({
      success: true,
      data: analysis,
    });

  } catch (error) {
    console.error("Sales analysis error:", error);

    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to analyze sales",
    });
  }
};