import { Router } from "express";

import { getMarketingAnalysis } from "../controllers/marketing.controller";

const router = Router();

router.get("/analysis", getMarketingAnalysis);

export default router;