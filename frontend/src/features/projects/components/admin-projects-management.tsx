"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Check, Eye, FolderOpen, Globe2, LoaderCircle, Pencil, Plus, RefreshCw, Search, Trash2, X } from "lucide-react";
import { portfolioProjects } from "@/features/portfolio/portfolio-data";
import { projectsApi, type ProjectDto } from "@/features/projects/services/projects-api";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import { PageLoadError, PageLoading } from "@/components/shared/data-state";

type ProjectStatus = "Published" | "Draft";
type ManagedProject = (typeof portfolioProjects)[number] & { id: string; status: ProjectStatus };
type Filter = "all" | ProjectStatus | "Featured";
const fromApi = (project: ProjectDto): ManagedProject => ({ id: project.id, slug: project.slug, title: project.name.en, shortTitle: project.name.en, summary: project.shortDescription.en, description: project.overview.en, category: project.category, featured: project.featured, cover: project.coverUrl || "", technologies: project.technologies, overview: project.overview.en, feature: { title: project.features.en[0] ?? "", description: "" }, role: "", roleDescription: project.roleDescription.en, screenshots: project.gallery.map((image) => ({ src: image.url, alt: image.alt.en })), demoUrl: project.liveUrl ?? "", repositoryUrl: project.repositoryUrl ?? "", status: project.status === "published" ? "Published" : "Draft" });

export function AdminProjectsManagement() {
  const { locale } = useUiPreferences();
  const t = useTranslations("adminProjects");
  const [projects, setProjects] = useState<ManagedProject[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [deleteTarget, setDeleteTarget] = useState<ManagedProject | null>(null);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [apiError, setApiError] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const stateText = useTranslations("asyncState");

  const loadProjects = async (active = true) => { try { const items = await projectsApi.list(); if (active) setProjects(items.map(fromApi)); } catch { if (active) setApiError(true); } finally { if (active) setPreviewLoading(false); } };
  useEffect(() => {
    let active = true;
    projectsApi.list().then((items) => { if (active) setProjects(items.map(fromApi)); })
      .catch(() => { if (active) setApiError(true); })
      .finally(() => { if (active) setPreviewLoading(false); });
    return () => { active = false; };
  }, []);

  const publishedCount = projects.filter((project) => project.status === "Published").length;
  const draftCount = projects.filter((project) => project.status === "Draft").length;
  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesFilter = filter === "all" || (filter === "Featured" ? project.featured : project.status === filter);
      const matchesQuery = !query || `${project.shortTitle} ${project.summary} ${project.category} ${project.technologies.join(" ")}`.toLowerCase().includes(query);
      return matchesFilter && matchesQuery;
    });
  }, [filter, projects, search]);

  function previewLoadingState() { setPreviewLoading(true); setApiError(false); void loadProjects(); }

  const stats = [
    { label: t("totalProjects"), value: projects.length, icon: FolderOpen, tone: "indigo" },
    { label: t("publishedProjects"), value: publishedCount, icon: Globe2, tone: "green" },
    { label: t("draftProjects"), value: draftCount, icon: Pencil, tone: "amber" },
  ];
  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: t("allProjects") },
    { key: "Published", label: t("published") },
    { key: "Draft", label: t("draft") },
    { key: "Featured", label: t("featured") },
  ];

  if (previewLoading) return <PageLoading label={stateText("loadingProjects")} />;
  if (apiError) return <PageLoadError title={stateText("loadErrorTitle")} description={stateText("loadErrorDescription")} retryLabel={stateText("retry")} onRetry={previewLoadingState} />;

  return (
    <main className="admin-projects-page">
      {apiError && <div className="admin-project-api-warning" role="alert">{locale === "ar" ? "تعذر الاتصال بخدمة المشاريع. البيانات المعروضة للمعاينة فقط." : "Could not connect to the projects API. Displayed data is preview only."}</div>}
      <section className="admin-project-stats" aria-label={t("statistics")}>
        {stats.map(({ label, value, icon: Icon, tone }) => <article className="admin-project-stat" key={label}>
          <div><span>{label}</span><strong>{value}</strong></div>
          <span className={`admin-project-stat-icon is-${tone}`}><Icon size={21} /></span>
        </article>)}
      </section>

      <section className="admin-project-tools" aria-label={t("actionsAndFilters")}>
        <div className="admin-project-tools-top">
          <label className="admin-project-search">
            <Search size={17} aria-hidden="true" />
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("searchPlaceholder")} aria-label={t("searchLabel")} />
          </label>
          <Link className="admin-add-project" href="/admin/projects/new"><Plus size={18} />{t("addNewProject")}</Link>
        </div>
        <div className="admin-project-tools-bottom">
          <div className="admin-project-filters" role="tablist" aria-label={t("projectStatusFilters")}>
            {filters.map(({ key, label }) => <button key={key} type="button" role="tab" aria-selected={filter === key} className={filter === key ? "is-selected" : ""} onClick={() => setFilter(key)}>{label}</button>)}
          </div>
          <button className="admin-project-loading-preview" type="button" onClick={previewLoadingState} aria-label={t("previewLoadingState")} title={t("previewLoadingState")}>
            {previewLoading ? <LoaderCircle size={16} className="is-spinning" /> : <RefreshCw size={16} />}
            <span className="sr-only">{t("previewLoadingState")}</span>
          </button>
        </div>
      </section>

      {previewLoading ? <div className="admin-project-card-grid" aria-live="polite" aria-busy="true" aria-label={t("loadingProjects")}>
        {Array.from({ length: 3 }, (_, index) => <div className="admin-project-skeleton" key={index}><div /><section><i /><i /><i /></section></div>)}
      </div> : filteredProjects.length > 0 ? <section className="admin-project-card-grid" aria-label={t("managedProjects")}>
        {filteredProjects.map((project, index) => <article className="admin-managed-project-card" key={project.slug}>
          <div className="admin-managed-project-cover">
            {project.cover ? <Image src={project.cover} alt={t("projectCover", { name: project.shortTitle })} width={720} height={405} sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 33vw" /> : <span className="admin-project-cover-placeholder" aria-hidden="true" />}
            <span className="admin-project-number">#{index + 1}</span>
          </div>
          <div className="admin-managed-project-body">
            <div className="admin-project-badges">
              <span className="admin-project-category">{project.category}</span>
              <span className={`admin-project-status is-${project.status.toLowerCase()}`}>{project.status === "Published" ? t("published") : t("draft")}</span>
            </div>
            <div className="admin-project-copy">
              <h2>{project.shortTitle}</h2>
              <p>{project.summary}</p>
            </div>
            <div className="admin-project-tech-list">{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
            {project.featured && <span className="admin-project-featured"><Check size={13} />{t("featured")}</span>}
          </div>
          <footer className="admin-managed-project-footer">
            <Link href={`/admin/projects/edit/${project.slug}`}><Pencil size={14} />{t("editProject")}</Link>
            <div>
              <Link className="admin-project-icon-action" href={`/projects/${project.slug}`} aria-label={t("previewProject", { name: project.shortTitle })}><Eye size={16} /></Link>
              <button className="admin-project-icon-action is-delete" type="button" onClick={() => setDeleteTarget(project)} aria-label={t("deleteProject", { name: project.shortTitle })}><Trash2 size={16} /></button>
            </div>
          </footer>
        </article>)}
      </section> : <section className="admin-project-empty-state">
        <span><FolderOpen size={23} /></span>
        <h2>{projects.length === 0 ? t("emptyProjectsTitle") : t("emptySearchTitle")}</h2>
        <p>{projects.length === 0 ? t("emptyProjectsDescription") : t("emptySearchDescription")}</p>
        {projects.length === 0 ? <Link href="/admin/projects/new"><Plus size={17} />{t("addFirstProject")}</Link> : <button type="button" onClick={() => { setFilter("all"); setSearch(""); }}>{t("clearSearch")}</button>}
      </section>}

      {deleteTarget && <div className="admin-project-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteTarget(null); }}>
        <section className="admin-project-delete-modal" role="dialog" aria-modal="true" aria-labelledby="delete-project-title">
          <button className="admin-project-modal-close" type="button" onClick={() => setDeleteTarget(null)} aria-label={t("closeDialog")}><X size={18} /></button>
          <span className="admin-project-delete-icon"><Trash2 size={20} /></span>
          <h2 id="delete-project-title">{t("deleteConfirmationTitle")}</h2>
          <p>{t("deleteConfirmationDescription", { name: deleteTarget.shortTitle })}</p>
          <div className="admin-project-modal-actions">
            <button className="admin-project-cancel" type="button" onClick={() => setDeleteTarget(null)}>{t("cancel")}</button>
            <button className="admin-project-confirm-delete" type="button" disabled={deleteLoading} onClick={async () => { if (deleteLoading) return; setDeleteLoading(true); try { await projectsApi.remove(deleteTarget.id); setProjects((current) => current.filter((project) => project.slug !== deleteTarget.slug)); setDeleteTarget(null); setApiError(false); } catch { setApiError(true); } finally { setDeleteLoading(false); } }}>{deleteLoading ? <LoaderCircle size={15} className="is-spinning" /> : null}{deleteLoading ? stateText("loading") : t("deleteProjectAction")}</button>
          </div>
        </section>
      </div>}
    </main>
  );
}
