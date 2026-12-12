import { rateLimit } from "express-rate-limit";

export const apiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  // Keep the broad API limit generous; login and message submission have tighter route limits.
  limit: 1000,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});
