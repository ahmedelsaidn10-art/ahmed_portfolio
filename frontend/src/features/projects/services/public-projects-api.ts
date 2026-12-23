import { apiRequest } from "@/lib/api/client";
import type { ProjectDto } from "./projects-api";

export const publicProjectsApi = {
  async list() { return (await apiRequest<{ data: { items: ProjectDto[] } }>("public/projects?limit=100")).data.items; },
  async get(slug: string) { return (await apiRequest<{ data: { project: ProjectDto } }>(`public/projects/${encodeURIComponent(slug)}`)).data.project; },
};

export function toPortfolioProject(project: ProjectDto, locale: "en" | "ar" = "en") {
  const localize = (value: { en: string; ar: string }) => value[locale] || value.en;
  return {
    slug: project.slug, title: localize(project.name), shortTitle: localize(project.name),
    summary: localize(project.shortDescription), description: localize(project.overview),
    category: project.category, featured: project.featured,
    cover: project.coverUrl ?? "", technologies: project.technologies,
    overview: localize(project.overview),
    feature: { title: project.features[locale][0] ?? "", description: project.features[locale].slice(1).join(" ") },
    role: localize(project.roleDescription), roleDescription: localize(project.roleDescription),
    screenshots: project.gallery.map((image) => ({ src: image.url, alt: localize(image.alt) || localize(project.name) })),
    demoUrl: project.liveUrl ?? "", repositoryUrl: project.repositoryUrl ?? "",
  };
}
