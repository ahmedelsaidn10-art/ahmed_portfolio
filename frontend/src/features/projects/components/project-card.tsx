"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Github, Star } from "lucide-react";
import { useTranslations } from "next-intl";

type PortfolioProject = { slug: string; shortTitle: string; category: string; featured: boolean; cover: string; summary: string; technologies: string[]; demoUrl: string; repositoryUrl: string };

export function ProjectCard({ project, projectNumber }: { project: PortfolioProject; projectNumber?: number }) {
  const t = useTranslations("projectCard");
  return (
    <article className="project-card">
      <Link className="project-cover" href={`/projects/${project.slug}`} aria-label={t("viewNamed", { name: project.shortTitle })}>
        {project.cover ? <Image
          src={project.cover}
          alt={t("preview", { name: project.shortTitle })}
          width={1360}
          height={768}
          sizes="(max-width: 720px) 100vw, (max-width: 980px) 50vw, 33vw"
          loading="lazy"
        /> : <span className="project-cover-placeholder" aria-hidden="true" />}
      </Link>
      <div className="project-card-body">
        <div className="project-badges">
          <span className="project-category">{project.category}</span>
          {project.featured && <span className="project-featured"><Star size={12} fill="currentColor" /> {t("featured")}</span>}
        </div>
        <div className="project-card-copy"><h3>{projectNumber ? <bdi className="project-card-number" dir="ltr" aria-hidden="true">{String(projectNumber).padStart(2, "0")}</bdi> : null}{project.shortTitle}</h3><p>{project.summary}</p></div>
        <div className="project-tags">
          {project.technologies.map((technology) => <span className="project-tag" key={technology}>{technology}</span>)}
        </div>
      </div>
      <footer className="project-card-footer">
        <Link className="project-card-link" href={`/projects/${project.slug}`}>{t("view")} <ArrowUpRight size={15} /></Link>
        <div className="project-card-external">
          {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer" aria-label={`${project.shortTitle} ${t("liveDemo")}`}><ExternalLink size={16} /></a>}
          {project.repositoryUrl && <a href={project.repositoryUrl} target="_blank" rel="noreferrer" aria-label={`${project.shortTitle} GitHub`}><Github size={16} /></a>}
        </div>
      </footer>
    </article>
  );
}
