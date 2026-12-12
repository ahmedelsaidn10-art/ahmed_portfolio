import { Router } from "express";
import * as aboutService from "../features/about/about.service.js";
import * as projectService from "../features/projects/projects.service.js";
import { publicProjectsRouter } from "../features/projects/projects.routes.js";
import { list as listSkills } from "../features/skills/skills.service.js";
import { list as listServices } from "../features/services/services.service.js";
import { list as listExperience } from "../features/experience/experience.service.js";
import { get as getSettings } from "../features/settings/settings.service.js";
import { publicMessagesRouter } from "../features/messages/messages.routes.js";
import { ApiError } from "../utils/ApiError.js";
import { apiResponse } from "../utils/ApiResponse.js";

export const publicRouter = Router();
publicRouter.use("/projects", publicProjectsRouter);
publicRouter.use("/messages", publicMessagesRouter);
publicRouter.get("/portfolio", async (_request, response) => {
  const [profile, projects, skills, services, experience, settings] = await Promise.all([
    aboutService.getPublic(),
    // The home page only showcases a few projects; avoid sending full galleries for the whole portfolio.
    projectService.listHomepage(),
    listSkills({ visible: true }), listServices({ active: true }), listExperience({ visible: true }), getSettings(),
  ]);
  if (settings.visibility === "maintenance") throw new ApiError(503, "Portfolio is temporarily unavailable", "MAINTENANCE_MODE");
  response.json(apiResponse({ profile, projects, skills, services, experience, settings }));
});
