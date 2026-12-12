import { z } from "zod";

export const createMessageSchema = z.object({ senderName: z.string().trim().min(2).max(100), email: z.string().trim().email().max(254), subject: z.string().trim().min(3).max(160), body: z.string().trim().min(10).max(5000) }).strict();
export const messageQuerySchema = z.object({ q: z.string().trim().max(100).optional(), status: z.enum(["all", "read", "unread"]).default("all"), page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20) });
export const messageStatusSchema = z.object({ isRead: z.boolean() }).strict();
