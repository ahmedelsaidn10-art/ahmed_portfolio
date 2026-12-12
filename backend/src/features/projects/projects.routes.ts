import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth.middleware.js";
import { validate, validateQuery } from "../../middlewares/validate.middleware.js";
import * as controller from "./projects.controller.js";
import { projectInputSchema, projectQuerySchema } from "./projects.validation.js";
import { requirePublicSite } from "../../middlewares/public-site.middleware.js";

export const publicProjectsRouter = Router();
publicProjectsRouter.get("/", validateQuery(projectQuerySchema), requirePublicSite, controller.listPublic);
publicProjectsRouter.get("/:slug", requirePublicSite, controller.getPublic);

export const adminProjectsRouter = Router();
adminProjectsRouter.use(requireAdmin);
adminProjectsRouter.get("/", validateQuery(projectQuerySchema), controller.listAdmin);
adminProjectsRouter.post("/", validate(projectInputSchema), controller.create);
adminProjectsRouter.get("/:id", controller.getAdmin);
adminProjectsRouter.patch("/:id", validate(projectInputSchema), controller.update);
adminProjectsRouter.delete("/:id", controller.remove);
