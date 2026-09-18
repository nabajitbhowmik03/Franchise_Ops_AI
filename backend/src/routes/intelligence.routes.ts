import { Router } from "express";
import { analyzeFranchise } from "../controllers/intelligence.controller";

const router = Router();

router.post("/analyze", analyzeFranchise);

export default router;