import { z } from "zod";

export const serviceInputSchema = z.object({
  name: z.object({ en: z.string().trim().min(1).max(120), ar: z.string().trim().max(120) }).strict(),
  description: z.object({ en: z.string().trim().min(1).max(3000), ar: z.string().trim().max(3000) }).strict(),
  icon: z.string().trim().min(1).max(50), active: z.boolean().default(true), order: z.number().int().min(0).default(0),
}).strict();
export const serviceQuerySchema = z.object({ q: z.string().trim().max(100).optional(), active: z.enum(["true", "false"]).optional() });
