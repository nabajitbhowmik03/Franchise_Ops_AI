import { runAudit } from "../agents/auditAgent";
import {
  AuditInput,
  AuditResult,
} from "../types/audit.types";

export class AuditService {
  analyzeAudit(input: AuditInput): AuditResult {
    return runAudit(input);
  }
}

export const auditService = new AuditService();