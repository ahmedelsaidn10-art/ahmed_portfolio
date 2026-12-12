import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth.middleware.js";
import { validate, validateQuery } from "../../middlewares/validate.middleware.js";
import * as controller from "./skills.controller.js";
import { skillInputSchema, skillQuerySchema } from "./skills.validation.js";

export const skillsRouter = Router();
skillsRouter.use(requireAdmin);
skillsRouter.get("/", validateQuery(skillQuerySchema), controller.list);
skillsRouter.post("/", validate(skillInputSchema), controller.create);
skillsRouter.patch("/:id", validate(skillInputSchema), controller.update);
skillsRouter.delete("/:id", controller.remove);
