import { z } from "zod";
import { formString, optionalFormString } from "@/lib/validation/fields";

export const contactSchema = z.object({
  name: formString(z.string().min(2, "Please add your name.").max(80)),
  email: formString(z.string().email().max(254)),
  message: formString(z.string().min(10, "Tell me a little more.").max(5000)),
  company: optionalFormString(z.string().max(200)),
  turnstileToken: optionalFormString(z.string().max(2048)),
});
