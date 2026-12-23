"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { ProjectCard } from "@/features/projects/components/project-card";
import { portfolioProjects } from "@/features/portfolio/portfolio-data";
import { useEffect, useMemo, useState } from "react";
import { publicProjectsApi, toPortfolioProject } from "@/features/projects/services/public-projects-api";
import { PageLoadError, PageLoading } from "@/components/shared/data-state";
import { useUiPreferences } from "@/providers/ui-preferences-provider";

export default function ProjectsPage() {
  const t = useTranslations("projects");
  const stateText = useTranslations("asyncState");
  const { locale } = useUiPreferences();
  const [projects, setProjects] = useState<typeof portfolioProjects>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [technology, setTechnology] = useState("");
  const [category, setCategory] = useState("");
  const [featuredFirst, setFeaturedFirst] = useState(false);
  useEffect(() => {
    let active = true;
    publicProjectsApi.list().then((items) => { if (active) setProjects(items.map((item) => toPortfolioProject(item, locale))); })
      .catch(() => { if (active) setHasError(true); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [locale, reloadKey]);
  function retryLoading() { setIsLoading(true); setHasError(false); setReloadKey((key) => key + 1); }
  const technologies = useMemo(() => [...new Set(projects.flatMap((project) => project.technologies))].sort((a, b) => a.localeCompare(b)), [projects]);
  const categories = useMemo(() => [...new Set(projects.map((project) => project.category))].sort((a, b) => a.localeCompare(b)), [projects]);
  const filteredProjects = useMemo(() => projects
    .filter((project) => !search.trim() || `${project.title} ${project.shortTitle} ${project.summary} ${project.technologies.join(" ")}`.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()))
    .filter((project) => !technology || project.technologies.includes(technology))
    .filter((project) => !category || project.category.toLocaleLowerCase() === category.toLocaleLowerCase())
    .sort((a, b) => featuredFirst ? Number(b.featured) - Number(a.featured) : 0), [category, featuredFirst, projects, search, technology]);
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
        <label className="static-field project-search-field"><Search size={16} /><input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("search")} aria-label={t("searchLabel")} /></label>
        <label className="static-field"><SlidersHorizontal size={15} /><select value={technology} onChange={(event) => setTechnology(event.target.value)} aria-label={t("filterTechnology")}><option value="">{t("filterTechnology")}</option>{technologies.map((item) => <option key={item} value={item}>{item}</option>)}</select><ChevronDown size={14} aria-hidden="true" /></label>
        <label className="static-field"><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label={t("filterCategory")}><option value="">{t("allCategories")}</option>{categories.map((item) => <option key={item} value={item}>{item}</option>)}</select><ChevronDown size={14} aria-hidden="true" /></label>
        <label className="static-field project-featured-toggle"><input type="checkbox" checked={featuredFirst} onChange={(event) => setFeaturedFirst(event.target.checked)} />{t("featuredFirst")}</label>
      </div>
      <div className="project-categories" aria-label={t("all")}>
        {[{ value: "", label: t("all") }, ...categories.map((value) => ({ value, label: value }))].map((item) => <button type="button" key={item.value || "all"} className={`category-pill${category === item.value ? " selected" : ""}`} aria-pressed={category === item.value} onClick={() => setCategory(item.value)}>{item.label}</button>)}
      </div>
      <p className="project-count">{t("projectCount", { count: filteredProjects.length })}</p>
      {projects.length ? filteredProjects.length ? <div className="project-grid">{filteredProjects.map((project, index) => <ProjectCard key={project.slug} project={project} projectNumber={index + 1} />)}</div> : <section className="project-empty-state" role="status"><h2>{t("noMatchingProjects")}</h2><button type="button" onClick={() => { setSearch(""); setTechnology(""); setCategory(""); }}>{t("clearFilters")}</button></section> : <section className="project-empty-state" role="status"><h2>{stateText("noPublishedProjectsTitle")}</h2><p>{stateText("noPublishedProjectsDescription")}</p></section>}
    </main>
  );
}
