import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { requireAdmin } from "../../middlewares/auth.middleware.js";
import { validate, validateQuery } from "../../middlewares/validate.middleware.js";
import * as controller from "./messages.controller.js";
import { createMessageSchema, messageQuerySchema, messageStatusSchema } from "./messages.validation.js";
import { requirePublicSite } from "../../middlewares/public-site.middleware.js";

export const publicMessagesRouter = Router();
publicMessagesRouter.post("/", rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: "draft-8", legacyHeaders: false }), validate(createMessageSchema), requirePublicSite, controller.createPublic);

export const adminMessagesRouter = Router();
adminMessagesRouter.use(requireAdmin);
adminMessagesRouter.get("/", validateQuery(messageQuerySchema), controller.list);
adminMessagesRouter.get("/:id", controller.get);
adminMessagesRouter.patch("/:id", validate(messageStatusSchema), controller.markRead);
adminMessagesRouter.delete("/:id", controller.remove);
