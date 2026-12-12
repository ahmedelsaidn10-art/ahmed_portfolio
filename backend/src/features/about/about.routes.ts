import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import * as controller from "./about.controller.js";
import { aboutInputSchema } from "./about.validation.js";

export const aboutRouter = Router();
aboutRouter.use(requireAdmin);
aboutRouter.get("/", controller.get);
aboutRouter.put("/", validate(aboutInputSchema), controller.save);
