import { z } from "zod";

export const cartLineSchema = z.object({
  merchandiseId: z.string().min(1).max(255),
  quantity: z.coerce.number().int().min(1).max(99),
});

export const cartUpdateSchema = z.object({
  lineId: z.string().min(1).max(255),
  quantity: z.coerce.number().int().min(0).max(99),
});
