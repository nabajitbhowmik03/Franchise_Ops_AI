import { Router } from "express";
import { analyzeAudit } from "../controllers/audit.controller";

const router = Router();

router.post("/analyze", analyzeAudit);

export default router;