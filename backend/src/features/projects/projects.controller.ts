import type { RequestHandler } from "express";
import type { z } from "zod";
import type { projectQuerySchema } from "./projects.validation.js";
import { apiResponse } from "../../utils/ApiResponse.js";
import * as service from "./projects.service.js";

function queryOf(request: Parameters<RequestHandler>[0]) {
  const query = request.validatedQuery as z.infer<typeof projectQuerySchema>;
  return { q: query.q, category: query.category, status: query.status, featured: query.featured === undefined ? undefined : query.featured === "true", page: query.page, limit: query.limit };
}
export const listAdmin: RequestHandler = async (request, response) => { const query = queryOf(request); response.json(apiResponse(await service.listAdmin(query, query.page, query.limit))); };
export const listPublic: RequestHandler = async (request, response) => { const query = queryOf(request); response.json(apiResponse(await service.listPublic({ q: query.q, category: query.category, featured: query.featured }, query.page, query.limit))); };
export const getAdmin: RequestHandler = async (request, response) => { response.json(apiResponse({ project: await service.getAdmin(String(request.params.id)) })); };
export const getPublic: RequestHandler = async (request, response) => { response.json(apiResponse({ project: await service.getPublic(String(request.params.slug)) })); };
export const create: RequestHandler = async (request, response) => { response.status(201).json(apiResponse({ project: await service.create(request.body) }, "Project created")); };
export const update: RequestHandler = async (request, response) => { response.json(apiResponse({ project: await service.update(String(request.params.id), request.body) }, "Project updated")); };
export const remove: RequestHandler = async (request, response) => { await service.remove(String(request.params.id)); response.json(apiResponse(undefined, "Project deleted")); };
