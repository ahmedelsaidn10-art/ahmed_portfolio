import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import * as controller from "./settings.controller.js";
import { settingsInputSchema } from "./settings.validation.js";

export const settingsRouter = Router();
settingsRouter.use(requireAdmin);
settingsRouter.get("/", controller.get);
settingsRouter.put("/", validate(settingsInputSchema), controller.save);
settingsRouter.post("/reset", controller.reset);
