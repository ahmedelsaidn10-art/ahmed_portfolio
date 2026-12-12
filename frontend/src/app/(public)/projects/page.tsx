"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { ProjectCard } from "@/features/projects/components/project-card";
import { portfolioProjects } from "@/features/portfolio/portfolio-data";
import { useEffect, useState } from "react";
import { publicProjectsApi, toPortfolioProject } from "@/features/projects/services/public-projects-api";
import { PageLoadError, PageLoading } from "@/components/shared/data-state";

export default function ProjectsPage() {
  const t = useTranslations("projects");
  const stateText = useTranslations("asyncState");
  const [projects, setProjects] = useState<typeof portfolioProjects>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    let active = true;
    publicProjectsApi.list().then((items) => { if (active) setProjects(items.map(toPortfolioProject)); })
      .catch(() => { if (active) setHasError(true); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [reloadKey]);
  function retryLoading() { setIsLoading(true); setHasError(false); setReloadKey((key) => key + 1); }
  if (isLoading) return <PageLoading label={stateText("loadingProjects")} />;
  if (hasError) return <PageLoadError title={stateText("loadErrorTitle")} description={stateText("loadErrorDescription")} retryLabel={stateText("retry")} onRetry={retryLoading} />;
  return (
    <main className="container">
      <div className="page-intro">
        <div className="crumbs"><Link href="/#home">{t("home")}</Link><span aria-hidden="true">&gt;</span><span>{t("all")}</span></div>
        <span className="eyebrow">{t("eyebrow")}</span>
        <h1>{t("title")} <span className="gradient-text">{t("titleAccent")}</span></h1>
        <p>{t("description")}</p>
      </div>

      <div className="project-toolbar" aria-label={t("filterTechnology")}>
        <div className="static-field"><Search size={16} /><span>{t("search")}</span></div>
        <div className="static-field"><SlidersHorizontal size={15} /><span>{t("filterTechnology")}</span><ChevronDown size={14} /></div>
        <div className="static-field"><span>{t("featuredFirst")}</span><ChevronDown size={14} /></div>
      </div>
      <div className="project-categories" aria-label={t("all")}>
        <span className="category-pill selected">{t("all")}</span>
        <span className="category-pill">{t("frontend")}</span>
        <span className="category-pill">{t("fullStack")}</span>
        <span className="category-pill">{t("backend")}</span>
      </div>
      <p className="project-count">{t("projectCount", { count: projects.length })}</p>
      {projects.length ? <div className="project-grid">{projects.map((project) => <ProjectCard key={project.slug} project={project} />)}</div> : <section className="project-empty-state" role="status"><h2>{stateText("noPublishedProjectsTitle")}</h2><p>{stateText("noPublishedProjectsDescription")}</p></section>}
    </main>
  );
}
