import { z } from "zod";
import { formString, optionalFormString } from "@/lib/validation/fields";

export const commissionStatuses = [
  "pending",
  "quoted",
  "accepted",
  "in_progress",
  "ready",
  "shipped",
  "completed",
  "declined",
] as const;

export type CommissionStatus = (typeof commissionStatuses)[number];

const email = z.string().email().max(254).toLowerCase();

export const commissionSchema = z.object({
  name: formString(z.string().min(2, "Please tell me your name.").max(80)),
  email: formString(email),
  itemType: formString(z.string().min(2).max(80)),
  characterOrDesign: formString(z.string().min(2).max(500)),
  colors: optionalFormString(z.string().max(300)),
  size: optionalFormString(z.string().max(120)),
  yarnPreference: optionalFormString(z.string().max(300)),
  budget: optionalFormString(z.string().max(120)),
  deadline: optionalFormString(z.string().max(120)),
  description: formString(
    z
      .string()
      .min(20, "A little more detail helps — at least 20 characters.")
      .max(5000),
  ),
  company: optionalFormString(z.string().max(200)),
  turnstileToken: optionalFormString(z.string().max(2048)),
});

export type CommissionInput = z.infer<typeof commissionSchema>;

export const commissionStatusSchema = z.object({
  commissionId: z.string().min(1).max(64),
  status: z.enum(commissionStatuses),
});

export const quoteSchema = z.object({
  commissionId: z.string().min(1).max(64),
  amount: z.coerce.number().positive().max(100_000),
  message: formString(z.string().min(1).max(2000)),
  createDraftOrder: z.boolean(),
});
