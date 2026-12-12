import { z } from "zod";

export const loginSchema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(128) }).strict();
export const changeEmailSchema = z.object({ currentPassword: z.string().min(1).max(128), newEmail: z.string().email().max(254) }).strict();
export const changePasswordSchema = z.object({ currentPassword: z.string().min(1).max(128), newPassword: z.string().min(12).max(128) }).strict();
