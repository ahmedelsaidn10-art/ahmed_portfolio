"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { PageLoading } from "@/components/shared/data-state";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import { experienceApi } from "@/features/experience/services/experience-api";
import { AlertCircle, BriefcaseBusiness, Check, Eye, EyeOff, GraduationCap, Plus, RefreshCw, Search, School, Trash2, X } from "lucide-react";

const recordTypes = ["Education", "Training", "Experience"] as const;
type RecordType = (typeof recordTypes)[number];
type ExperienceRecord = { id: string; titleEn: string; titleAr: string; organizationEn: string; organizationAr: string; type: RecordType; startDate: string; endDate: string; current: boolean; descriptionEn: string; descriptionAr: string; order: number; visible: boolean };
type RecordForm = Omit<ExperienceRecord, "id">;
const emptyForm: RecordForm = { titleEn: "", titleAr: "", organizationEn: "", organizationAr: "", type: "Experience", startDate: "", endDate: "", current: false, descriptionEn: "", descriptionAr: "", order: 1, visible: true };

export function AdminExperiencePage() {
  const t = useTranslations("adminExperience");
  const stateText = useTranslations("asyncState");
  const { locale } = useUiPreferences();
  const rtl = locale === "ar";
  const [records, setRecords] = useState<ExperienceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | RecordType>("all");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<RecordForm>(emptyForm);
  const [formError, setFormError] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => { let active = true; experienceApi.list().then((items) => { if (active) setRecords(items.map((item) => ({ id: item.id, titleEn: item.title.en, titleAr: item.title.ar, organizationEn: item.organization.en, organizationAr: item.organization.ar, type: (item.type[0].toUpperCase() + item.type.slice(1)) as RecordType, startDate: item.startDate?.slice(0, 7) ?? "", endDate: item.endDate?.slice(0, 7) ?? "", current: item.current, descriptionEn: item.description.en, descriptionAr: item.description.ar, order: item.order, visible: item.visible }))); }).catch(() => { if (active) setToast(rtl ? "ØªØ¹Ø°Ø± ØªØ­Ù…ÙŠÙ„ Ø§Ù„Ø³Ø¬Ù„ Ù…Ù† Ø§Ù„Ø®Ø§Ø¯Ù…." : "Could not load records from the API."); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [rtl]);

  const filteredRecords = useMemo(() => records.slice().sort((a, b) => a.order - b.order).filter((record) => filter === "all" || record.type === filter).filter((record) => !query.trim() || `${record.titleEn} ${record.titleAr} ${record.organizationEn} ${record.organizationAr}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [filter, query, records]);
  const stats = [
    { label: t("statExperience"), value: records.filter((record) => record.type === "Experience").length, icon: BriefcaseBusiness, tone: "indigo" },
    { label: t("statEducation"), value: records.filter((record) => record.type === "Education").length, icon: GraduationCap, tone: "cyan" },
    { label: t("statTraining"), value: records.filter((record) => record.type === "Training").length, icon: School, tone: "green" },
  ];
  const currentRecord = records.find((record) => record.id === deleteId);

  function openForm(record?: ExperienceRecord) {
    setEditingId(record?.id ?? null);
    setForm(record ? { titleEn: record.titleEn, titleAr: record.titleAr, organizationEn: record.organizationEn, organizationAr: record.organizationAr, type: record.type, startDate: record.startDate, endDate: record.endDate, current: record.current, descriptionEn: record.descriptionEn, descriptionAr: record.descriptionAr, order: record.order, visible: record.visible } : { ...emptyForm, order: records.length + 1 });
    setFormError(false);
    setModalOpen(true);
  }

  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.titleEn.trim() || !form.titleAr.trim() || !form.organizationEn.trim() || !form.organizationAr.trim() || !form.startDate) { setFormError(true); return; }
    const toDate = (value: string) => value ? `${value}-01` : null;
    const payload = { title: { en: form.titleEn, ar: form.titleAr }, organization: { en: form.organizationEn, ar: form.organizationAr }, type: form.type.toLowerCase() as "education" | "training" | "experience", startDate: toDate(form.startDate), endDate: form.current ? null : toDate(form.endDate), current: form.current, description: { en: form.descriptionEn, ar: form.descriptionAr }, visible: form.visible, order: form.order };
    try { const result = editingId ? await experienceApi.update(editingId, payload) : await experienceApi.create(payload); const record = { id: result.id, titleEn: result.title.en, titleAr: result.title.ar, organizationEn: result.organization.en, organizationAr: result.organization.ar, type: (result.type[0].toUpperCase() + result.type.slice(1)) as RecordType, startDate: result.startDate?.slice(0, 7) ?? "", endDate: result.endDate?.slice(0, 7) ?? "", current: result.current, descriptionEn: result.description.en, descriptionAr: result.description.ar, order: result.order, visible: result.visible }; if (editingId) setRecords((items) => items.map((item) => item.id === editingId ? record : item)); else setRecords((items) => [...items, record]); }
    catch { setToast(rtl ? "ØªØ¹Ø°Ø± Ø­ÙØ¸ Ø§Ù„Ø³Ø¬Ù„. Ø­Ø§ÙˆÙ„ Ù…Ø±Ø© Ø£Ø®Ø±Ù‰." : "Could not save the record. Please try again."); return; }
    setModalOpen(false);
    setToast(editingId ? t("toastUpdated") : t("toastSaved"));
    setFormError(false);
  }

  async function toggleVisibility(record: ExperienceRecord) {
    try { await experienceApi.update(record.id, { title: { en: record.titleEn, ar: record.titleAr }, organization: { en: record.organizationEn, ar: record.organizationAr }, type: record.type.toLowerCase() as "education" | "training" | "experience", startDate: record.startDate ? `${record.startDate}-01` : null, endDate: record.endDate ? `${record.endDate}-01` : null, current: record.current, description: { en: record.descriptionEn, ar: record.descriptionAr }, visible: !record.visible, order: record.order }); } catch { setToast(rtl ? "ØªØ¹Ø°Ø± ØªØ­Ø¯ÙŠØ« Ø­Ø§Ù„Ø© Ø§Ù„Ø³Ø¬Ù„." : "Could not update record visibility."); return; }
    setRecords((items) => items.map((item) => item.id === record.id ? { ...item, visible: !item.visible } : item));
    setToast(record.visible ? t("toastHidden") : t("toastShown"));
  }

  async function confirmDelete() {
    if (!deleteId) return;
    try { await experienceApi.remove(deleteId); } catch { setToast(rtl ? "ØªØ¹Ø°Ø± Ø­Ø°Ù Ø§Ù„Ø³Ø¬Ù„." : "Could not delete the record."); return; }
    setRecords((items) => items.filter((record) => record.id !== deleteId));
    setDeleteId(null);
    setToast(t("toastDeleted"));
  }

  async function refreshFromApi() { try { const items = await experienceApi.list(); setRecords(items.map((item) => ({ id: item.id, titleEn: item.title.en, titleAr: item.title.ar, organizationEn: item.organization.en, organizationAr: item.organization.ar, type: (item.type[0].toUpperCase() + item.type.slice(1)) as RecordType, startDate: item.startDate?.slice(0, 7) ?? "", endDate: item.endDate?.slice(0, 7) ?? "", current: item.current, descriptionEn: item.description.en, descriptionAr: item.description.ar, order: item.order, visible: item.visible }))); setFilter("all"); setQuery(""); setToast(t("toastRefreshed")); } catch { setToast(rtl ? "ØªØ¹Ø°Ø± ØªØ­Ù…ÙŠÙ„ Ø§Ù„Ø³Ø¬Ù„ Ù…Ù† Ø§Ù„Ø®Ø§Ø¯Ù…." : "Could not load records from the API."); } }
  const typeLabel = (type: RecordType) => t(type === "Education" ? "typeEducation" : type === "Training" ? "typeTraining" : "typeExperience");
  const formatDate = (value: string) => value ? new Intl.DateTimeFormat(locale === "ar" ? "ar-EG" : "en", { month: "short", year: "numeric" }).format(new Date(`${value}-01T12:00:00`)) : "â€”";

  if (loading) return <PageLoading label={stateText("loadingContent")} />;

  return <main className="admin-experience-page" dir={rtl ? "rtl" : "ltr"}>
    <section className="admin-experience-stat-grid" aria-label={t("statisticsLabel")}>
      {stats.map(({ label, value, icon: Icon, tone }) => <article className="admin-experience-stat-card" key={label}><div><span>{label}</span><strong>{value}</strong></div><span className={`admin-experience-stat-icon tone-${tone}`}><Icon size={22} /></span></article>)}
    </section>

    <section className="admin-experience-controls" aria-label={t("actionsAndFilters")}>
      <div className="admin-experience-toolbar"><label className="admin-experience-search"><Search size={18} aria-hidden="true" /><input type="search" aria-label={t("searchLabel")} placeholder={t("searchPlaceholder")} value={query} onChange={(event) => setQuery(event.target.value)} /></label><div><button className="admin-experience-refresh" type="button" onClick={refreshFromApi} aria-label={t("refresh")} title={t("refresh")}><RefreshCw size={17} /></button><button className="admin-experience-add" type="button" onClick={() => openForm()}><Plus size={18} />{t("addNewRecord")}</button></div></div>
      <div className="admin-experience-filter-tabs" role="tablist" aria-label={t("filterTabs")}>
        <button type="button" role="tab" aria-selected={filter === "all"} className={filter === "all" ? "is-active" : ""} onClick={() => setFilter("all")}>{t("filterAll")}</button>
        {recordTypes.map((type) => <button type="button" role="tab" aria-selected={filter === type} className={filter === type ? "is-active" : ""} onClick={() => setFilter(type)} key={type}>{typeLabel(type)}</button>)}
      </div>
    </section>

    {records.length === 0 ? <section className="admin-experience-empty"><span><GraduationCap size={25} /></span><h2>{t("emptyTitle")}</h2><p>{t("emptyDescription")}</p><button type="button" onClick={() => openForm()}><Plus size={17} />{t("addFirstRecord")}</button></section>
      : filteredRecords.length === 0 ? <section className="admin-experience-empty no-results"><span><Search size={25} /></span><h2>{t("noResultsTitle")}</h2><p>{t("noResultsDescription")}</p><button type="button" onClick={() => { setFilter("all"); setQuery(""); }}>{t("clearFilters")}</button></section>
      : <section className="admin-experience-grid" aria-label={t("managedRecords")}>
        {filteredRecords.map((record) => { const Icon = record.type === "Education" ? GraduationCap : record.type === "Training" ? School : BriefcaseBusiness; return <article className="admin-experience-card" key={record.id}><div className="admin-experience-card-main"><div className="admin-experience-card-top"><span className={`admin-experience-type-icon type-${record.type.toLowerCase()}`}><Icon size={22} /></span><div><span className={`admin-experience-type-badge type-${record.type.toLowerCase()}`}>{typeLabel(record.type)}</span><span className="admin-experience-order">#{record.order}</span></div></div><h2>{rtl ? record.titleAr : record.titleEn}</h2><strong>{rtl ? record.organizationAr : record.organizationEn}</strong><span className="admin-experience-dates">{formatDate(record.startDate)} â€“ {record.current ? t("present") : formatDate(record.endDate)}</span>{(rtl ? record.descriptionAr : record.descriptionEn) && <p>{rtl ? record.descriptionAr : record.descriptionEn}</p>}<span className={`admin-experience-visibility${record.visible ? " is-visible" : " is-hidden"}`}>{record.visible ? t("statusVisible") : t("statusHidden")}</span></div><footer><button type="button" onClick={() => openForm(record)}><BriefcaseBusiness size={14} />{t("editBtn")}</button><div><button type="button" aria-label={record.visible ? t("hideBtn") : t("showBtn")} title={record.visible ? t("hideBtn") : t("showBtn")} onClick={() => toggleVisibility(record)}>{record.visible ? <EyeOff size={16} /> : <Eye size={16} />}</button><button type="button" className="delete" aria-label={t("deleteRecordTitle")} onClick={() => setDeleteId(record.id)}><Trash2 size={16} /></button></div></footer></article>; })}
      </section>}

    {modalOpen && <div className="admin-experience-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}><section className="admin-experience-modal" role="dialog" aria-modal="true" aria-labelledby="admin-experience-modal-title"><header><h2 id="admin-experience-modal-title">{t(editingId ? "editRecordModalTitle" : "addRecordModalTitle")}</h2><button type="button" aria-label={t("closeModal")} onClick={() => setModalOpen(false)}><X size={18} /></button></header><form onSubmit={saveRecord}>
      {formError && <div className="admin-experience-form-error"><AlertCircle size={16} />{t("recordFormError")}</div>}
      <section><h3>{t("basicInfoSection")}</h3><div className="admin-experience-form-grid"><label>{t("titleEnLabel")} *<input dir="ltr" value={form.titleEn} onChange={(event) => setForm((current) => ({ ...current, titleEn: event.target.value }))} placeholder="e.g. Frontend Developer" /></label><label>{t("titleArLabel")} *<input dir="rtl" value={form.titleAr} onChange={(event) => setForm((current) => ({ ...current, titleAr: event.target.value }))} placeholder="Ù…Ø«Ø§Ù„: Ù…Ø·ÙˆØ± ÙˆØ§Ø¬Ù‡Ø§Øª Ø£Ù…Ø§Ù…ÙŠØ©" /></label><label>{t("orgEnLabel")} *<input dir="ltr" value={form.organizationEn} onChange={(event) => setForm((current) => ({ ...current, organizationEn: event.target.value }))} placeholder="Organization or institution" /></label><label>{t("orgArLabel")} *<input dir="rtl" value={form.organizationAr} onChange={(event) => setForm((current) => ({ ...current, organizationAr: event.target.value }))} placeholder="Ø§Ø³Ù… Ø§Ù„Ù…Ø¤Ø³Ø³Ø© Ø£Ùˆ Ø§Ù„Ø¬Ù‡Ø©" /></label></div></section>
      <section><h3>{t("durationSection")}</h3><div className="admin-experience-form-grid three"><label>{t("recordTypeLabel")} *<select value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value as RecordType }))}>{recordTypes.map((type) => <option key={type} value={type}>{typeLabel(type)}</option>)}</select></label><label>{t("startDateLabel")} *<input type="month" value={form.startDate} onChange={(event) => setForm((current) => ({ ...current, startDate: event.target.value }))} /></label><label>{t("endDateLabel")}<input type="month" disabled={form.current} value={form.endDate} onChange={(event) => setForm((current) => ({ ...current, endDate: event.target.value }))} /></label></div><label className="admin-experience-toggle"><span>{t("currentlyActiveLabel")}</span><input type="checkbox" checked={form.current} onChange={(event) => setForm((current) => ({ ...current, current: event.target.checked, endDate: event.target.checked ? "" : current.endDate }))} /></label></section>
      <section><h3>{t("descriptionSection")}</h3><div className="admin-experience-form-grid"><label>{t("descEnLabel")}<textarea dir="ltr" rows={3} value={form.descriptionEn} onChange={(event) => setForm((current) => ({ ...current, descriptionEn: event.target.value }))} placeholder="Key responsibilities, coursework, or achievements..." /></label><label>{t("descArLabel")}<textarea dir="rtl" rows={3} value={form.descriptionAr} onChange={(event) => setForm((current) => ({ ...current, descriptionAr: event.target.value }))} placeholder="Ø§Ù„Ù…Ø³Ø¤ÙˆÙ„ÙŠØ§Øª Ø£Ùˆ Ù…Ø­ØªÙˆÙ‰ Ø§Ù„ØªØ¯Ø±ÙŠØ¨ Ø£Ùˆ Ø§Ù„Ø¥Ù†Ø¬Ø§Ø²Ø§Øª..." /></label></div></section>
      <section><h3>{t("displaySettingsSection")}</h3><div className="admin-experience-display-grid"><label>{t("displayOrderLabel")}<input type="number" min="1" value={form.order} onChange={(event) => setForm((current) => ({ ...current, order: Number(event.target.value) }))} /></label><label className="admin-experience-toggle"><span>{t("visibilityToggleLabel")}</span><input type="checkbox" checked={form.visible} onChange={(event) => setForm((current) => ({ ...current, visible: event.target.checked }))} /></label></div></section>
      <footer><button type="button" onClick={() => setModalOpen(false)}>{t("cancelBtn")}</button><button type="submit"><Check size={16} />{t("saveRecordBtn")}</button></footer>
      </form></section></div>}

    {currentRecord && <div className="admin-experience-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteId(null); }}><section className="admin-experience-delete-modal" role="dialog" aria-modal="true" aria-labelledby="admin-experience-delete-title"><div className="admin-experience-delete-copy"><span><Trash2 size={21} /></span><div><h2 id="admin-experience-delete-title">{t("deleteRecordTitle")}</h2><p>{t("deleteRecordWarning")}</p><strong>{rtl ? currentRecord.titleAr : currentRecord.titleEn}</strong><small>{rtl ? currentRecord.organizationAr : currentRecord.organizationEn}</small></div></div><footer><button type="button" onClick={() => setDeleteId(null)}>{t("cancelBtn")}</button><button type="button" onClick={confirmDelete}>{t("confirmDeleteBtn")}</button></footer></section></div>}
    {toast && <div className="admin-experience-toast" role="status"><Check size={17} /><span>{toast}</span><button type="button" aria-label={t("dismissToast")} onClick={() => setToast("")}><X size={15} /></button></div>}
  </main>;
}
