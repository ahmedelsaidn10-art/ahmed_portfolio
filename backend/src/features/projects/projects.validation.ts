import { z } from "zod";

const text = (max = 300) => z.string().trim().max(max);
const localized = (max = 300) => z.object({ en: text(max), ar: text(max) }).strict();
const isSafeUrl = (value: string) => {
  if (value.startsWith("/")) {
    try { return new URL(value, "https://portfolio.invalid").origin === "https://portfolio.invalid"; } catch { return false; }
  }
  try { return new URL(value).protocol === "https:"; } catch { return false; }
};
const url = z.string().max(2048).refine(isSafeUrl, "Expected an HTTPS URL or a root-relative path").nullable().optional();
const galleryItem = z.object({ url: z.string().max(2048).refine(isSafeUrl, "Expected an HTTPS URL or a root-relative path"), alt: localized(200), order: z.number().int().min(0) }).strict();

export const projectInputSchema = z.object({
  name: localized(160), slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).optional(),
  category: z.enum(["Full-Stack", "Frontend", "Backend"]), shortDescription: localized(300), overview: localized(10000),
  features: z.object({ en: z.array(text(300)).max(30), ar: z.array(text(300)).max(30) }).strict(), roleDescription: localized(5000),
  coverUrl: z.string().max(2048).refine(isSafeUrl, "Expected an HTTPS URL or a root-relative path").nullable().optional(), gallery: z.array(galleryItem).max(30).default([]),
  technologies: z.array(z.string().trim().min(1).max(50)).max(30).default([]), liveUrl: url, repositoryUrl: url,
  status: z.enum(["draft", "published"]).default("draft"), featured: z.boolean().default(false), visible: z.boolean().default(true), order: z.number().int().min(0).default(0),
}).strict();
export const projectQuerySchema = z.object({ q: z.string().trim().max(100).optional(), category: z.string().max(60).optional(), status: z.enum(["draft", "published"]).optional(), featured: z.enum(["true", "false"]).optional(), page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20) });
