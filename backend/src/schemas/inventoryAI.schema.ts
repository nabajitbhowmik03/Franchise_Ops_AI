import { z } from "zod";

export const InventoryAIResultSchema = z.array(
  z.object({
    id: z.number(),

    status: z.enum([
      "In Stock",
      "Low Stock",
      "Out of Stock",
      "Overstocked",
    ]),

    alertType: z
      .enum(["critical", "warning", "info"])
      .optional(),

    recommendationPriority: z
      .enum(["high", "medium", "low"])
      .optional(),
  })
);