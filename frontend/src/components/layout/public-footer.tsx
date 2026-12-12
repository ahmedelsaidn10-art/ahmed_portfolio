"use client";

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
        <div className="footer-about">
          <Link className="brand" href="/#home">
            Portfolio<span className="brand-mark">.</span>
          </Link>
          <p>{t("description")}</p>
        </div>
        <nav className="footer-nav" aria-label={nav("navigation")}>
          <Link href="/#home">{nav("home")}</Link><Link href="/#about">{nav("about")}</Link><Link href="/projects">{nav("projects")}</Link><Link href="/#contact">{nav("contact")}</Link>
        </nav>
        <div className="footer-meta"><div className="footer-socials" aria-label={t("socialLinks")}>
          {github && <a href={github} aria-label="GitHub"><Github size={17} /></a>}
          {linkedin && <a href={linkedin} aria-label="LinkedIn"><Linkedin size={17} /></a>}
          {email && <a href={email.startsWith("mailto:") ? email : `mailto:${email}`} aria-label="Email"><Mail size={17} /></a>}
        </div><span>{t("copyright")}</span></div>
      </div>
    </footer>
  );
}
