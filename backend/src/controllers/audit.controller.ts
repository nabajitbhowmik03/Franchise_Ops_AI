import { Request, Response } from "express";
import { auditService } from "../services/audit.service";
import { AuditInput } from "../types/audit.types";

export const analyzeAudit = (
  req: Request,
  res: Response
): void => {
  try {
    const input = req.body as AuditInput;

    // Basic validation
    if (
      !input.outletId ||
      !input.outletName ||
      input.inventoryCompliance === undefined ||
      input.staffCompliance === undefined ||
      input.documentationCompliance === undefined ||
      input.safetyCompliance === undefined ||
      input.hygieneCompliance === undefined
    ) {
      res.status(400).json({
        success: false,
        message: "Required audit data is missing.",
      });
      return;
    }

    const result = auditService.analyzeAudit(input);

    res.status(200).json({
      success: true,
      message: "Audit analysis completed successfully.",
      data: result,
    });
  } catch (error) {
    console.error("Audit Controller Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to analyze audit data.",
    });
  }
};