import { z } from "zod";

export const skillInputSchema = z.object({
  name: z.object({ en: z.string().trim().min(1).max(100), ar: z.string().trim().max(100) }).strict(),
  category: z.enum(["Frontend Development", "Backend Development", "Databases & ORM", "Tools & Technologies"]),
  description: z.object({ en: z.string().trim().max(1000), ar: z.string().trim().max(1000) }).strict(),
  icon: z.string().trim().min(1).max(50), visible: z.boolean().default(true), order: z.number().int().min(0).default(0),
}).strict();
export const skillQuerySchema = z.object({ q: z.string().trim().max(100).optional(), category: z.string().max(80).optional(), visible: z.enum(["true", "false"]).optional() });
