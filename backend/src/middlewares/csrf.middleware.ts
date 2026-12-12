import type { RequestHandler } from "express";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const mutationMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export const verifyRequestOrigin: RequestHandler = (request, _response, next) => {
  if (!mutationMethods.has(request.method)) return next();

  const origin = request.get("origin");
  // Non-browser clients may omit Origin. Browsers attach it to cross-origin mutations.
  if (origin && origin !== env.FRONTEND_ORIGIN) {
    return next(new ApiError(403, "Request origin is not allowed", "INVALID_ORIGIN"));
  }

  next();
};
