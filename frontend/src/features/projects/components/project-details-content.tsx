"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import {
  ArrowLeft, ArrowUpRight, Code2, Database,
  ExternalLink, Github, Layers3, Palette,
  X, ZoomIn,
} from "lucide-react";
import { publicProjectsApi } from "@/features/projects/services/public-projects-api";
import { ApiRequestError } from "@/lib/api/client";
import type { ProjectDto } from "@/features/projects/services/projects-api";
import { ProjectScrollStory } from "@/features/projects/components/project-scroll-story";
import { ProjectCinematicVisual } from "@/features/projects/components/project-cinematic-visual";

const stackIcons = [Layers3, Code2, Palette, Database, Layers3, Code2];

export function ProjectDetailsContent({ slug }: { slug: string }) {
  const t = useTranslations("detail");
  const { locale } = useUiPreferences();
  const language = locale === "ar" ? "ar" : "en";
  const [project, setProject] = useState<ProjectDto | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "not-found" | "error">("loading");
  const [retryCount, setRetryCount] = useState(0);
  const [activeScreenshot, setActiveScreenshot] = useState<{ url: string; alt: string } | null>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement>(null);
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
  useEffect(() => {
    if (!activeScreenshot) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = "hidden";
    lightboxCloseRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveScreenshot(null);
        return;
      }
      if (event.key !== "Tab" || !lightboxRef.current) return;
      const focusable = Array.from(lightboxRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex='-1'])"));
      if (!focusable.length) {
        event.preventDefault();
        lightboxRef.current.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [activeScreenshot]);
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
  const projectSlides = [
    ...(project.coverUrl ? [{ url: project.coverUrl, alt: t("coverPreview", { name: projectName }) }] : []),
    ...project.gallery.map((image) => ({ url: image.url, alt: image.alt[language] || projectName })),
  ];

  return (
    <main className="project-detail-page">
      <div className="detail-cinematic-layout container detail-container">
        <ProjectCinematicVisual
          variant="hero"
          projectName={projectName}
          category={project.category}
          slides={projectSlides}
          coverAlt={t("coverPreview", { name: projectName })}
        />

        <div className="detail-cinematic-content">
          <section className="detail-hero-section">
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
          </div>
          </section>
        </div>

        <ProjectScrollStory
          projectName={projectName}
          category={project.category}
          slides={projectSlides}
          coverAlt={t("coverPreview", { name: projectName })}
          overview={projectOverview}
          technologies={projectTechnologies}
          status={project.status}
          features={projectFeatures}
          labels={{ overviewTitle: t("overviewTitle"), information: t("information"), projectType: t("projectType"), technologies: t("technologies"), status: t("status"), featuresTitle: t("featuresTitle"), featuresDescription: t("featuresDescription"), projectCaseStudy: t("projectCaseStudy"), featuresUnit: t("featuresUnit"), overviewChapter: t("overviewChapter"), capabilitiesChapter: t("capabilitiesChapter") }}
        />
      </div>

      <div className="detail-fullwidth-sections">
      <section className="detail-stack-section">
        <div className="container detail-container">
        <div className="detail-section-heading"><h2>{t("stackTitle")}</h2><p>{t("stackDescription")}</p></div>
        <div className="detail-stack-grid">
          {projectTechnologies.map((technology, index) => {
            const Icon = stackIcons[index % stackIcons.length];
            return <div className="detail-stack-item" key={technology}><Icon size={21} aria-hidden="true" /><span>{technology}</span></div>;
          })}
        </div>
        </div>
      </section>

      <section className="detail-screenshots-section">
          <div className="container detail-container">
          <div className="detail-section-heading"><h2>{t("screenshotsTitle")}</h2><p>{t("screenshotsDescription")}</p></div>
          <div className="detail-screenshot-grid">
            {project.gallery.map((screenshot, index) => (
              <button className="detail-screenshot" key={`${screenshot.url}-${index}`} type="button" onClick={() => setActiveScreenshot({ url: screenshot.url, alt: screenshot.alt[language] || projectName })} aria-label={t("openScreenshot", { number: index + 1 })}>
                <Image src={screenshot.url} alt={screenshot.alt[language] || projectName} width={1360} height={768} sizes="(max-width: 720px) 100vw, 33vw" />
                <span><ZoomIn size={19} /></span>
              </button>
            ))}
          </div>
          </div>
      </section>

      <section className="detail-role-section">
        <div className="container detail-container">
        <h2>{t("roleTitle")}</h2>
        <p>{project.roleDescription[language] || project.roleDescription.en}</p>
        </div>
      </section>
      </div>

      <nav className="detail-bottom-nav" aria-label={t("projectNavigation")}>
        <div className="container detail-container detail-bottom-nav-inner">
          <Link href="/projects"><ArrowLeft size={17} /><span>{t("back")}</span></Link>
          <Link className="detail-all-projects" href="/projects">{t("allProjects")} <ArrowUpRight size={15} /></Link>
        </div>
      </nav>

      {activeScreenshot && <div ref={lightboxRef} tabIndex={-1} className="detail-lightbox" role="dialog" aria-modal="true" aria-label={t("screenshotPreview")} onClick={() => setActiveScreenshot(null)}>
        <button ref={lightboxCloseRef} type="button" className="detail-lightbox-close" aria-label={t("closePreview")} onClick={() => setActiveScreenshot(null)}><X size={22} /></button>
        <Image src={activeScreenshot.url} alt={activeScreenshot.alt} width={1360} height={768} onClick={(event) => event.stopPropagation()} />
      </div>}
    </main>
  );
}
