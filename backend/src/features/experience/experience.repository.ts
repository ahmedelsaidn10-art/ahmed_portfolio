import { prisma } from "../../config/database.js";

export type ExperienceInput = { title: { en: string; ar: string }; organization: { en: string; ar: string }; type: "education" | "training" | "experience"; startDate: string | null; endDate: string | null; current: boolean; description: { en: string; ar: string }; visible: boolean; order: number };
const asDate = (value: string | null) => value ? new Date(`${value}T00:00:00.000Z`) : null;
const inputData = (data: ExperienceInput) => ({ titleEn: data.title.en, titleAr: data.title.ar, organizationEn: data.organization.en, organizationAr: data.organization.ar, type: data.type, startDate: asDate(data.startDate), endDate: asDate(data.current ? null : data.endDate), current: data.current, descriptionEn: data.description.en, descriptionAr: data.description.ar, visible: data.visible, order: data.order });
export const listExperience = (where: { type?: ExperienceInput["type"]; visible?: boolean; q?: string }) => prisma.experience.findMany({ where: { ...(where.type ? { type: where.type } : {}), ...(where.visible === undefined ? {} : { visible: where.visible }), ...(where.q ? { OR: [{ titleEn: { contains: where.q, mode: "insensitive" } }, { titleAr: { contains: where.q, mode: "insensitive" } }, { organizationEn: { contains: where.q, mode: "insensitive" } }, { organizationAr: { contains: where.q, mode: "insensitive" } }] } : {}) }, orderBy: [{ order: "asc" }, { startDate: "desc" }] });
export const getExperience = (id: string) => prisma.experience.findUnique({ where: { id } });
export const createExperience = (data: ExperienceInput) => prisma.experience.create({ data: inputData(data) });
export const updateExperience = (id: string, data: ExperienceInput) => prisma.experience.update({ where: { id }, data: inputData(data) });
export const removeExperience = (id: string) => prisma.experience.delete({ where: { id } });
