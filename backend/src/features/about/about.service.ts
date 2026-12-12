import { ApiError } from "../../utils/ApiError.js";
import * as repository from "./about.repository.js";

function toDto(row: NonNullable<Awaited<ReturnType<typeof repository.getAbout>>>) { return { id: row.id, name: { en: row.nameEn, ar: row.nameAr }, title: { en: row.titleEn, ar: row.titleAr }, location: row.location, mainIntroduction: { en: row.mainIntroductionEn, ar: row.mainIntroductionAr }, additionalIntroduction: { en: row.additionalIntroEn, ar: row.additionalIntroAr }, socialLinks: Array.isArray(row.socialLinks) ? row.socialLinks : [], visible: row.visible, order: row.order, updatedAt: row.updatedAt }; }
export async function get() { const row = await repository.getAbout(); if (!row) throw new ApiError(404, "About profile has not been set up", "NOT_FOUND"); return toDto(row); }
export async function getPublic() { const row = await repository.getAbout(); return row?.visible ? toDto(row) : null; }
export async function save(data: Parameters<typeof repository.saveAbout>[0]) { return toDto(await repository.saveAbout(data)); }
