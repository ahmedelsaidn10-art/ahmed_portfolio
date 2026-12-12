import { ApiError } from "../../utils/ApiError.js";
import * as repository from "./projects.repository.js";

const objectValue = (value: unknown) => value && typeof value === "object" ? value as Record<string, unknown> : {};
export function toProjectDto(row: NonNullable<Awaited<ReturnType<typeof repository.findProject>>>) {
  const features = objectValue(row.features);
  return { id: row.id, slug: row.slug, name: { en: row.nameEn, ar: row.nameAr }, category: row.category, shortDescription: { en: row.shortEn, ar: row.shortAr }, overview: { en: row.overviewEn, ar: row.overviewAr }, features: { en: Array.isArray(features.en) ? features.en : [], ar: Array.isArray(features.ar) ? features.ar : [] }, roleDescription: { en: row.roleEn, ar: row.roleAr }, coverUrl: row.coverUrl, gallery: Array.isArray(row.gallery) ? row.gallery : [], technologies: row.technologies, liveUrl: row.liveUrl, repositoryUrl: row.repositoryUrl, status: row.status, featured: row.featured, visible: row.visible, order: row.order, createdAt: row.createdAt, updatedAt: row.updatedAt };
}
export async function listAdmin(where: Parameters<typeof repository.listProjects>[0], page: number, limit: number) { const [rows, totalItems] = await Promise.all([repository.listProjects(where, page, limit), repository.countProjects(where)]); return { items: rows.map(toProjectDto), pagination: { page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) } }; }
export async function listPublic(where: { q?: string; category?: string; featured?: boolean }, page: number, limit: number) { return listAdmin({ ...where, status: "published", visible: true }, page, limit); }
export async function listHomepage() {
  const rows = await repository.listHomepageProjects();
  return rows.map((row) => ({
    slug: row.slug,
    name: { en: row.nameEn, ar: row.nameAr },
    category: row.category,
    shortDescription: { en: row.shortEn, ar: row.shortAr },
    coverUrl: row.coverUrl,
    featured: row.featured,
    technologies: row.technologies,
    liveUrl: row.liveUrl,
    repositoryUrl: row.repositoryUrl,
  }));
}
export async function getAdmin(id: string) { const row = await repository.findAdminProjectByKey(id); if (!row) throw new ApiError(404, "Project not found", "NOT_FOUND"); return toProjectDto(row); }
export async function getPublic(slug: string) { const row = await repository.findPublicProjectBySlug(slug); if (!row) throw new ApiError(404, "Project not found", "NOT_FOUND"); return toProjectDto(row); }
export async function create(data: repository.ProjectInput) { try { return toProjectDto(await repository.createProject(data)); } catch (error) { if (error && typeof error === "object" && "code" in error && error.code === "P2002") throw new ApiError(409, "Project slug is already in use", "SLUG_TAKEN"); throw error; } }
export async function update(id: string, data: repository.ProjectInput) { const existing = await repository.findAdminProjectByKey(id); if (!existing) throw new ApiError(404, "Project not found", "NOT_FOUND"); try { return toProjectDto(await repository.updateProject(existing.id, data)); } catch (error) { if (error && typeof error === "object" && "code" in error && error.code === "P2002") throw new ApiError(409, "Project slug is already in use", "SLUG_TAKEN"); throw error; } }
export async function remove(id: string) { const existing = await repository.findAdminProjectByKey(id); if (!existing) throw new ApiError(404, "Project not found", "NOT_FOUND"); await repository.removeProject(existing.id); }
