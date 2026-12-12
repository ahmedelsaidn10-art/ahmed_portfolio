import { Router } from "express";
import { requireAdmin } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { uploadImage } from "./uploads.controller.js";
import { uploadSchema } from "./uploads.validation.js";

export const uploadsRouter = Router();
uploadsRouter.post("/", requireAdmin, validate(uploadSchema), uploadImage);
