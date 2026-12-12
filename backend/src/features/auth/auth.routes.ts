import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAdmin } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { changeEmailSchema, changePasswordSchema, loginSchema } from "./auth.validation.js";
import { changeEmail, changePassword, login, logout, me } from "./auth.controller.js";

export const authRouter = Router();
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-8", legacyHeaders: false });

authRouter.post("/login", loginLimit, validate(loginSchema), login);
authRouter.get("/me", requireAdmin, me);
authRouter.post("/logout", requireAdmin, logout);
authRouter.patch("/email", requireAdmin, validate(changeEmailSchema), changeEmail);
authRouter.patch("/password", requireAdmin, validate(changePasswordSchema), changePassword);
