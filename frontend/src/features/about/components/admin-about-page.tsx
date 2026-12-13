"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import { portfolioProfile } from "@/features/portfolio/portfolio-data";
import { aboutApi } from "@/features/about/services/about-api";
import { AlertCircle, BadgeCheck, Check, Eye, Github, Globe2, Linkedin, LoaderCircle, Mail, MapPin, Plus, RotateCcw, Save, Share2, SlidersHorizontal, X } from "lucide-react";
import { PageLoadError, PageLoading } from "@/components/shared/data-state";

type ExtraLink = { id: number; label: string; url: string };

export function AdminAboutPage() {
  const t = useTranslations("adminAbout");
  const { locale } = useUiPreferences();
  const rtl = locale === "ar";
  const [fields, setFields] = useState({
    nameEn: portfolioProfile.name,
    nameAr: "",
    titleEn: portfolioProfile.role,
    titleAr: "",
    location: portfolioProfile.location,
    mainEn: portfolioProfile.introduction,
    mainAr: "",
    additionalEn: portfolioProfile.about,
    additionalAr: "",
    github: portfolioProfile.github,
    linkedin: portfolioProfile.linkedin,
    email: portfolioProfile.email,
    visible: true,
    order: "1",
  });
  const [extraLinks, setExtraLinks] = useState<ExtraLink[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [nextId, setNextId] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const stateText = useTranslations("asyncState");

  useEffect(() => { let active = true; aboutApi.get().then((profile) => { if (!active) return; setFields({ nameEn: profile.name.en, nameAr: profile.name.ar, titleEn: profile.title.en, titleAr: profile.title.ar, location: profile.location, mainEn: profile.mainIntroduction.en, mainAr: profile.mainIntroduction.ar, additionalEn: profile.additionalIntroduction.en, additionalAr: profile.additionalIntroduction.ar, github: profile.socialLinks.find((link) => link.label.toLowerCase() === "github")?.url ?? "", linkedin: profile.socialLinks.find((link) => link.label.toLowerCase() === "linkedin")?.url ?? "", email: profile.socialLinks.find((link) => link.label.toLowerCase() === "email")?.url.replace(/^mailto:/, "") ?? "", visible: profile.visible, order: String(profile.order) }); const extras = profile.socialLinks.filter((link) => !["github", "linkedin", "email"].includes(link.label.toLowerCase())).map((link, index) => ({ id: index + 1, label: link.label, url: link.url })); setExtraLinks(extras); setNextId(extras.length + 1); }).catch(() => { if (active) setLoadError(true); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [loadAttempt]);

  const update = (key: keyof typeof fields, value: string | boolean) => {
    setFields((current) => ({ ...current, [key]: value }));
    setSaved(false);
    setSaveError(false);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;
    if (!fields.nameEn.trim() || !fields.nameAr.trim() || !fields.titleEn.trim() || !fields.titleAr.trim() || !fields.location.trim() || !fields.mainEn.trim() || !fields.mainAr.trim()) {
      setSaveError(true);
      setSaved(false);
      return;
    }
    setSaving(true);
    try { await aboutApi.save({ name: { en: fields.nameEn, ar: fields.nameAr }, title: { en: fields.titleEn, ar: fields.titleAr }, location: fields.location, mainIntroduction: { en: fields.mainEn, ar: fields.mainAr }, additionalIntroduction: { en: fields.additionalEn, ar: fields.additionalAr }, socialLinks: [{ label: "GitHub", url: fields.github }, { label: "LinkedIn", url: fields.linkedin }, { label: "Email", url: `mailto:${fields.email}` }, ...extraLinks.map((link) => ({ label: link.label, url: link.url }))].filter((link) => link.url.trim()), visible: fields.visible, order: Number(fields.order) }); setSaved(true); setSaveError(false); } catch { setSaved(false); setSaveError(true); } finally { setSaving(false); }
  };

  const reset = () => {
    setFields({ nameEn: "", nameAr: "", titleEn: "", titleAr: "", location: "", mainEn: "", mainAr: "", additionalEn: "", additionalAr: "", github: "", linkedin: "", email: "", visible: true, order: "1" });
    setExtraLinks([]);
    setSaved(false);
    setSaveError(false);
  };

  const addLink = () => {
    setExtraLinks((items) => [...items, { id: nextId, label: "", url: "" }]);
    setNextId((id) => id + 1);
  };

  const textField = (key: keyof typeof fields, label: string, options: { dir?: "rtl" | "ltr"; type?: string; icon?: typeof MapPin; placeholder?: string; required?: boolean } = {}) => {
    const Icon = options.icon;
    return <label className="about-admin-field"><span>{label}{options.required && <b className="about-admin-required"> *</b>}</span><span className={`about-admin-input-wrap${Icon ? " has-icon" : ""}`}>{Icon && <Icon size={16} aria-hidden="true" />}<input type={options.type ?? "text"} dir={options.dir} value={String(fields[key])} placeholder={options.placeholder} onChange={(e) => update(key, e.target.value)} /></span></label>;
  };

  const bioField = (key: "mainEn" | "mainAr" | "additionalEn" | "additionalAr", label: string, max: number) => <label className="about-admin-field about-admin-bio-field"><span className="about-admin-label-row">{label}<small>{fields[key].length} / {max}</small></span><textarea dir={key.endsWith("Ar") ? "rtl" : "ltr"} rows={key.startsWith("main") ? 5 : 4} maxLength={max} value={fields[key]} onChange={(e) => update(key, e.target.value)} /></label>;

  const socialField = (key: "github" | "linkedin" | "email", label: string, icon: typeof Github, type = "url") => {
    const Icon = icon;
    return <label className="about-admin-field"><span>{label}</span><span className="about-admin-input-wrap has-icon"><Icon size={16} aria-hidden="true" /><input type={type} dir="ltr" value={fields[key]} onChange={(e) => update(key, e.target.value)} /></span></label>;
  };

  if (loading) return <PageLoading label={stateText("loadingContent")} />;
  if (loadError) return <PageLoadError title={stateText("loadErrorTitle")} description={stateText("loadErrorDescription")} retryLabel={stateText("retry")} onRetry={() => { setLoading(true); setLoadError(false); setLoadAttempt((value) => value + 1); }} />;
  return <main className="admin-about-page" dir={rtl ? "rtl" : "ltr"}>
    {saved && <div className="about-admin-banner success" role="status"><Check size={19} /><span>{t("saved")}</span><button type="button" aria-label={t("dismiss")} onClick={() => setSaved(false)}><X size={17} /></button></div>}
    {saveError && <div className="about-admin-banner error" role="alert"><AlertCircle size={19} /><span>{t("validation")}</span></div>}

    <form className="about-admin-grid" onSubmit={handleSave}>
      <div className="about-admin-main-column">
        <section className="about-admin-card">
          <div className="about-admin-card-heading"><h2>{t("personalInfo")}</h2><BadgeCheck size={20} /></div>
          <div className="about-admin-fields-grid">
            {textField("nameEn", t("nameEn"), { required: true, dir: "ltr", placeholder: "Your name" })}
            {textField("nameAr", t("nameAr"), { required: true, dir: "rtl", placeholder: "أدخل الاسم بالعربية" })}
            {textField("titleEn", t("titleEn"), { required: true, dir: "ltr", placeholder: "Full-Stack Web Developer" })}
            {textField("titleAr", t("titleAr"), { required: true, dir: "rtl", placeholder: "المسمى المهني بالعربية" })}
          </div>
          <div className="about-admin-location">{textField("location", t("location"), { required: true, icon: MapPin, placeholder: "City, Country" })}</div>
        </section>

        <section className="about-admin-card">
          <div className="about-admin-card-heading cyan"><h2>{t("aboutContent")}</h2><Globe2 size={20} /></div>
          <div className="about-admin-fields-grid about-admin-bio-grid">
            {bioField("mainEn", t("mainEn"), 600)}
            {bioField("mainAr", t("mainAr"), 600)}
          </div>
          <div className="about-admin-fields-grid about-admin-bio-grid additional">
            {bioField("additionalEn", t("additionalEn"), 800)}
            {bioField("additionalAr", t("additionalAr"), 800)}
          </div>
        </section>
      </div>

      <aside className="about-admin-side-column">
        <section className="about-admin-card compact">
          <div className="about-admin-card-heading"><h2>{t("socialLinks")}</h2><Share2 size={19} /></div>
          {socialField("github", t("github"), Github)}
          {socialField("linkedin", t("linkedin"), Linkedin)}
          {socialField("email", t("email"), Mail, "email")}
          <div className="about-admin-extra-links">
            <div className="about-admin-extra-heading"><span>{t("additionalLinks")}</span><button type="button" onClick={addLink}><Plus size={15} />{t("addLink")}</button></div>
            {extraLinks.map((link) => <div className="about-admin-extra-row" key={link.id}><input aria-label={t("linkName")} placeholder={t("linkName")} value={link.label} onChange={(e) => setExtraLinks((items) => items.map((item) => item.id === link.id ? { ...item, label: e.target.value } : item))} /><input aria-label={t("linkUrl")} placeholder="https://" dir="ltr" value={link.url} onChange={(e) => setExtraLinks((items) => items.map((item) => item.id === link.id ? { ...item, url: e.target.value } : item))} /><button type="button" aria-label={t("removeLink")} onClick={() => setExtraLinks((items) => items.filter((item) => item.id !== link.id))}><X size={16} /></button></div>)}
            {!extraLinks.length && <p>{t("noLinks")}</p>}
          </div>
        </section>

        <section className="about-admin-card compact">
          <div className="about-admin-card-heading cyan"><h2>{t("displaySettings")}</h2><SlidersHorizontal size={19} /></div>
          <label className="about-admin-toggle-row"><span><b>{t("showAbout")}</b><small>{t("visiblePublic")}</small></span><input type="checkbox" checked={fields.visible} onChange={(e) => update("visible", e.target.checked)} /></label>
          <label className="about-admin-field"><span>{t("displayOrder")}</span><input type="number" min="1" value={fields.order} onChange={(e) => update("order", e.target.value)} /></label>
          <button className="about-admin-secondary full" type="button" onClick={() => setPreviewOpen(true)}><Eye size={17} />{t("livePreview")}</button>
        </section>
      </aside>

      <div className="about-admin-actions">
        <div><button className="about-admin-secondary" type="button" onClick={reset}><RotateCcw size={16} />{t("reset")}</button><button className="about-admin-secondary" type="button" onClick={() => setPreviewOpen(true)}><Eye size={16} />{t("previewSection")}</button></div>
        <button className="about-admin-save" type="submit" disabled={saving}>{saving ? <LoaderCircle size={17} className="is-spinning" /> : <Save size={17} />}{saving ? t("saving") : t("save")}</button>
      </div>
    </form>

    {previewOpen && <div className="about-admin-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setPreviewOpen(false); }}><section className="about-admin-preview-modal" role="dialog" aria-modal="true" aria-labelledby="about-preview-title"><header><div><Eye size={19} /><h2 id="about-preview-title">{t("previewTitle")}</h2></div><button type="button" aria-label={t("closePreview")} onClick={() => setPreviewOpen(false)}><X size={18} /></button></header><div className="about-admin-preview-content"><div className="about-admin-preview-meta"><span className={fields.visible ? "visible" : "hidden"}>{fields.visible ? t("visible") : t("hidden")}</span><span><MapPin size={15} />{fields.location}</span></div><h3>{rtl ? fields.nameAr : fields.nameEn}</h3><strong>{rtl ? fields.titleAr : fields.titleEn}</strong><p>{rtl ? fields.mainAr : fields.mainEn}</p>{(rtl ? fields.additionalAr : fields.additionalEn) && <p className="secondary-copy">{rtl ? fields.additionalAr : fields.additionalEn}</p>}<div className="about-admin-preview-socials">{fields.github && <a href={fields.github} target="_blank" rel="noreferrer"><Github size={16} /> GitHub</a>}{fields.linkedin && <a href={fields.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16} /> LinkedIn</a>}{fields.email && <a href={`mailto:${fields.email}`}><Mail size={16} /> {fields.email}</a>}</div></div></section></div>}
  </main>;
}
