import { apiRequest } from "@/lib/api/client";

export type Localized = { en: string; ar: string };
export type ProjectDto = { id: string; slug: string; name: Localized; category: string; shortDescription: Localized; overview: Localized; features: { en: string[]; ar: string[] }; roleDescription: Localized; coverUrl: string | null; gallery: { url: string; alt: Localized; order: number }[]; technologies: string[]; liveUrl: string | null; repositoryUrl: string | null; status: "draft" | "published"; featured: boolean; visible: boolean; order: number };
export type ProjectPayload = Omit<ProjectDto, "id" | "createdAt" | "updatedAt">;
export const projectsApi = {
  async list() { return (await apiRequest<{ data: { items: ProjectDto[] } }>("admin/projects?limit=100")).data.items; },
  async get(idOrSlug: string) { return (await apiRequest<{ data: { project: ProjectDto } }>(`admin/projects/${encodeURIComponent(idOrSlug)}`)).data.project; },
  async create(project: ProjectPayload) { return (await apiRequest<{ data: { project: ProjectDto } }>("admin/projects", { method: "POST", body: JSON.stringify(project) })).data.project; },
  async update(id: string, project: ProjectPayload) { return (await apiRequest<{ data: { project: ProjectDto } }>(`admin/projects/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(project) })).data.project; },
  async remove(id: string) { await apiRequest(`admin/projects/${encodeURIComponent(id)}`, { method: "DELETE" }); },
};
