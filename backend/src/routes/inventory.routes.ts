import { Router } from "express";

import {
  analyzeInventoryController,
} from "../controllers/inventory.controller";

const router = Router();

// Inventory AI analysis
router.post(
  "/analyze",
  analyzeInventoryController
);

export default router;