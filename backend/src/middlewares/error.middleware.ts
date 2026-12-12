import type { ErrorRequestHandler } from "express";

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  const statusCode = typeof error?.statusCode === "number" ? error.statusCode : 500;
  const message = statusCode >= 500 ? "Internal server error" : String(error.message);

  if (statusCode >= 500) console.error(error);
  response.status(statusCode).json({ success: false, error: { code: error?.code ?? "INTERNAL_ERROR", message, ...(error?.details ? { details: error.details } : {}) } });
};
