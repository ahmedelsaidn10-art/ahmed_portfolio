import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function generateToken(adminId: string, sessionVersion: number): string {
  return jwt.sign({ sub: adminId, ver: sessionVersion }, env.JWT_SECRET, { expiresIn: "7d", issuer: "portfolio-api", audience: "portfolio-admin" });
}

export function verifyToken(token: string): { sub: string; ver: number } {
  const value = jwt.verify(token, env.JWT_SECRET, { issuer: "portfolio-api", audience: "portfolio-admin" });
  if (typeof value === "string" || typeof value.sub !== "string" || typeof value.ver !== "number") throw new Error("Invalid token payload");
  return { sub: value.sub, ver: value.ver };
}
