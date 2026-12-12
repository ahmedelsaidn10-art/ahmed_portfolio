import type { RequestHandler } from "express";
import { ApiError } from "../utils/ApiError.js";
import { verifyToken } from "../utils/generateToken.js";
import { prisma } from "../config/database.js";

export const requireAdmin: RequestHandler = (request, _response, next) => {
  const token = request.cookies?.portfolio_session;
  if (typeof token !== "string") return next(new ApiError(401, "Authentication required", "UNAUTHORIZED"));
  void (async () => {
    try {
      const payload = verifyToken(token);
      const admin = await prisma.admin.findUnique({ where: { id: payload.sub }, select: { sessionVersion: true } });
      if (!admin || admin.sessionVersion !== payload.ver) throw new Error("Session invalidated");
      request.adminId = payload.sub;
      next();
    } catch {
      next(new ApiError(401, "Session is invalid or expired", "UNAUTHORIZED"));
    }
  })();
};
