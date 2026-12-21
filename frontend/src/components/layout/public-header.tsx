"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Globe, Menu, Moon, SlidersHorizontal, Sun, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useUiPreferences } from "@/providers/ui-preferences-provider";

export function PublicHeader() {
  const t = useTranslations("header");
  const { locale, theme, toggleLocale, toggleTheme } = useUiPreferences();
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const preferencesRef = useRef<HTMLDivElement>(null);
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
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!preferencesOpen) return;
    const closePreferences = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent) {
        if (event.key === "Escape") setPreferencesOpen(false);
        return;
      }
      if (preferencesRef.current && !preferencesRef.current.contains(event.target as Node)) setPreferencesOpen(false);
    };
    document.addEventListener("mousedown", closePreferences);
    document.addEventListener("keydown", closePreferences);
    return () => {
      document.removeEventListener("mousedown", closePreferences);
      document.removeEventListener("keydown", closePreferences);
    };
  }, [preferencesOpen]);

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
    <div className="site-header-wrap" data-scrolled={scrolled ? "true" : undefined}>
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
          <div className="header-preferences" ref={preferencesRef}>
            <button
              className="icon-button"
              type="button"
              aria-haspopup="menu"
              aria-expanded={preferencesOpen}
              aria-controls="header-preferences-menu"
              aria-label={t("switchLanguage")}
              onClick={() => setPreferencesOpen((open) => !open)}
            >
              <SlidersHorizontal size={17} />
            </button>
            {preferencesOpen && (
              <div className="header-preferences-menu" id="header-preferences-menu" role="menu">
                <button role="menuitem" type="button" onClick={() => { toggleLocale(); setPreferencesOpen(false); }} aria-label={t("switchLanguage")}>
                  <Globe size={15} />
                  <span className="header-preference-value">{locale === "en" ? "AR" : "EN"}</span>
                </button>
                <button role="menuitem" type="button" onClick={() => { toggleTheme(); setPreferencesOpen(false); }} aria-label={theme === "dark" ? t("switchToLight") : t("switchToDark")}>
                  {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
                  <span className="header-preference-value">{theme === "dark" ? "Light" : "Dark"}</span>
                </button>
              </div>
            )}
          </div>
          <Link className="header-cta" href="/#contact">{t("letsTalk")}</Link>
          <button className="icon-button mobile-menu-button" type="button" aria-label={t("navigation")} aria-expanded={mobileMenuOpen} aria-controls="public-navigation" onClick={() => setMobileMenuOpen((open) => !open)}>
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>
    </div>
  );
}
