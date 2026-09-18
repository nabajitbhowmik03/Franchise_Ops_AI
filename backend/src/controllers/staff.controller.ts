import { Request, Response } from "express";
import { getStaffAnalysis } from "../services/staff.service";

export const analyzeStaffController = async (
  req: Request,
  res: Response
) => {
  try {
    const analysis = await getStaffAnalysis();

    res.status(200).json({
      success: true,
      data: analysis,
    });
  } catch (error) {
    console.error("Staff analysis error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to analyze staff",
    });
  }
};