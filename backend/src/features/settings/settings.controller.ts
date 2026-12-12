import type { RequestHandler } from "express";
import { apiResponse } from "../../utils/ApiResponse.js";
import * as service from "./settings.service.js";

export const get: RequestHandler = async (_request, response) => { response.json(apiResponse({ settings: await service.get() })); };
export const save: RequestHandler = async (request, response) => { response.json(apiResponse({ settings: await service.save(request.body) }, "Settings saved")); };
export const reset: RequestHandler = async (_request, response) => { response.json(apiResponse({ settings: await service.reset() }, "Settings restored")); };
