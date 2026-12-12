"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft, ArrowLeftRight, Bell, ChevronDown, ChevronLeft, ChevronRight, CircleUserRound,
  FolderOpen, GraduationCap, LayoutDashboard, LogOut, Mail,
  Menu, Moon, Settings, Sun, UserRound, X, Zap, Layers3,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import { apiRequest } from "@/lib/api/client";

const sidebarItems = [
  { key: "overview", href: "/admin", icon: LayoutDashboard },
  { key: "projects", href: "/admin/projects", icon: FolderOpen },
  { key: "about", href: "/admin/about", icon: UserRound },
  { key: "skills", href: "/admin/skills", icon: Zap },
  { key: "services", href: "/admin/services", icon: Layers3 },
  { key: "experience", href: "/admin/experience", icon: GraduationCap },
  { key: "messages", href: "/admin/messages", icon: Mail },
  { key: "settings", href: "/admin/settings", icon: Settings },
] as const;

export function AdminDashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const t = useTranslations("adminDashboard");
  const projectFormT = useTranslations("adminProjectForm");
  const pathname = usePathname();
  const { locale, theme, toggleLocale, toggleTheme } = useUiPreferences();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    let active = true;
    apiRequest("auth/me").then(() => {
      if (active) setSessionReady(true);
    }).catch(() => {
      if (active) router.replace("/admin/login");
    });
    return () => { active = false; };
  }, [router]);

  async function signOut() {
    try { await apiRequest("auth/logout", { method: "POST" }); } catch { /* A stale session is cleared by the server. */ }
    router.replace("/admin/login");
  }

  const pageKey = pathname === "/admin" ? "overview" : sidebarItems.find((item) => item.href !== "/admin" && pathname.startsWith(item.href))?.key ?? "overview";
  const projectEditorMode = pathname.startsWith("/admin/projects/new") ? "add" : pathname.startsWith("/admin/projects/edit/") ? "edit" : null;
  const PageIcon = sidebarItems.find((item) => item.key === pageKey)?.icon ?? LayoutDashboard;
  const pageTitle = projectEditorMode === "add" ? t("addProjectTitle")
    : projectEditorMode === "edit" ? t("editProjectTitle")
    : pageKey === "projects" ? t("projectsTitle")
    : pageKey === "about" ? t("aboutTitle")
    : pageKey === "skills" ? t("skillsTitle")
    : pageKey === "services" ? t("servicesTitle")
    : pageKey === "experience" ? t("experienceTitle")
    : pageKey === "messages" ? t("messagesTitle")
    : pageKey === "settings" ? t("settingsTitle")
    : t("overviewTitle");
  const pageSubtitle = projectEditorMode === "add" ? t("addProjectDescription")
    : projectEditorMode === "edit" ? t("editProjectDescription")
    : pageKey === "projects" ? t("projectsDescription")
    : pageKey === "about" ? t("aboutDescription")
    : pageKey === "skills" ? t("skillsDescription")
    : pageKey === "services" ? t("servicesDescription")
    : pageKey === "experience" ? t("experienceDescription")
    : pageKey === "messages" ? t("messagesDescription")
    : t("welcome");

  if (!sessionReady) return <main className="admin-session-check" role="status">{locale === "ar" ? "جارٍ التحقق من جلسة المسؤول…" : "Checking admin session…"}</main>;

  return (
    <div className={`admin-dashboard-shell${collapsed ? " is-collapsed" : ""}`}>
      {mobileOpen && <button className="admin-sidebar-backdrop" type="button" aria-label={t("closeMenu")} onClick={() => setMobileOpen(false)} />}
      <aside className={`admin-sidebar${mobileOpen ? " is-mobile-open" : ""}`} aria-label={t("sidebarLabel")}>
        <div className="admin-sidebar-brand-row">
          <Link href="/admin" className="admin-sidebar-brand" aria-label={t("brandHome")}><span className="admin-sidebar-brand-full">Portfolio<span>.</span></span><span className="admin-sidebar-brand-mark">P<span>.</span></span></Link>
          <button className="admin-sidebar-collapse" type="button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? t("expandSidebar") : t("collapseSidebar")} title={collapsed ? t("expandSidebar") : t("collapseSidebar")}>
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
          </button>
          <button className="admin-sidebar-mobile-close" type="button" onClick={() => setMobileOpen(false)} aria-label={t("closeMenu")}><X size={18} /></button>
        </div>

        <nav className="admin-sidebar-nav">
          {sidebarItems.map(({ key, href, icon: Icon }) => {
            const active = key === "overview" ? pathname === "/admin" : pathname.startsWith(href);
            return <Link key={key} className={`admin-sidebar-link${active ? " is-active" : ""}`} href={href} title={collapsed ? t(key) : undefined} aria-current={active ? "page" : undefined} onClick={() => setMobileOpen(false)}>
              <Icon size={18} /><span>{t(key)}</span>
            </Link>;
          })}
        </nav>

        <div className="admin-sidebar-bottom">
          <button className="admin-sidebar-link admin-logout-button" type="button" title={collapsed ? t("logout") : undefined} onClick={signOut}><LogOut size={18} /><span>{t("logout")}</span></button>
        </div>
      </aside>

      <div className="admin-dashboard-main-column">
        <header className="admin-dashboard-header">
          <div className={`admin-header-title-wrap${projectEditorMode ? " is-project-editor" : ""}`}>
            <button className="admin-mobile-menu-toggle" type="button" onClick={() => setMobileOpen(true)} aria-label={t("openMenu")}><Menu size={20} /></button>
            {projectEditorMode ? <Link className="admin-editor-header-back" href="/admin/projects" aria-label={projectFormT("backToProjects")}><ArrowLeft size={17} /></Link> : <span className="admin-current-page-icon"><PageIcon size={19} /></span>}
            <div className="admin-header-title-copy"><h1>{pageTitle}</h1>{!projectEditorMode && <p>{pageSubtitle}</p>}</div>
          </div>
          <div className="admin-header-actions">
            {projectEditorMode && <Link className="admin-editor-mode-switch" href={projectEditorMode === "add" ? "/admin/projects" : "/admin/projects/new"}><ArrowLeftRight size={15} />{projectFormT(projectEditorMode === "add" ? "switchToEdit" : "switchToAdd")}</Link>}
            <button type="button" className="admin-header-language" onClick={toggleLocale} aria-label={t("switchLanguage")}><span className={locale === "en" ? "is-current" : ""}>EN</span><span>/</span><span className={locale === "ar" ? "is-current" : ""}>AR</span></button>
            <button type="button" className="admin-header-icon" onClick={toggleTheme} aria-label={theme === "dark" ? t("switchToLight") : t("switchToDark")}>{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button>
            <div className="admin-header-popover-wrap">
              <button type="button" className={`admin-header-icon admin-notifications-button${notificationsOpen ? " is-open" : ""}`} onClick={() => { setNotificationsOpen((open) => !open); setProfileOpen(false); }} aria-label={t("notifications")} aria-expanded={notificationsOpen}>
                <Bell size={17} /><i />
              </button>
              {notificationsOpen && <div className="admin-header-popover admin-notifications-popover"><h2>{t("notifications")}</h2><p>{t("noNotifications")}</p></div>}
            </div>
            <div className="admin-header-popover-wrap admin-profile-wrap">
              <button type="button" className="admin-profile-button" onClick={() => { setProfileOpen((open) => !open); setNotificationsOpen(false); }} aria-expanded={profileOpen}>
                <span className="admin-profile-avatar"><CircleUserRound size={21} /></span><span className="admin-profile-name">{t("admin")}</span><ChevronDown size={15} />
              </button>
              {profileOpen && <div className="admin-header-popover admin-profile-popover"><Link href="/admin/settings" onClick={() => setProfileOpen(false)}><Settings size={15} />{t("settings")}</Link><button type="button" onClick={signOut}><LogOut size={15} />{t("logout")}</button></div>}
            </div>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
