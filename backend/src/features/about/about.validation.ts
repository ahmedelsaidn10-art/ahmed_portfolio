import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);
const safeSocialUrl = z.string().max(2048).refine((value) => {
  try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "mailto:"; } catch { return false; }
}, "Expected an HTTPS or mailto URL");
export const aboutInputSchema = z.object({
  name: z.object({ en: text(120).min(1), ar: text(120).min(1) }).strict(),
  title: z.object({ en: text(160).min(1), ar: text(160).min(1) }).strict(),
  location: text(120).min(1),
  mainIntroduction: z.object({ en: text(3000).min(1), ar: text(3000).min(1) }).strict(),
  additionalIntroduction: z.object({ en: text(5000), ar: text(5000) }).strict(),
  socialLinks: z.array(z.object({ label: text(50).min(1), url: safeSocialUrl }).strict()).max(20),
  visible: z.boolean(), order: z.number().int().min(0),
}).strict();
