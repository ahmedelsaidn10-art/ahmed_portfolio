import { ApiError } from "../../utils/ApiError.js";
import * as repository from "./services.repository.js";

const toDto = (row: NonNullable<Awaited<ReturnType<typeof repository.getService>>>) => ({ id: row.id, name: { en: row.nameEn, ar: row.nameAr }, description: { en: row.descriptionEn, ar: row.descriptionAr }, icon: row.icon, active: row.active, order: row.order, createdAt: row.createdAt, updatedAt: row.updatedAt });
export async function list(where: { active?: boolean; q?: string }) { return (await repository.listServices(where)).map(toDto); }
export async function create(data: Parameters<typeof repository.createService>[0]) { return toDto(await repository.createService(data)); }
export async function update(id: string, data: Parameters<typeof repository.createService>[0]) { if (!(await repository.getService(id))) throw new ApiError(404, "Service not found", "NOT_FOUND"); return toDto(await repository.updateService(id, data)); }
export async function remove(id: string) { if (!(await repository.getService(id))) throw new ApiError(404, "Service not found", "NOT_FOUND"); await repository.removeService(id); }
