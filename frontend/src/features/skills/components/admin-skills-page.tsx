"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { PageLoading } from "@/components/shared/data-state";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import { skillsApi } from "@/features/skills/services/skills-api";
import { AlertCircle, Check, Code2, Database, Eye, EyeOff, Globe2, Layers3, Plus, RefreshCw, Search, Server, Terminal, Trash2, X } from "lucide-react";

const categories = ["Frontend Development", "Backend Development", "Databases & ORM", "Tools & Technologies"] as const;
type SkillCategory = (typeof categories)[number];
type Skill = { id: string; nameEn: string; nameAr: string; category: SkillCategory; order: number; icon: string; descEn: string; descAr: string; visible: boolean };
type SkillForm = Omit<Skill, "id">;
const iconComponents = { code: Code2, web: Globe2, dns: Server, storage: Database, terminal: Terminal, deployed_code: Layers3 };
const iconNames = Object.keys(iconComponents) as (keyof typeof iconComponents)[];
const emptyForm: SkillForm = { nameEn: "", nameAr: "", category: "Frontend Development", order: 1, icon: "code", descEn: "", descAr: "", visible: true };

export function AdminSkillsPage() {
  const t = useTranslations("adminSkills");
  const stateText = useTranslations("asyncState");
  const { locale } = useUiPreferences();
  const rtl = locale === "ar";
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | SkillCategory>("all");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<SkillForm>(emptyForm);
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => { let active = true; skillsApi.list().then((items) => { if (active) setSkills(items.map((item) => ({ id: item.id, nameEn: item.name.en, nameAr: item.name.ar, category: item.category as SkillCategory, order: item.order, icon: item.icon, descEn: item.description.en, descAr: item.description.ar, visible: item.visible }))); }).catch(() => { if (active) setToast(rtl ? "ØªØ¹Ø°Ø± ØªØ­Ù…ÙŠÙ„ Ø§Ù„Ù…Ù‡Ø§Ø±Ø§Øª Ù…Ù† Ø§Ù„Ø®Ø§Ø¯Ù…." : "Could not load skills from the API."); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [rtl]);

  const filteredSkills = useMemo(() => skills
    .slice()
    .sort((a, b) => a.order - b.order)
    .filter((skill) => filter === "all" || skill.category === filter)
    .filter((skill) => !query.trim() || `${skill.nameEn} ${skill.nameAr}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [filter, query, skills]);

  const stats = [
    { label: t("statTotal"), value: skills.length, icon: Code2, tone: "indigo" },
    { label: t("statFrontend"), value: skills.filter((skill) => skill.category === categories[0]).length, icon: Globe2, tone: "cyan" },
    { label: t("statBackend"), value: skills.filter((skill) => skill.category === categories[1]).length, icon: Server, tone: "violet" },
    { label: t("statDbTools"), value: skills.filter((skill) => skill.category === categories[2] || skill.category === categories[3]).length, icon: Database, tone: "green" },
  ];

  function openForm(skill?: Skill) {
    setEditingId(skill?.id ?? null);
    setForm(skill ? { nameEn: skill.nameEn, nameAr: skill.nameAr, category: skill.category, order: skill.order, icon: skill.icon, descEn: skill.descEn, descAr: skill.descAr, visible: skill.visible } : { ...emptyForm, order: skills.length + 1 });
    setFormError(false);
    setModalOpen(true);
  }

  async function saveSkill(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.nameEn.trim() || !form.nameAr.trim()) { setFormError(true); return; }
    const payload = { name: { en: form.nameEn, ar: form.nameAr }, category: form.category, description: { en: form.descEn, ar: form.descAr }, icon: form.icon, visible: form.visible, order: form.order };
    try { const result = editingId ? await skillsApi.update(editingId, payload) : await skillsApi.create(payload); const record = { id: result.id, nameEn: result.name.en, nameAr: result.name.ar, category: result.category as SkillCategory, order: result.order, icon: result.icon, descEn: result.description.en, descAr: result.description.ar, visible: result.visible }; if (editingId) setSkills((current) => current.map((skill) => skill.id === editingId ? record : skill)); else setSkills((current) => [...current, record]); }
    catch { setToast(rtl ? "ØªØ¹Ø°Ø± Ø­ÙØ¸ Ø§Ù„Ù…Ù‡Ø§Ø±Ø©. Ø­Ø§ÙˆÙ„ Ù…Ø±Ø© Ø£Ø®Ø±Ù‰." : "Could not save the skill. Please try again."); return; }
    setModalOpen(false);
    setToast(editingId ? t("toastUpdated") : t("toastSaved"));
    setFormError(false);
  }

  async function confirmDelete() {
    if (!deleteId) return;
    try { await skillsApi.remove(deleteId); } catch { setToast(rtl ? "ØªØ¹Ø°Ø± Ø­Ø°Ù Ø§Ù„Ù…Ù‡Ø§Ø±Ø©." : "Could not delete the skill."); return; }
    setSkills((current) => current.filter((skill) => skill.id !== deleteId));
    setDeleteId(null);
    setToast(t("toastDeleted"));
  }

  async function toggleVisibility(skill: Skill) {
    const updated = { ...skill, visible: !skill.visible };
    try { await skillsApi.update(skill.id, { name: { en: skill.nameEn, ar: skill.nameAr }, category: skill.category, description: { en: skill.descEn, ar: skill.descAr }, icon: skill.icon, visible: updated.visible, order: skill.order }); } catch { setToast(rtl ? "ØªØ¹Ø°Ø± ØªØ­Ø¯ÙŠØ« Ø¸Ù‡ÙˆØ± Ø§Ù„Ù…Ù‡Ø§Ø±Ø©." : "Could not update skill visibility."); return; }
    setSkills((current) => current.map((item) => item.id === skill.id ? { ...item, visible: !item.visible } : item));
    setToast(skill.visible ? t("toastHidden") : t("toastShown"));
  }

  async function refreshFromApi() {
    try { const items = await skillsApi.list(); setSkills(items.map((item) => ({ id: item.id, nameEn: item.name.en, nameAr: item.name.ar, category: item.category as SkillCategory, order: item.order, icon: item.icon, descEn: item.description.en, descAr: item.description.ar, visible: item.visible }))); }
    catch { setToast(rtl ? "ØªØ¹Ø°Ø± ØªØ­Ù…ÙŠÙ„ Ø§Ù„Ù…Ù‡Ø§Ø±Ø§Øª Ù…Ù† Ø§Ù„Ø®Ø§Ø¯Ù…." : "Could not load skills from the API."); return; }
    setFilter("all");
    setQuery("");
    setToast(t("toastRefreshed"));
  }

  const SkillIcon = (icon: string) => iconComponents[icon as keyof typeof iconComponents] ?? Code2;
  const currentSkill = skills.find((skill) => skill.id === deleteId);

  if (loading) return <PageLoading label={stateText("loadingContent")} />;

  return <main className="admin-skills-page" dir={rtl ? "rtl" : "ltr"}>
    <section className="admin-skills-stat-grid" aria-label={t("statisticsLabel")}>
      {stats.map(({ label, value, icon: Icon, tone }) => <article className="admin-skills-stat-card" key={label}><div><span>{label}</span><strong>{value}</strong></div><span className={`admin-skills-stat-icon tone-${tone}`}><Icon size={22} /></span></article>)}
    </section>

    <section className="admin-skills-controls" aria-label={t("searchAndFilters")}>
      <div className="admin-skills-toolbar"><label className="admin-skills-search"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("searchPlaceholder")} aria-label={t("searchLabel")} /></label><div className="admin-skills-primary-actions"><button className="admin-skills-refresh" type="button" onClick={refreshFromApi} aria-label={t("refresh")} title={t("refresh")}><RefreshCw size={17} /></button><button className="admin-skills-add" type="button" onClick={() => openForm()}><Plus size={18} />{t("addNewSkill")}</button></div></div>
      <div className="admin-skills-filter-tabs" role="tablist" aria-label={t("filterTabs")}>
        <button type="button" role="tab" aria-selected={filter === "all"} className={filter === "all" ? "is-active" : ""} onClick={() => setFilter("all")}>{t("filterAll")}</button>
        {categories.map((category, index) => <button type="button" role="tab" aria-selected={filter === category} className={filter === category ? "is-active" : ""} onClick={() => setFilter(category)} key={category}>{t(["catFrontend", "catBackend", "catDatabase", "catTools"][index])}</button>)}
      </div>
    </section>

    {skills.length === 0 ? <section className="admin-skills-empty"><span><Code2 size={25} /></span><h2>{t("emptySkillsTitle")}</h2><p>{t("emptySkillsDescription")}</p><button type="button" onClick={() => openForm()}><Plus size={17} />{t("addFirstSkill")}</button></section>
      : filteredSkills.length === 0 ? <section className="admin-skills-empty no-results"><span><Search size={25} /></span><h2>{t("noResultsTitle")}</h2><p>{t("noResultsDescription")}</p><button type="button" onClick={() => { setFilter("all"); setQuery(""); }}>{t("clearFilters")}</button></section>
      : <section className="admin-skills-grid" aria-label={t("managedSkills")}>
        {filteredSkills.map((skill) => { const Icon = SkillIcon(skill.icon); return <article className="admin-skill-card" key={skill.id}>
          <div className="admin-skill-card-main"><div className="admin-skill-card-top"><span className="admin-skill-icon"><Icon size={22} /></span><div className="admin-skill-card-badges"><span className="admin-skill-order">#{skill.order}</span><span className={`admin-skill-visibility${skill.visible ? " is-visible" : " is-hidden"}`}>{skill.visible ? t("statusVisible") : t("statusHidden")}</span></div></div><h2>{rtl ? skill.nameAr : skill.nameEn}</h2><span className="admin-skill-category">{t(skill.category === categories[0] ? "catFrontend" : skill.category === categories[1] ? "catBackend" : skill.category === categories[2] ? "catDatabase" : "catTools")}</span>{(rtl ? skill.descAr : skill.descEn) && <p>{rtl ? skill.descAr : skill.descEn}</p>}</div>
          <footer><button className="admin-skill-edit" type="button" onClick={() => openForm(skill)}><Code2 size={14} />{t("editBtn")}</button><div><button type="button" className="admin-skill-icon-action" title={skill.visible ? t("hideBtn") : t("showBtn")} aria-label={skill.visible ? t("hideBtn") : t("showBtn")} onClick={() => toggleVisibility(skill)}>{skill.visible ? <EyeOff size={16} /> : <Eye size={16} />}</button><button type="button" className="admin-skill-icon-action delete" aria-label={t("deleteSkillTitle")} onClick={() => setDeleteId(skill.id)}><Trash2 size={16} /></button></div></footer>
        </article>; })}
      </section>}

    {modalOpen && <div className="admin-skills-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}><section className="admin-skills-modal" role="dialog" aria-modal="true" aria-labelledby="admin-skill-modal-title"><header><h2 id="admin-skill-modal-title">{t(editingId ? "editSkillModalTitle" : "addSkillModalTitle")}</h2><button type="button" aria-label={t("closeModal")} onClick={() => setModalOpen(false)}><X size={18} /></button></header><form onSubmit={saveSkill}>
      {formError && <div className="admin-skills-form-error"><AlertCircle size={16} />{t("skillFormError")}</div>}
      <div className="admin-skills-form-grid"><label>{t("skillNameEn")} *<input dir="ltr" value={form.nameEn} onChange={(event) => setForm((current) => ({ ...current, nameEn: event.target.value }))} placeholder="e.g. TypeScript" /></label><label>{t("skillNameAr")} *<input dir="rtl" value={form.nameAr} onChange={(event) => setForm((current) => ({ ...current, nameAr: event.target.value }))} placeholder="Ù…Ø«Ø§Ù„: ØªØ§ÙŠØ¨ Ø³ÙƒØ±ÙŠØ¨Øª" /></label></div>
      <div className="admin-skills-form-grid"><label>{t("skillCategory")} *<select value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value as SkillCategory }))}>{categories.map((category, index) => <option key={category} value={category}>{t(["catFrontend", "catBackend", "catDatabase", "catTools"][index])}</option>)}</select></label><label>{t("displayOrder")}<input type="number" min="1" value={form.order} onChange={(event) => setForm((current) => ({ ...current, order: Number(event.target.value) }))} /></label></div>
      <div className="admin-skills-icon-picker"><label>{t("skillIcon")}</label><div><span className="admin-skills-icon-preview">{(() => { const Icon = SkillIcon(form.icon); return <Icon size={21} />; })()}</span><input dir="ltr" value={form.icon} onChange={(event) => setForm((current) => ({ ...current, icon: event.target.value }))} aria-label={t("skillIcon")} />{iconNames.map((icon) => { const Icon = SkillIcon(icon); return <button type="button" title={icon} aria-label={`${t("chooseIcon")} ${icon}`} onClick={() => setForm((current) => ({ ...current, icon }))} key={icon}><Icon size={16} /></button>; })}</div></div>
      <div className="admin-skills-form-grid"><label>{t("skillDescEn")}<textarea dir="ltr" rows={3} value={form.descEn} onChange={(event) => setForm((current) => ({ ...current, descEn: event.target.value }))} placeholder={t("optionalDescription")} /></label><label>{t("skillDescAr")}<textarea dir="rtl" rows={3} value={form.descAr} onChange={(event) => setForm((current) => ({ ...current, descAr: event.target.value }))} placeholder={t("optionalDescriptionAr")} /></label></div>
      <label className="admin-skills-visible-toggle"><span>{t("visibilityToggleLabel")}</span><input type="checkbox" checked={form.visible} onChange={(event) => setForm((current) => ({ ...current, visible: event.target.checked }))} /></label>
      <footer><button type="button" className="admin-skills-cancel" onClick={() => setModalOpen(false)}>{t("cancelBtn")}</button><button type="submit" className="admin-skills-submit"><Check size={16} />{t("saveSkillBtn")}</button></footer>
      </form></section></div>}

    {currentSkill && <div className="admin-skills-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteId(null); }}><section className="admin-skills-delete-modal" role="dialog" aria-modal="true" aria-labelledby="admin-skill-delete-title"><div className="admin-skills-delete-copy"><span><Trash2 size={21} /></span><div><h2 id="admin-skill-delete-title">{t("deleteSkillTitle")}</h2><p>{t("deleteSkillWarning")}</p><strong>{rtl ? currentSkill.nameAr : currentSkill.nameEn}</strong></div></div><footer><button type="button" onClick={() => setDeleteId(null)}>{t("cancelBtn")}</button><button type="button" onClick={confirmDelete}>{t("confirmDeleteBtn")}</button></footer></section></div>}
    {toast && <div className="admin-skills-toast" role="status"><Check size={17} /><span>{toast}</span><button type="button" aria-label={t("dismissToast")} onClick={() => setToast("")}><X size={15} /></button></div>}
  </main>;
}
