import { ApiError } from "../../utils/ApiError.js";
import * as repository from "./experience.repository.js";

const toDto = (row: NonNullable<Awaited<ReturnType<typeof repository.getExperience>>>) => ({ id: row.id, title: { en: row.titleEn, ar: row.titleAr }, organization: { en: row.organizationEn, ar: row.organizationAr }, type: row.type, startDate: row.startDate?.toISOString().slice(0, 10) ?? null, endDate: row.endDate?.toISOString().slice(0, 10) ?? null, current: row.current, description: { en: row.descriptionEn, ar: row.descriptionAr }, visible: row.visible, order: row.order, createdAt: row.createdAt, updatedAt: row.updatedAt });
export async function list(where: Parameters<typeof repository.listExperience>[0]) { return (await repository.listExperience(where)).map(toDto); }
export async function create(data: repository.ExperienceInput) { return toDto(await repository.createExperience(data)); }
export async function update(id: string, data: repository.ExperienceInput) { if (!(await repository.getExperience(id))) throw new ApiError(404, "Experience record not found", "NOT_FOUND"); return toDto(await repository.updateExperience(id, data)); }
export async function remove(id: string) { if (!(await repository.getExperience(id))) throw new ApiError(404, "Experience record not found", "NOT_FOUND"); await repository.removeExperience(id); }
