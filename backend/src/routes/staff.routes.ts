import { Router } from "express";
import { analyzeStaffController } from "../controllers/staff.controller";

const router = Router();

router.post("/analyze", analyzeStaffController);

export default router;