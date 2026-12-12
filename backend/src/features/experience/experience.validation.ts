import { z } from "zod";

const date = z.string().date().nullable();
export const experienceInputSchema = z.object({
  title: z.object({ en: z.string().trim().min(1).max(160), ar: z.string().trim().max(160) }).strict(),
  organization: z.object({ en: z.string().trim().min(1).max(180), ar: z.string().trim().max(180) }).strict(),
  type: z.enum(["education", "training", "experience"]), startDate: date, endDate: date, current: z.boolean().default(false),
  description: z.object({ en: z.string().trim().max(5000), ar: z.string().trim().max(5000) }).strict(), visible: z.boolean().default(true), order: z.number().int().min(0).default(0),
}).strict().refine((value) => !value.current || value.endDate === null, { path: ["endDate"], message: "Current records cannot have an end date" });
export const experienceQuerySchema = z.object({ q: z.string().trim().max(100).optional(), type: z.enum(["education", "training", "experience"]).optional(), visible: z.enum(["true", "false"]).optional() });
