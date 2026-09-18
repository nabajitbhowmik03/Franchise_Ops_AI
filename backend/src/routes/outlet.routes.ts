import { Router } from "express";
import { analyzeOutletController } from "../controllers/outlet.controller";

const router = Router();

router.post("/analyze", analyzeOutletController);

export default router;