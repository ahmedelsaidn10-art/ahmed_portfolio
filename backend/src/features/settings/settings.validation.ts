import { z } from "zod";

const localized = (max: number) => z.object({ en: z.string().trim().max(max), ar: z.string().trim().max(max) }).strict();
const safeSocialUrl = z.string().max(2048).refine((value) => {
  try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "mailto:"; } catch { return false; }
}, "Expected an HTTPS or mailto URL");
const safeHttpsUrl = z.string().max(2048).url().refine((value) => {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}, "URL must use HTTPS");
const links = z.array(z.object({ label: z.string().trim().min(1).max(50), url: safeSocialUrl }).strict()).max(30);
export const settingsInputSchema = z.object({
  siteName: z.string().trim().min(1).max(100), ownerName: z.string().trim().min(1).max(120), professionalTitle: z.string().trim().min(1).max(160), defaultLanguage: z.enum(["en", "ar"]), visibility: z.enum(["public", "maintenance"]),
  seo: z.object({ title: localized(60), description: localized(160), keywords: z.array(z.string().trim().min(1).max(50)).max(30), faviconUrl: safeHttpsUrl.nullable() }).strict(),
  socialLinks: links,
  appearance: z.object({ defaultTheme: z.enum(["dark", "light"]), primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/), secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/) }).strict(),
}).strict();
