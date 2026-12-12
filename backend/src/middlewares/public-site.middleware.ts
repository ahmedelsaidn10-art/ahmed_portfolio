import type { RequestHandler } from "express";
import { get as getSettings } from "../features/settings/settings.service.js";
import { ApiError } from "../utils/ApiError.js";

export const requirePublicSite: RequestHandler = (_request, _response, next) => {
  void getSettings().then((settings) => {
    if (settings.visibility === "maintenance") return next(new ApiError(503, "Portfolio is temporarily unavailable", "MAINTENANCE_MODE"));
    next();
  }).catch(next);
};
