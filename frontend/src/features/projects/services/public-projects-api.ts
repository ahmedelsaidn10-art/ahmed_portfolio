import { apiRequest } from "@/lib/api/client";
import type { ProjectDto } from "./projects-api";

export const publicProjectsApi = {
  async list() { return (await apiRequest<{ data: { items: ProjectDto[] } }>("public/projects?limit=100")).data.items; },
  async get(slug: string) { return (await apiRequest<{ data: { project: ProjectDto } }>(`public/projects/${encodeURIComponent(slug)}`)).data.project; },
};

export function toPortfolioProject(project: ProjectDto) {
  return {
    slug: project.slug, title: project.name.en, shortTitle: project.name.en,
    summary: project.shortDescription.en, description: project.overview.en,
    category: project.category, featured: project.featured,
    cover: project.coverUrl ?? "", technologies: project.technologies,
    overview: project.overview.en,
    feature: { title: project.features.en[0] ?? "", description: project.features.en.slice(1).join(" ") },
    role: project.roleDescription.en, roleDescription: project.roleDescription.en,
    screenshots: project.gallery.map((image) => ({ src: image.url, alt: image.alt.en || project.name.en })),
    demoUrl: project.liveUrl ?? "", repositoryUrl: project.repositoryUrl ?? "",
  };
}
