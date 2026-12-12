import type { RequestHandler } from "express";
import { apiResponse } from "../../utils/ApiResponse.js";
import * as service from "./about.service.js";

export const get: RequestHandler = async (_request, response) => { response.json(apiResponse({ profile: await service.get() })); };
export const save: RequestHandler = async (request, response) => { response.json(apiResponse({ profile: await service.save(request.body) }, "About profile saved")); };
