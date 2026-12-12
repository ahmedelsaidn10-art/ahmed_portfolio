import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../config/database.js";

export const listProjects = (where: { q?: string; category?: string; status?: "draft" | "published"; featured?: boolean; visible?: boolean }, page = 1, limit = 20) => prisma.project.findMany({ where: { ...(where.category ? { category: where.category } : {}), ...(where.status ? { status: where.status } : {}), ...(where.featured === undefined ? {} : { featured: where.featured }), ...(where.visible === undefined ? {} : { visible: where.visible }), ...(where.q ? { OR: [{ nameEn: { contains: where.q, mode: "insensitive" } }, { nameAr: { contains: where.q, mode: "insensitive" } }, { shortEn: { contains: where.q, mode: "insensitive" } }, { shortAr: { contains: where.q, mode: "insensitive" } }, { technologies: { has: where.q } }] } : {}) }, orderBy: [{ order: "asc" }, { createdAt: "desc" }], skip: (page - 1) * limit, take: limit });
export const countProjects = (where: Parameters<typeof listProjects>[0]) => prisma.project.count({ where: { ...(where.category ? { category: where.category } : {}), ...(where.status ? { status: where.status } : {}), ...(where.featured === undefined ? {} : { featured: where.featured }), ...(where.visible === undefined ? {} : { visible: where.visible }), ...(where.q ? { OR: [{ nameEn: { contains: where.q, mode: "insensitive" } }, { nameAr: { contains: where.q, mode: "insensitive" } }, { shortEn: { contains: where.q, mode: "insensitive" } }, { shortAr: { contains: where.q, mode: "insensitive" } }, { technologies: { has: where.q } }] } : {}) } });
export const listHomepageProjects = () => prisma.project.findMany({
  where: { status: "published", visible: true },
  orderBy: [{ order: "asc" }, { createdAt: "desc" }],
  take: 6,
  select: { slug: true, nameEn: true, nameAr: true, category: true, shortEn: true, shortAr: true, coverUrl: true, featured: true, technologies: true, liveUrl: true, repositoryUrl: true },
});
export const findProject = (id: string) => prisma.project.findUnique({ where: { id } });
export const findAdminProjectByKey = (key: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(key)
  ? prisma.project.findUnique({ where: { id: key } })
  : prisma.project.findUnique({ where: { slug: key } });
export const findPublicProjectBySlug = (slug: string) => prisma.project.findFirst({ where: { slug, visible: true, status: "published" } });
export const findAdminProjectById = (id: string) => prisma.project.findUnique({ where: { id } });
export const findProjectBySlug = (slug: string) => prisma.project.findUnique({ where: { slug } });

export type ProjectInput = { name: { en: string; ar: string }; slug?: string; category: string; shortDescription: { en: string; ar: string }; overview: { en: string; ar: string }; features: { en: string[]; ar: string[] }; roleDescription: { en: string; ar: string }; coverUrl?: string | null; gallery: { url: string; alt: { en: string; ar: string }; order: number }[]; technologies: string[]; liveUrl?: string | null; repositoryUrl?: string | null; status: "draft" | "published"; featured: boolean; visible: boolean; order: number };
function slugify(value: string) { return value.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 110) || `project-${Date.now()}`; }
function dataOf(data: ProjectInput) {
  return { slug: data.slug || slugify(data.name.en), nameEn: data.name.en, nameAr: data.name.ar, category: data.category, shortEn: data.shortDescription.en, shortAr: data.shortDescription.ar, overviewEn: data.overview.en, overviewAr: data.overview.ar, features: data.features as Prisma.InputJsonValue, roleEn: data.roleDescription.en, roleAr: data.roleDescription.ar, coverUrl: data.coverUrl ?? null, gallery: data.gallery as unknown as Prisma.InputJsonValue, technologies: data.technologies, liveUrl: data.liveUrl ?? null, repositoryUrl: data.repositoryUrl ?? null, status: data.status, featured: data.featured, visible: data.visible, order: data.order };
}
export const createProject = (data: ProjectInput) => prisma.project.create({ data: dataOf(data) });
export const updateProject = (id: string, data: ProjectInput) => prisma.project.update({ where: { id }, data: dataOf(data) });
export const removeProject = (id: string) => prisma.project.delete({ where: { id } });
