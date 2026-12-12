import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth.middleware.js";
import { validate, validateQuery } from "../../middlewares/validate.middleware.js";
import * as controller from "./experience.controller.js";
import { experienceInputSchema, experienceQuerySchema } from "./experience.validation.js";

export const experienceRouter = Router();
experienceRouter.use(requireAdmin);
experienceRouter.get("/", validateQuery(experienceQuerySchema), controller.list);
experienceRouter.post("/", validate(experienceInputSchema), controller.create);
experienceRouter.patch("/:id", validate(experienceInputSchema), controller.update);
experienceRouter.delete("/:id", controller.remove);
