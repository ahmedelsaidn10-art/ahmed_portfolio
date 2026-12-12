import { ApiError } from "../../utils/ApiError.js";
import * as repository from "./skills.repository.js";

const toDto = (row: NonNullable<Awaited<ReturnType<typeof repository.getSkill>>>) => ({ id: row.id, name: { en: row.nameEn, ar: row.nameAr }, category: row.category, description: { en: row.descriptionEn, ar: row.descriptionAr }, icon: row.icon, visible: row.visible, order: row.order, createdAt: row.createdAt, updatedAt: row.updatedAt });
export async function list(where: { category?: string; visible?: boolean; q?: string }) { return (await repository.listSkills(where)).map(toDto); }
export async function create(data: Parameters<typeof repository.createSkill>[0]) { return toDto(await repository.createSkill(data)); }
export async function update(id: string, data: Parameters<typeof repository.createSkill>[0]) { if (!(await repository.getSkill(id))) throw new ApiError(404, "Skill not found", "NOT_FOUND"); return toDto(await repository.updateSkill(id, data)); }
export async function remove(id: string) { if (!(await repository.getSkill(id))) throw new ApiError(404, "Skill not found", "NOT_FOUND"); await repository.removeSkill(id); }
