"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import {
  ArrowLeft, ArrowUpRight, BookOpen, Check, Code2, Database,
  ExternalLink, Github, Layers3, Palette, PlayCircle, ShieldCheck,
  X, ZoomIn,
} from "lucide-react";
import { publicProjectsApi } from "@/features/projects/services/public-projects-api";
import { ApiRequestError } from "@/lib/api/client";
import type { ProjectDto } from "@/features/projects/services/projects-api";

const featureIcons = [BookOpen, PlayCircle, Check, ShieldCheck];
const stackIcons = [Layers3, Code2, Palette, Database, Layers3, Code2];

export function ProjectDetailsContent({ slug }: { slug: string }) {
  const t = useTranslations("detail");
  const { locale } = useUiPreferences();
  const language = locale === "ar" ? "ar" : "en";
  const [project, setProject] = useState<ProjectDto | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "not-found" | "error">("loading");
  const [retryCount, setRetryCount] = useState(0);
  const [activeScreenshot, setActiveScreenshot] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    publicProjectsApi.get(slug).then((item) => {
      if (active) { setProject(item); setLoadState("ready"); }
    }).catch((error: unknown) => {
      if (active) {
        setProject(null);
        setLoadState(error instanceof ApiRequestError && error.status === 404 ? "not-found" : "error");
      }
    });
    return () => { active = false; };
  }, [slug, retryCount]);
  if (loadState !== "ready" || !project) {
    const title = loadState === "loading" ? t("loadingTitle") : loadState === "not-found" ? t("notFoundTitle") : t("loadErrorTitle");
    const description = loadState === "loading" ? t("loadingDescription") : loadState === "not-found" ? t("notFoundDescription") : t("loadErrorDescription");
    return <main className="project-detail-page detail-state-page" dir={locale === "ar" ? "rtl" : "ltr"}>
      <section className="detail-state" role={loadState === "error" ? "alert" : "status"} aria-live="polite">
        <h1>{title}</h1>
        <p>{description}</p>
        {loadState === "error" && <button className="button-primary" type="button" onClick={() => { setLoadState("loading"); setRetryCount((count) => count + 1); }}>{t("retry")}</button>}
        {loadState === "not-found" && <Link className="button-primary" href="/projects">{t("allProjects")}</Link>}
      </section>
    </main>;
  }
  const projectName = project.name[language] || project.name.en;
  const projectOverview = project.overview[language] || project.overview.en;
  const projectTechnologies = project.technologies;
  const projectFeatures = project.features[language].length ? project.features[language] : project.features.en;

  return (
    <main className="project-detail-page">
      <section className="detail-hero-section">
        <div className="container detail-container">
            <nav className="detail-breadcrumbs" aria-label={t("breadcrumbsLabel")}>
            <Link href="/#home">{t("home")}</Link><span>/</span><Link href="/projects">{t("projects")}</Link><span>/</span><span aria-current="page">{projectName}</span>
          </nav>
          <div className="detail-hero-layout">
            <div className="detail-hero-copy">
              <span className="detail-category"><span />{project.category}</span>
              <h1>{projectName}</h1>
              <p>{project.shortDescription[language] || project.shortDescription.en}</p>
              <div className="detail-hero-tags">{projectTechnologies.map((tag) => <span key={tag}>{tag}</span>)}</div>
              <div className="detail-hero-actions">
                {project.liveUrl && <a className="button-primary" href={project.liveUrl} target="_blank" rel="noreferrer">{t("liveDemo")} <ExternalLink size={15} /></a>}
                {project.repositoryUrl && <a className="button-secondary" href={project.repositoryUrl} target="_blank" rel="noreferrer"><Github size={16} /> {t("repository")}</a>}
              </div>
            </div>
            <div className="detail-hero-cover">
              {project.coverUrl && <Image src={project.coverUrl} alt={t("coverPreview", { name: projectName })} width={1360} height={768} priority sizes="(max-width: 800px) 100vw, 55vw" />}
            </div>
          </div>
        </div>
      </section>

      <section className="detail-content-section container detail-container">
        <div className="detail-overview-layout">
          <article className="detail-overview-copy">
            <h2>{t("overviewTitle")}</h2>
            <p>{projectOverview}</p>
          </article>
          <aside className="detail-information-card">
            <h3>{t("information")}</h3>
            <div className="detail-information-row"><span>{t("projectType")}</span><strong>{project.category}</strong></div>
            <div className="detail-information-row"><span>{t("technologies")}</span><strong>{projectTechnologies.join(", ")}</strong></div>
            <div className="detail-information-row"><span>{t("status")}</span><strong className="detail-status"><i />{project.status}</strong></div>
            <div className="detail-information-links">
              {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer">{t("liveDemo")} <ExternalLink size={14} /></a>}
              {project.repositoryUrl && <a href={project.repositoryUrl} target="_blank" rel="noreferrer">{t("repository")} <Github size={15} /></a>}
            </div>
          </aside>
        </div>
      </section>

      <section className="detail-features-section">
        <div className="container detail-container">
          <div className="detail-section-heading"><h2>{t("featuresTitle")}</h2><p>{t("featuresDescription")}</p></div>
          <div className="detail-feature-grid">
            {projectFeatures.map((feature, index) => {
              const Icon = featureIcons[index % featureIcons.length];
              return <article className="detail-feature-card" key={`${feature}-${index}`}><span className="detail-feature-icon"><Icon size={21} /></span><h3>{feature}</h3></article>;
            })}
          </div>
        </div>
      </section>

      <section className="detail-stack-section container detail-container">
        <div className="detail-section-heading"><h2>{t("stackTitle")}</h2><p>{t("stackDescription")}</p></div>
        <div className="detail-stack-grid">
          {projectTechnologies.map((technology, index) => {
            const Icon = stackIcons[index % stackIcons.length];
            return <div className="detail-stack-item" key={technology}><Icon size={21} aria-hidden="true" /><span>{technology}</span></div>;
          })}
        </div>
      </section>

      <section className="detail-screenshots-section">
        <div className="container detail-container">
          <div className="detail-section-heading"><h2>{t("screenshotsTitle")}</h2><p>{t("screenshotsDescription")}</p></div>
          <div className="detail-screenshot-grid">
            {project.gallery.map((screenshot, index) => (
              <button className="detail-screenshot" key={`${screenshot.url}-${index}`} type="button" onClick={() => setActiveScreenshot(screenshot.url)} aria-label={t("openScreenshot", { number: index + 1 })}>
                <Image src={screenshot.url} alt={screenshot.alt[language] || projectName} width={1360} height={768} sizes="(max-width: 720px) 100vw, 33vw" />
                <span><ZoomIn size={19} /></span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="detail-role-section container detail-container">
        <h2>{t("roleTitle")}</h2>
        <p>{project.roleDescription[language] || project.roleDescription.en}</p>
      </section>

      <nav className="detail-bottom-nav" aria-label={t("projectNavigation")}>
        <div className="container detail-container detail-bottom-nav-inner">
          <Link href="/projects"><ArrowLeft size={17} /><span>{t("back")}</span></Link>
          <Link className="detail-all-projects" href="/projects">{t("allProjects")} <ArrowUpRight size={15} /></Link>
        </div>
      </nav>

      {activeScreenshot && <div className="detail-lightbox" role="dialog" aria-modal="true" aria-label={t("screenshotPreview")} onClick={() => setActiveScreenshot(null)}>
        <button type="button" className="detail-lightbox-close" aria-label={t("closePreview")} onClick={() => setActiveScreenshot(null)}><X size={22} /></button>
        <Image src={activeScreenshot} alt={t("coverPreview", { name: projectName })} width={1360} height={768} onClick={(event) => event.stopPropagation()} />
      </div>}
    </main>
  );
}
