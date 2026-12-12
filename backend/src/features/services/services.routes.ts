import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth.middleware.js";
import { validate, validateQuery } from "../../middlewares/validate.middleware.js";
import * as controller from "./services.controller.js";
import { serviceInputSchema, serviceQuerySchema } from "./services.validation.js";

export const servicesRouter = Router();
servicesRouter.use(requireAdmin);
servicesRouter.get("/", validateQuery(serviceQuerySchema), controller.list);
servicesRouter.post("/", validate(serviceInputSchema), controller.create);
servicesRouter.patch("/:id", validate(serviceInputSchema), controller.update);
servicesRouter.delete("/:id", controller.remove);
