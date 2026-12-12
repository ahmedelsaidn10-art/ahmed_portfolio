import type { RequestHandler } from "express";
import type { z } from "zod";
import { apiResponse } from "../../utils/ApiResponse.js";
import * as service from "./experience.service.js";
import type { experienceQuerySchema } from "./experience.validation.js";

export const list: RequestHandler = async (request, response) => { const query = request.validatedQuery as z.infer<typeof experienceQuerySchema>; response.json(apiResponse({ items: await service.list({ q: query.q, type: query.type, visible: query.visible === undefined ? undefined : query.visible === "true" }) })); };
export const create: RequestHandler = async (request, response) => { response.status(201).json(apiResponse({ experience: await service.create(request.body) }, "Experience record created")); };
export const update: RequestHandler = async (request, response) => { response.json(apiResponse({ experience: await service.update(String(request.params.id), request.body) }, "Experience record updated")); };
export const remove: RequestHandler = async (request, response) => { await service.remove(String(request.params.id)); response.json(apiResponse(undefined, "Experience record deleted")); };
