import { Router } from "express";
import { analyzeSalesController } from "../controllers/sales.controller";

const router = Router();

router.post("/analyze", analyzeSalesController);

export default router;