"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { ArrowRight, Edit3, FolderOpen, Inbox, Mail, Plus, Zap } from "lucide-react";
import { portfolioProjects } from "@/features/portfolio/portfolio-data";
import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api/client";
import { projectsApi } from "@/features/projects/services/projects-api";
import { toPortfolioProject } from "@/features/projects/services/public-projects-api";
import { PageLoadError, PageLoading } from "@/components/shared/data-state";

type DashboardData = { counts: { projects: number; skills: number; messages: number; unreadMessages: number }; recentMessages: { id: string; senderName: string; email: string; subject: string; preview: string; isRead: boolean; receivedAt: string }[] };

export default function AdminDashboardPage() {
  const t = useTranslations("adminOverview");
  const [projects, setProjects] = useState<typeof portfolioProjects>([]);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const stateText = useTranslations("asyncState");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => { let active = true; Promise.all([apiRequest<{ data: DashboardData }>("admin/dashboard"), projectsApi.list()]).then(([result, items]) => { if (!active) return; setDashboard(result.data); setProjects(items.map((item) => toPortfolioProject(item))); }).catch(() => { if (active) setLoadError(true); }).finally(() => { if (active) setIsLoading(false); }); return () => { active = false; }; }, [reloadKey]);
  function retryLoading() { setIsLoading(true); setLoadError(false); setReloadKey((key) => key + 1); }
  if (isLoading) return <PageLoading label={stateText("loadingDashboard")} />;
  if (loadError) return <PageLoadError title={stateText("loadErrorTitle")} description={stateText("loadErrorDescription")} retryLabel={stateText("retry")} onRetry={retryLoading} />;
  const stats = [
    { label: t("totalProjects"), value: dashboard?.counts.projects ?? projects.length, icon: FolderOpen, tone: "indigo" },
    { label: t("totalSkills"), value: dashboard?.counts.skills ?? 0, icon: Zap, tone: "cyan" },
    { label: t("totalMessages"), value: dashboard?.counts.messages ?? 0, icon: Mail, tone: "violet" },
    { label: t("unreadMessages"), value: dashboard?.counts.unreadMessages ?? 0, icon: Inbox, tone: "amber" },
  ];
  const actions = [
    { title: t("addProject"), description: t("addProjectDescription"), button: t("createProject"), href: "/admin/projects/new", icon: FolderOpen, actionIcon: Plus, tone: "indigo" },
    { title: t("addSkill"), description: t("addSkillDescription"), button: t("addSkillButton"), href: "/admin/skills", icon: Zap, actionIcon: Plus, tone: "cyan" },
    { title: t("viewMessages"), description: t("viewMessagesDescription"), button: t("openInbox"), href: "/admin/messages", icon: Inbox, actionIcon: ArrowRight, tone: "violet" },
  ];

  return (
    <main className="admin-overview-content">
      <section className="admin-stat-grid" aria-label={t("statistics")}>
        {stats.map(({ label, value, icon: Icon, tone }) => <article className="admin-stat-card" key={label}>
          <div className={`admin-stat-icon tone-${tone}`}><Icon size={19} /></div>
          <div className="admin-stat-details"><span>{label}</span><strong>{value}</strong></div>
          <span className={`admin-stat-indicator tone-${tone}`} aria-hidden="true" />
        </article>)}
      </section>

      <section className="admin-overview-section">
        <h2>{t("quickActions")}</h2>
        <div className="admin-quick-action-grid">
          {actions.map(({ title, description, button, href, icon: Icon, actionIcon: ActionIcon, tone }) => <article className="admin-quick-action-card" key={title}>
            <div><span className={`admin-quick-action-icon tone-${tone}`}><Icon size={20} /></span><h3>{title}</h3><p>{description}</p></div>
            <Link href={href}>{button}<ActionIcon size={15} /></Link>
          </article>)}
        </div>
      </section>

      <section className="admin-overview-section">
        <div className="admin-overview-section-heading"><h2>{t("recentMessages")}</h2><Link href="/admin/messages">{t("viewAllMessages")}<ArrowRight size={15} /></Link></div>
        <div className="admin-recent-message-list">
          {(dashboard?.recentMessages ?? []).map((message) => <article className="admin-recent-message-card" key={message.id}>
            <div className="admin-message-sender"><span className="admin-message-avatar">{message.senderName.slice(0, 1)}</span><div><strong>{message.senderName}</strong><span>{message.email}</span></div></div>
            <div className="admin-message-content"><h3>{message.subject}</h3><p>{message.preview}</p></div>
            <div className="admin-message-meta"><span>{message.receivedAt ? new Date(message.receivedAt).toLocaleDateString() : t("today")}</span><b>{!message.isRead && <><i />{t("unread")}</>}</b></div>
          </article>)}
        </div>
      </section>

      <section className="admin-overview-section admin-recent-projects-section">
        <div className="admin-overview-section-heading"><h2>{t("recentProjects")}</h2><Link href="/admin/projects">{t("viewAllProjects")}<ArrowRight size={15} /></Link></div>
        <div className="admin-recent-project-grid">
          {projects.slice(0, 1).map((project) => <article className="admin-recent-project-card" key={project.slug}>
            <Link href={`/admin/projects/edit/${project.slug}`} className="admin-recent-project-image">{project.cover ? <Image src={project.cover} alt={t("projectCover", { name: project.shortTitle })} width={640} height={360} sizes="(max-width: 720px) 100vw, 33vw" /> : <span className="admin-project-cover-placeholder" aria-hidden="true" />}<span>{project.category}</span><b>{t("published")}</b></Link>
            <div className="admin-recent-project-info"><div><h3>{project.shortTitle}</h3><div className="admin-project-tech-tags">{project.technologies.slice(0, 3).map((technology) => <span key={technology}>{technology}</span>)}</div></div><Link className="admin-edit-project" href={`/admin/projects/edit/${project.slug}`} aria-label={t("editProject", { name: project.shortTitle })}><Edit3 size={16} /></Link></div>
          </article>)}
        </div>
      </section>
    </main>
  );
}
