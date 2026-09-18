import { runIntelligenceEngine } from "../agents/intelligenceAgent";
import {
  AgentOutput,
  IntelligenceResult,
} from "../types/intelligence.types";

export class IntelligenceService {
  analyzeFranchise(
    agents: AgentOutput[]
  ): IntelligenceResult {
    return runIntelligenceEngine(agents);
  }
}

export const intelligenceService =
  new IntelligenceService();