import { prisma } from "../../config/database.js";

export const listServices = (where: { active?: boolean; q?: string }) => prisma.service.findMany({ where: { ...(where.active === undefined ? {} : { active: where.active }), ...(where.q ? { OR: [{ nameEn: { contains: where.q, mode: "insensitive" } }, { nameAr: { contains: where.q, mode: "insensitive" } }] } : {}) }, orderBy: [{ order: "asc" }, { createdAt: "asc" }] });
export const getService = (id: string) => prisma.service.findUnique({ where: { id } });
const dataOf = (data: { name: { en: string; ar: string }; description: { en: string; ar: string }; icon: string; active: boolean; order: number }) => ({ nameEn: data.name.en, nameAr: data.name.ar, descriptionEn: data.description.en, descriptionAr: data.description.ar, icon: data.icon, active: data.active, order: data.order });
export const createService = (data: Parameters<typeof dataOf>[0]) => prisma.service.create({ data: dataOf(data) });
export const updateService = (id: string, data: Parameters<typeof dataOf>[0]) => prisma.service.update({ where: { id }, data: dataOf(data) });
export const removeService = (id: string) => prisma.service.delete({ where: { id } });
