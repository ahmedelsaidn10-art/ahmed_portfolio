"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Database,
  GraduationCap,
  Mail,
  Monitor,
  BriefcaseBusiness,
  Workflow,
  KeyRound,
  GitBranch,
  Container,
  Send,
  Layers3,
  Triangle,
  Braces,
  PackageOpen,
  Flame,
  Boxes,
  Github,
  Linkedin,
} from "lucide-react";

import { ProjectCard } from "@/features/projects/components/project-card";
import { ContactMessageForm } from "@/features/messages/components/contact-message-form";
import { portfolioExperience, portfolioProfile, portfolioProjects, portfolioServices, portfolioSkills } from "@/features/portfolio/portfolio-data";
import { useEffect, useState } from "react";
import { publicPortfolioApi } from "@/features/portfolio/public-portfolio-api";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import { PageLoadError, PageLoading } from "@/components/shared/data-state";
import { HeroScene } from "@/features/portfolio/components/hero-scene";
import { CertificateLightbox, type CertificateInfo } from "@/features/portfolio/components/certificate-lightbox";
import { useScrollReveal } from "@/features/portfolio/components/use-scroll-reveal";
import "@/features/portfolio/components/sections-extra.css";
import "@/features/portfolio/components/sections-phase2.css";

function SectionHeading({ eyebrow, title, description, index }: { eyebrow: string; title: string; description: string; index?: string }) {
  return (
    <div className="section-heading">
      {index ? <span className="section-index">{index}</span> : null}
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );
}

function CodeWindow({ name }: { name: string }) {
  const t = useTranslations("home");
  return (
    <div className="hero-visual" aria-label="Decorative code editor illustration">
      <div className="code-window" dir="ltr">
        <div className="code-window-top">
          <div className="window-dots" aria-hidden="true"><i /><i /><i /></div>
          <span>developer.ts</span>
          <span>TS</span>
        </div>
        <div className="code-content" aria-hidden="true">
          <span className="code-line"><span className="code-gutter">01</span><span className="code-keyword">const</span> <span className="code-name">developer</span> = &#123;</span>
          <span className="code-line indent"><span className="code-gutter">02</span>name: <span className="code-string">&quot;{name}&quot;</span>,</span>
          <span className="code-line indent"><span className="code-gutter">03</span>role: <span className="code-string">&quot;Full-Stack Developer&quot;</span>,</span>
          <span className="code-line indent"><span className="code-gutter">04</span>focus: [</span>
          <span className="code-line indent"><span className="code-gutter">05</span><span className="code-string">&quot;Frontend experiences&quot;</span>,</span>
          <span className="code-line indent"><span className="code-gutter">06</span><span className="code-string">&quot;Reliable backend systems&quot;</span>,</span>
          <span className="code-line indent"><span className="code-gutter">07</span>],</span>
          <span className="code-line"><span className="code-gutter">08</span>&#125;;</span>
          <span className="code-line code-comment"><span className="code-gutter">09</span>{"// Building thoughtful digital products"}</span>
        </div>
      </div>
      <div className="floating-chip chip-top"><Monitor size={15} /> {t("responsiveInterfaces")}</div>
      <div className="floating-chip chip-bottom"><Database size={15} /> {t("endToEnd")}</div>
    </div>
  );
}

function TechIcon({ name, color }: { name: string; color: string }) {
  const common = { viewBox: "0 0 24 24", className: "tech-mark-svg", style: { color }, "aria-hidden": true as const };
  switch (name) {
    case "HTML5": return <svg {...common} fill="currentColor"><path d="M4 3l1.45 16.2L12 21l6.55-1.8L20 3H4zm12.8 5.2H9.2l.2 2h7.2l-.6 6.1L12 17.4l-4-.1-.3-3.1h2l.15 1.6 2.15.6 2.15-.6.25-2.5H7.6l-.5-5.3h9.8l-.1 2.2z" /></svg>;
    case "CSS3": return <svg {...common} fill="currentColor"><path d="M4 3l1.45 16.2L12 21l6.55-1.8L20 3H4zm12.9 5.2l-.6 6.8-4.3 1.2-4.3-1.2-.3-3.1h2l.15 1.6 2.45.7 2.45-.7.25-2.6H7.6l-.2-2h7.6l.15-1.7H7.2l-.2-2h10l-.1 1z" /></svg>;
    case "JavaScript": return <svg {...common} fill="currentColor"><rect x="3" y="3" width="18" height="18" rx="2" /><path fill="var(--background)" d="M10.5 16.2c0 1.4-.8 2.1-2.1 2.1-.9 0-1.6-.4-2-.9l1.1-.7c.2.3.4.5.9.5.5 0 .7-.2.7-.9v-4.8h1.4v4.7zm4.6 2.1c-1.3 0-2.1-.6-2.5-1.4l1.1-.7c.3.5.7.8 1.4.8.6 0 1-.3 1-.7 0-.5-.4-.7-1.1-1l-.4-.2c-1.1-.5-1.8-1-1.8-2.2 0-1.1.8-1.9 2.1-1.9 1 0 1.7.3 2.1 1.2l-1.1.7c-.2-.4-.5-.6-.9-.6-.4 0-.7.3-.7.6 0 .4.3.6 1 .9l.4.2c1.2.5 2 1.1 2 2.3 0 1.3-1 2-2.6 2z" /></svg>;
    case "TypeScript": return <svg {...common} fill="currentColor"><rect x="3" y="3" width="18" height="18" rx="2" /><path fill="#fff" d="M11.2 12.2H9.3v6.1H7.7v-6.1H5.8v-1.3h5.4v1.3zm3.6 6.2c-1.2 0-2-.5-2.4-1.2l1-.7c.3.4.7.7 1.3.7.6 0 1-.2 1-.6 0-.4-.3-.6-1-.9l-.4-.2c-1-.4-1.7-1-1.7-2.1 0-1 .8-1.8 2-1.8.9 0 1.6.3 2 1l-1 .7c-.2-.4-.5-.5-.9-.5-.4 0-.7.2-.7.6 0 .4.2.6.9.8l.4.2c1.2.5 1.9 1 1.9 2.2 0 1.2-.9 1.8-2.4 1.8z" /></svg>;
    case "React": return <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="2.1" fill="currentColor" /><ellipse cx="12" cy="12" rx="9.5" ry="4" /><ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(120 12 12)" /></svg>;
    case "Next.js": return <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9" /><path d="M9 16V8l7 10M15 8v4" /></svg>;
    case "Tailwind": return <svg {...common} fill="currentColor"><path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.5 6 12 6zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.09 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.5 12 7 12z" /></svg>;
    case "Tailwind CSS": return <TechIcon name="Tailwind" color={color} />;
    case "Node.js": return <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 2.5l8.5 4.9v9.2L12 21.5l-8.5-4.9V7.4L12 2.5zM9.5 15V9l5 6V9" /></svg>;
    case "Express.js": return <span className="tech-express-mark" aria-hidden="true">ex</span>;
    case "PostgreSQL": return <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8"><ellipse cx="12" cy="6" rx="7" ry="3" /><path d="M5 6v12c0 1.66 3.13 3 7 3s7-1.34 7-3V6M5 12c0 1.66 3.13 3 7 3s7-1.34 7-3" /></svg>;
    case "MongoDB": return <svg {...common} fill="currentColor"><path d="M12 2.5s-5.5 5.6-5.5 10.7c0 3.7 2.4 6.2 4.8 6.8v2.5h1.4v-2.5c2.4-.6 4.8-3.1 4.8-6.8C17.5 8.1 12 2.5 12 2.5z" /></svg>;
    case "REST APIs": return <Workflow className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "JWT": return <KeyRound className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "JWT Auth": return <KeyRound className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "Prisma":
    case "Prisma ORM": return <Layers3 className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "Mongoose": return <Database className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "Git":
    case "Git & GitHub": return <GitBranch className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "SQL Modeling": return <Database className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "Server Actions": return <Workflow className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "Docker": return <Container className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "Postman": return <Send className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "VS Code":
    case "Visual Studio Code": return <Braces className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "Vercel": return <Triangle className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "Express": return <Code2 className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "GitHub": return <Github className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "npm":
    case "NPM": return <PackageOpen className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "Firebase": return <Flame className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    case "Redis": return <Boxes className="tech-mark-svg" style={{ color }} aria-hidden="true" />;
    default: return <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3L4 18l8 3 8-3L12 3zM12 3v18" /></svg>;
  }
}

export default function HomePage() {
  const t = useTranslations("home");
  const { locale, applyDefaultTheme } = useUiPreferences();
  const [projects, setProjects] = useState<typeof portfolioProjects>([]);
  const [profile, setProfile] = useState(portfolioProfile);
  const [skills, setSkills] = useState(portfolioSkills.map((skill) => ({ name: skill.name, iconName: skill.name, group: skill.group })));
  const [services, setServices] = useState(portfolioServices.map((service) => ({ title: service.title, description: service.description, icon: "web" })));
  const [experience, setExperience] = useState(portfolioExperience.map((item) => ({ title: item.title, organization: item.organization, description: item.description, type: item.type })));
  const stateText = useTranslations("asyncState");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [certificate, setCertificate] = useState<CertificateInfo | null>(null);
  useEffect(() => {
    let active = true;
    publicPortfolioApi.get()
      .then((data) => {
        if (!active) return;
        applyDefaultTheme(data.settings.appearance?.defaultTheme === "light" ? "light" : "dark");
        setProjects(data.projects.map((project) => ({
          slug: project.slug, title: project.name.en, shortTitle: project.name.en,
          summary: project.shortDescription.en, description: project.shortDescription.en,
          category: project.category, featured: project.featured, cover: project.coverUrl ?? "",
          technologies: project.technologies, overview: project.shortDescription.en,
          feature: { title: "", description: "" }, role: "", roleDescription: "", screenshots: [],
          demoUrl: project.liveUrl ?? "", repositoryUrl: project.repositoryUrl ?? "",
        })));
        if (data.profile) {
          const links = data.profile.socialLinks;
          setProfile((current) => ({ ...current, name: data.profile!.name[locale] || data.profile!.name.en || data.settings.ownerName || "", role: data.profile!.title[locale] || data.profile!.title.en || data.settings.professionalTitle || "", introduction: data.profile!.mainIntroduction[locale] || data.profile!.mainIntroduction.en || "", about: data.profile!.additionalIntroduction[locale] || data.profile!.additionalIntroduction.en || "", email: links.find((link) => link.label.toLowerCase() === "email")?.url.replace(/^mailto:/, "") || "", github: links.find((link) => link.label.toLowerCase() === "github")?.url || "", linkedin: links.find((link) => link.label.toLowerCase() === "linkedin")?.url || "" }));
        }
        setSkills(data.skills.map((skill) => ({ name: skill.name.en, iconName: skill.name.en, group: skill.category })));
        setServices(data.services.map((service) => ({ title: service.name[locale] || service.name.en, description: service.description[locale] || service.description.en, icon: service.icon })));
        setExperience(data.experience.map((item) => ({ title: item.title[locale] || item.title.en, organization: item.organization[locale] || item.organization.en, description: item.description[locale] || item.description.en, type: item.type })));
      })
      .catch(() => { if (active) setLoadError(true); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [applyDefaultTheme, locale, reloadKey]);
  useScrollReveal("page-root", [isLoading, locale]);
  function retryLoading() { setIsLoading(true); setLoadError(false); setReloadKey((key) => key + 1); }
  if (isLoading) return <PageLoading label={stateText("loadingContent")} />;
  if (loadError) return <PageLoadError title={stateText("loadErrorTitle")} description={stateText("loadErrorDescription")} retryLabel={stateText("retry")} onRetry={retryLoading} />;
  const skillGroups = [...new Set(skills.map((skill) => skill.group))];
  const technologyColors: Record<string, string> = { HTML5: "#f97316", CSS3: "#0e7490", JavaScript: "#a16207", TypeScript: "#2563eb", React: "#0891b2", "Next.js": "currentColor", Tailwind: "#0891b2", "Tailwind CSS": "#0891b2", "Node.js": "#15803d", "Express.js": "currentColor", PostgreSQL: "#4338ca", MongoDB: "#15803d", Prisma: "#4f46e5", Git: "#ea580c", Docker: "#2563eb", Postman: "#ea580c", "VS Code": "#2563eb", Vercel: "currentColor", "REST APIs": "#4338ca", JWT: "#7c3aed", Mongoose: "#b91c1c", GitHub: "currentColor", npm: "#b91c1c" };

  const routeExperience = experience.find((item) => /route/i.test(item.organization));
  const otherExperience = experience.filter((item) => !/route/i.test(item.organization));
  const primaryCertificate: CertificateInfo = {
    title: routeExperience?.title ?? t("certificatePrimaryTitle"),
    organization: routeExperience?.organization ?? t("certificatePrimaryOrg"),
    description: t("certificatePrimaryAchievement"),
    type: routeExperience?.type ?? t("training"),
    image: "/images/route-academy-frontend.webp",
    date: t("certificatePrimaryDate"),
  };
  const secondaryCertificate: CertificateInfo = {
    title: t("certificateSecondaryTitle"),
    organization: t("certificateSecondaryOrg"),
    description: t("certificateSecondaryNote"),
    type: t("training"),
    image: "/images/route-academy-programming.webp",
    date: t("certificateSecondaryDate"),
  };

  return (
    <main id="page-root">
      <section className="hero" id="home">
        <HeroScene monogram="AE" />
        <div className="container hero-copy">
          <span className="eyebrow">{t("hello", { name: profile.name })}</span>
          <h1><span className="hero-title-line">{profile.role}</span><span className="hero-title-line gradient-text">{t("tagline")}</span></h1>
          <p>{profile.introduction}</p>
          <div className="hero-meta"><span>{t("availability")}</span><span>{t("location")}</span></div>
          <div className="hero-actions">
            <Link className="button-primary" href="/projects">{t("exploreWork")} <ArrowRight size={16} /></Link>
            <Link className="button-secondary" href="#contact">{t("letsTalk")} <ArrowUpRight size={15} /></Link>
          </div>
          <div className="social-links">
            <a href={profile.github}><Github size={16} /> GitHub</a>
            <a href={profile.linkedin}><Linkedin size={16} /> LinkedIn</a>
            <a href={`mailto:${profile.email}`}><Mail size={16} /> {t("email")}</a>
          </div>
        </div>
      </section>

      <section className="statement-section" aria-label={t("statement")}>
        <div className="container">
          <p className="statement-line">{t("statement")}</p>
        </div>
      </section>

      <section className="tech-strip section-border" aria-label={t("skillsTitle")}>
        <div className="container tech-strip-inner">{skills.map((skill) => <div className="tech-logo-item" key={`${skill.group}-${skill.name}`}><TechIcon name={skill.iconName} color={technologyColors[skill.iconName] ?? "currentColor"} /><span>{skill.name}</span></div>)}</div>
      </section>

      <section className="section section-border" id="about">
        <div className="container scene-about">
          <div className="about-copy">
            <span className="section-index">{t("indexAbout")}</span>
            <span className="eyebrow">{t("aboutEyebrow")}</span>
            <h2>{t("aboutTitle")}</h2>
            <p className="about-lead">{profile.about}</p>
            <ul className="focus-list">
              <li><span className="focus-index">01</span><h3>{t("aboutFrontendTitle")}</h3></li>
              <li><span className="focus-index">02</span><h3>{t("aboutBackendTitle")}</h3></li>
              <li><span className="focus-index">03</span><h3>{t("aboutDatabaseTitle")}</h3></li>
            </ul>
          </div>
          <aside className="about-mark" aria-hidden="true">
            <span className="about-mark-caption about-mark-name">Ahmed Elsayed</span>
            <span className="about-mark-glyph">AE</span>
            <span className="about-mark-foot">
              <i className="about-mark-rule" />
              <span className="about-mark-caption">Full-Stack Developer</span>
            </span>
          </aside>
        </div>
      </section>

      <section className="section section-border" id="skills">
        <div className="container">
          <div className="scene-head">
            <span className="section-index">{t("indexSkills")}</span>
            <h2>{t("skillsTitle")}</h2>
            <p>{t("skillsDescription")}</p>
          </div>
          <div className="skill-table">
            {skillGroups.map((group) => (
              <div className="skill-row" key={group}>
                <span className="skill-group">{group}</span>
                <div className="skill-items">
                  {skills.filter((skill) => skill.group === group).map((skill) => <span key={skill.name}>{skill.name}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-border" id="services">
        <div className="container">
          <div className="scene-head">
            <span className="section-index">{t("indexServices")}</span>
            <span className="eyebrow">{t("servicesEyebrow")}</span>
            <h2>{t("servicesTitle")}</h2>
            <p>{t("servicesDescription")}</p>
          </div>
          <ol className="service-list">
            {services.map((service, index) => (
              <li className="service-item" key={service.title}>
                <span className="service-num">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="service-title">{service.title}</h3>
                  <p className="service-desc">{service.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section-border" id="projects">
        <div className="container">
          <SectionHeading index={t("indexProjects")} eyebrow={t("featuredEyebrow")} title={t("featuredTitle")} description={t("featuredDescription")} />
          <div className="project-grid">{projects.filter((project) => project.featured).slice(0, 3).map((project) => <ProjectCard key={project.slug} project={project} />)}</div>
          <div className="section-footer"><Link className="button-secondary" href="/projects">{t("viewAll")} <ArrowRight size={15} /></Link></div>
        </div>
      </section>

      <section className="section section-border" id="experience">
        <div className="container">
          <SectionHeading index={t("indexCertificates")} eyebrow={t("experienceEyebrow")} title={t("experienceTitle")} description={t("experienceDescription")} />
          <div className="certificate-path">
            <button type="button" className="certificate-card certificate-card-primary" onClick={() => setCertificate(primaryCertificate)}>
              <span className="certificate-thumb">
                <img src={primaryCertificate.image} alt={t("certificateImageAlt")} loading="lazy" />
              </span>
              <span className="certificate-body">
                <span className="experience-type"><GraduationCap size={14} /> {primaryCertificate.type}</span>
                <span className="certificate-title">{primaryCertificate.organization}</span>
                <span className="certificate-role"><BriefcaseBusiness size={14} /> {primaryCertificate.title}</span>
                <span className="certificate-achievement">{primaryCertificate.description}</span>
                <span className="certificate-meta">{primaryCertificate.date}</span>
                <span className="certificate-cta">{t("viewCertificate")} <ArrowUpRight size={15} /></span>
              </span>
            </button>

            <button type="button" className="certificate-card certificate-card-secondary" onClick={() => setCertificate(secondaryCertificate)}>
              <span className="certificate-thumb">
                <img src={secondaryCertificate.image} alt={t("certificateImageAlt")} loading="lazy" />
              </span>
              <span className="certificate-body">
                <span className="certificate-meta">{secondaryCertificate.date} · {secondaryCertificate.type}</span>
                <span className="certificate-title">{secondaryCertificate.title}</span>
                <span className="certificate-description">{secondaryCertificate.organization}</span>
                <span className="certificate-cta">{t("viewCertificate")} <ArrowUpRight size={15} /></span>
              </span>
            </button>
          </div>

          {otherExperience.length > 0 ? (
            <div className="experience-extra">
              {otherExperience.map((item) => (
                <article className="experience-row" key={`${item.organization}-${item.title}`}>
                  <span className="experience-type"><GraduationCap size={14} /> {item.type}</span>
                  <h3>{item.organization}</h3>
                  <p className="experience-role"><BriefcaseBusiness size={14} /> {item.title}</p>
                  <p>{item.description}</p>
                </article>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <CertificateLightbox certificate={certificate} onClose={() => setCertificate(null)} labels={{ brand: t("certificateBrand"), holder: profile.name, close: t("closeCertificate"), note: t("certificateNote"), imageAlt: t("certificateImageAlt") }} />

      <section className="section section-border" id="contact">
        <div className="container contact-container">
          <div className="contact-cta-card">
            <h2>{t("contactTitle")}</h2>
            <p>{t("contactDescription")}</p>
            <div className="contact-links">
              <a className="contact-link-tile contact-link-email" href={`mailto:${profile.email}`}>
                <svg className="contact-link-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" /></svg>
                <span>{t("contactEmailLabel")}</span>
              </a>
              <a className="contact-link-tile contact-link-github" href={profile.github} target="_blank" rel="noreferrer">
                <svg className="contact-link-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.03 11.03 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" /></svg>
                <span>GitHub</span>
              </a>
              <a className="contact-link-tile contact-link-linkedin" href={profile.linkedin} target="_blank" rel="noreferrer">
                <svg className="contact-link-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" /></svg>
                <span>LinkedIn</span>
              </a>
            </div>
            <ContactMessageForm />
          </div>
        </div>
      </section>
    </main>
  );
}

