import type { RequestHandler } from "express";
import type { z } from "zod";
import { apiResponse } from "../../utils/ApiResponse.js";
import * as service from "./services.service.js";
import type { serviceQuerySchema } from "./services.validation.js";

export const list: RequestHandler = async (request, response) => { const query = request.validatedQuery as z.infer<typeof serviceQuerySchema>; response.json(apiResponse({ items: await service.list({ q: query.q, active: query.active === undefined ? undefined : query.active === "true" }) })); };
export const create: RequestHandler = async (request, response) => { response.status(201).json(apiResponse({ service: await service.create(request.body) }, "Service created")); };
export const update: RequestHandler = async (request, response) => { response.json(apiResponse({ service: await service.update(String(request.params.id), request.body) }, "Service updated")); };
export const remove: RequestHandler = async (request, response) => { await service.remove(String(request.params.id)); response.json(apiResponse(undefined, "Service deleted")); };
