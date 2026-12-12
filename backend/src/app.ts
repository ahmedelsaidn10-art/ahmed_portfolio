import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { createRequire } from "node:module";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import { notFoundHandler } from "./middlewares/not-found.middleware.js";
import { apiRateLimit } from "./middlewares/rate-limit.middleware.js";
import { verifyRequestOrigin } from "./middlewares/csrf.middleware.js";
import { authRouter } from "./features/auth/auth.routes.js";
import { publicRouter } from "./routes/public.routes.js";
import { adminRouter } from "./routes/admin.routes.js";

export const app = express();

type HelmetFactory = (options?: Record<string, unknown>) => import("express").RequestHandler;
const helmet = createRequire(import.meta.url)("helmet") as HelmetFactory;

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: env.FRONTEND_ORIGIN, credentials: true }));
app.use(verifyRequestOrigin);
app.use(cookieParser());
app.use(express.json({ limit: "8mb" }));
app.use("/api", apiRateLimit);

app.get("/api/health", (_request, response) => {
  response.status(200).json({ success: true, service: "portfolio-api", status: "ok" });
});

app.use("/api/auth", authRouter);
app.use("/api/public", publicRouter);
app.use("/api/admin", adminRouter);

app.use(notFoundHandler);
app.use(errorHandler);
