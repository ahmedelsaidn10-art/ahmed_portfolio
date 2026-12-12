import type { RequestHandler } from "express";
import { env } from "../../config/env.js";
import { apiResponse } from "../../utils/ApiResponse.js";
import { generateToken } from "../../utils/generateToken.js";
import { authenticate, getAdmin, updateEmail, updatePassword } from "./auth.service.js";

const cookieOptions = { httpOnly: true, secure: env.COOKIE_SECURE, sameSite: "lax" as const, path: "/api", maxAge: 7 * 24 * 60 * 60 * 1000 };

export const login: RequestHandler = async (request, response) => {
  const admin = await authenticate(request.body.email, request.body.password);
  response.cookie("portfolio_session", generateToken(admin.id, admin.sessionVersion), cookieOptions);
  response.status(200).json(apiResponse({ admin: { id: admin.id, email: admin.email } }, "Signed in"));
};

export const me: RequestHandler = async (request, response) => {
  response.status(200).json(apiResponse({ admin: await getAdmin(request.adminId!) }));
};

export const logout: RequestHandler = (_request, response) => {
  response.clearCookie("portfolio_session", { ...cookieOptions, maxAge: undefined });
  response.status(200).json(apiResponse(undefined, "Signed out"));
};

export const changeEmail: RequestHandler = async (request, response) => {
  const admin = await updateEmail(request.adminId!, request.body.currentPassword, request.body.newEmail);
  response.clearCookie("portfolio_session", { ...cookieOptions, maxAge: undefined });
  response.status(200).json(apiResponse({ admin: { id: admin.id, email: admin.email } }, "Email updated; sign in again"));
};

export const changePassword: RequestHandler = async (request, response) => {
  await updatePassword(request.adminId!, request.body.currentPassword, request.body.newPassword);
  response.clearCookie("portfolio_session", { ...cookieOptions, maxAge: undefined });
  response.status(200).json(apiResponse(undefined, "Password updated; sign in again"));
};
