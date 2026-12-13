"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useUiPreferences } from "@/providers/ui-preferences-provider";

export function PublicHeader() {
  const t = useTranslations("header");
  const { locale, theme, toggleLocale, toggleTheme } = useUiPreferences();
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const links = [
    { label: t("home"), href: "/#home", key: "home" },
    { label: t("about"), href: "/#about", key: "about" },
    { label: t("skills"), href: "/#skills", key: "skills" },
    { label: t("services"), href: "/#services", key: "services" },
    { label: t("projects"), href: "/projects", key: "projects" },
    { label: t("experience"), href: "/#experience", key: "experience" },
    { label: t("contact"), href: "/#contact", key: "contact" },
  ];

  useEffect(() => {
    if (pathname !== "/") {
      return;
    }

    const sectionIds = ["home", "about", "skills", "services", "projects", "experience", "contact"];
    const updateActiveSection = () => {
      let current = "home";
      for (const id of sectionIds) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= 150) current = id;
      }
      setActiveSection(current);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("hashchange", updateActiveSection);
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("hashchange", updateActiveSection);
    };
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setMobileMenuOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen]);

  const currentActiveSection = pathname === "/"
    ? activeSection
    : pathname.startsWith("/projects") ? "projects" : "";

  return (
    <div className="site-header-wrap">
      <header className="site-header container">
        <Link className="brand" href="/#home" aria-label="Portfolio home">
          Portfolio<span className="brand-mark">.</span>
        </Link>

        <nav id="public-navigation" className={`header-nav${mobileMenuOpen ? " is-open" : ""}`} aria-label={t("navigation")}>
          {links.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              aria-current={link.key === currentActiveSection ? (pathname === "/projects" ? "page" : "location") : undefined}
              onClick={() => setMobileMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <button className="locale-switch" type="button" onClick={toggleLocale} aria-label={t("switchLanguage")}>
            <span className="selected">{locale === "en" ? "AR" : "EN"}</span>
          </button>
          <button className="icon-button" type="button" onClick={toggleTheme} aria-label={theme === "dark" ? t("switchToLight") : t("switchToDark")}>
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <Link className="header-cta" href="/#contact">{t("letsTalk")}</Link>
          <button className="icon-button mobile-menu-button" type="button" aria-label={t("navigation")} aria-expanded={mobileMenuOpen} aria-controls="public-navigation" onClick={() => setMobileMenuOpen((open) => !open)}>
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>
    </div>
  );
}
