import { z } from "zod";
import { formString, optionalFormString } from "@/lib/validation/fields";

export const newsletterSchema = z.object({
  email: formString(z.string().email("Enter a valid email address.").max(254)),
  company: optionalFormString(z.string().max(200)),
  turnstileToken: optionalFormString(z.string().max(2048)),
});
