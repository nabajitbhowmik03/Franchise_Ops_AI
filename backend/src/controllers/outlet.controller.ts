import { Request, Response } from "express";
import { getOutletAnalysis } from "../services/outlet.service";

export const analyzeOutletController = async (
  req: Request,
  res: Response
) => {
  try {
    const analysis = await getOutletAnalysis();

    res.status(200).json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    console.error("Outlet analysis error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to analyze outlet",
    });
  }
};