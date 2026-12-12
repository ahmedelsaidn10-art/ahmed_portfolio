import type { RequestHandler } from "express";
import type { z } from "zod";
import { apiResponse } from "../../utils/ApiResponse.js";
import * as service from "./skills.service.js";
import type { skillQuerySchema } from "./skills.validation.js";

export const list: RequestHandler = async (request, response) => { const query = request.validatedQuery as z.infer<typeof skillQuerySchema>; response.json(apiResponse({ items: await service.list({ q: query.q, category: query.category, visible: query.visible === undefined ? undefined : query.visible === "true" }) })); };
export const create: RequestHandler = async (request, response) => { response.status(201).json(apiResponse({ skill: await service.create(request.body) }, "Skill created")); };
export const update: RequestHandler = async (request, response) => { response.json(apiResponse({ skill: await service.update(String(request.params.id), request.body) }, "Skill updated")); };
export const remove: RequestHandler = async (request, response) => { await service.remove(String(request.params.id)); response.json(apiResponse(undefined, "Skill deleted")); };
