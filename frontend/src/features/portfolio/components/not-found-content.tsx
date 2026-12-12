"use client";

import Link from "next/link";
import { ArrowRight, House } from "lucide-react";
import { useTranslations } from "next-intl";

export function NotFoundContent() {
  const t = useTranslations("notFound");
  return (
    <main className="container not-found-main">
      <div className="not-found-card">
        <div className="error-window" aria-label={t("windowLabel")}>
          <div className="error-window-head"><span>{t("windowLabel")}</span><span aria-hidden="true">×</span></div>
          <div className="error-window-body">
            <div className="error-line"><span>GET</span><strong>/unknown-route</strong></div>
            <div className="error-line"><span>404</span><span>{t("resourceMissing")}</span></div>
            <div className="error-line"><span aria-hidden="true">-&gt;</span><span>{t("tryDestination")}</span></div>
          </div>
        </div>
        <p className="not-found-code">404</p>
        <h1>{t("title")}</h1>
        <p>{t("description")}</p>
        <div className="not-found-actions">
          <Link className="button-primary" href="/#home"><House size={15} /> {t("home")}</Link>
          <Link className="button-secondary" href="/projects">{t("projects")} <ArrowRight size={15} /></Link>
        </div>
      </div>
    </main>
  );
}
