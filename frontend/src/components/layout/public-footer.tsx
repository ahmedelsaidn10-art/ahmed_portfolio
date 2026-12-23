"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Github, Linkedin, Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import { publicPortfolioApi } from "@/features/portfolio/public-portfolio-api";

export function PublicFooter() {
  const t = useTranslations("footer");
  const nav = useTranslations("header");
  const [socialLinks, setSocialLinks] = useState<{ label: string; url: string }[]>([]);
  useEffect(() => { let active = true; publicPortfolioApi.get().then((data) => { if (active) setSocialLinks(data.profile?.socialLinks ?? []); }).catch(() => {}); return () => { active = false; }; }, []);
  const github = socialLinks.find((link) => link.label.toLowerCase() === "github")?.url;
  const linkedin = socialLinks.find((link) => link.label.toLowerCase() === "linkedin")?.url;
  const email = socialLinks.find((link) => link.label.toLowerCase() === "email")?.url;
  return (
    <footer className="site-footer">
      <div className="footer-content container">
        <p className="footer-cta">{t("ctaLine")}<span className="footer-cta-dot">.</span></p>
        <div className="footer-columns">
          <nav className="footer-column" aria-label={nav("navigation")}>
            <span className="footer-column-title">{t("navTitle")}</span>
            <Link href="/#home">{nav("home")}</Link>
            <Link href="/#about">{nav("about")}</Link>
            <Link href="/projects">{nav("projects")}</Link>
            <Link href="/#contact">{nav("contact")}</Link>
          </nav>
          <div className="footer-column">
            <span className="footer-column-title">{t("socialTitle")}</span>
            {github && <a href={github}>GitHub</a>}
            {linkedin && <a href={linkedin}>LinkedIn</a>}
            {email && <a href={email.startsWith("mailto:") ? email : `mailto:${email}`}>{t("emailLabel")}</a>}
            <span className="footer-socials" aria-label={t("socialLinks")}>
              {github && <a href={github} aria-label="GitHub"><Github size={16} /></a>}
              {linkedin && <a href={linkedin} aria-label="LinkedIn"><Linkedin size={16} /></a>}
              {email && <a href={email.startsWith("mailto:") ? email : `mailto:${email}`} aria-label="Email"><Mail size={16} /></a>}
            </span>
          </div>
        </div>
        <div className="footer-bottom">
          <span className="footer-credit">{t("credit")}</span>
          <span className="footer-copyright"><bdi dir="ltr">© {new Date().getFullYear()}</bdi><span>{t("copyright")}</span></span>
        </div>
      </div>
    </footer>
  );
}
