import type { RequestHandler } from "express";
import type { z } from "zod";
import { apiResponse } from "../../utils/ApiResponse.js";
import * as service from "./messages.service.js";
import type { messageQuerySchema } from "./messages.validation.js";

export const createPublic: RequestHandler = async (request, response) => { const message = await service.create(request.body); response.status(201).json(apiResponse({ message: { id: message.id, receivedAt: message.receivedAt } }, "Message received")); };
export const list: RequestHandler = async (request, response) => { const query = request.validatedQuery as z.infer<typeof messageQuerySchema>; response.json(apiResponse(await service.list(query))); };
export const get: RequestHandler = async (request, response) => { response.json(apiResponse({ message: await service.get(String(request.params.id)) })); };
export const markRead: RequestHandler = async (request, response) => { response.json(apiResponse({ message: await service.markRead(String(request.params.id), request.body.isRead) })); };
export const remove: RequestHandler = async (request, response) => { await service.remove(String(request.params.id)); response.json(apiResponse(undefined, "Message deleted")); };
