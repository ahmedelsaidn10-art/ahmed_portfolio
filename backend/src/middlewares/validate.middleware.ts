import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import { ApiError } from "../utils/ApiError.js";

export function validate(schema: ZodType): RequestHandler {
  return (request, _response, next) => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
      return next(new ApiError(422, "Request validation failed", "VALIDATION_ERROR", result.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }))));
    }
    request.body = result.data;
    next();
  };
}

export function validateQuery(schema: ZodType): RequestHandler {
  return (request, _response, next) => {
    const result = schema.safeParse(request.query);
    if (!result.success) {
      return next(new ApiError(422, "Query validation failed", "VALIDATION_ERROR", result.error.issues.map((issue) => ({ field: issue.path.join("."), message: issue.message }))));
    }
    request.validatedQuery = result.data;
    next();
  };
}
