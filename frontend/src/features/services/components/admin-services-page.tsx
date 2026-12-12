"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { PageLoading } from "@/components/shared/data-state";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import { servicesApi } from "@/features/services/services/services-api";
import { AlertCircle, Check, Code2, Database, Eye, EyeOff, Globe2, Layers3, Plus, RefreshCw, Search, Server, Trash2, Workflow, X } from "lucide-react";

type Service = { id: string; nameEn: string; nameAr: string; descriptionEn: string; descriptionAr: string; icon: string; order: number; active: boolean };
type ServiceForm = Omit<Service, "id">;
const iconComponents = { web: Globe2, code: Code2, dns: Server, storage: Database, layers: Layers3, api: Workflow };
const iconNames = Object.keys(iconComponents) as (keyof typeof iconComponents)[];
const emptyForm: ServiceForm = { nameEn: "", nameAr: "", descriptionEn: "", descriptionAr: "", icon: "web", order: 1, active: true };

export function AdminServicesPage() {
  const t = useTranslations("adminServices");
  const stateText = useTranslations("asyncState");
  const { locale } = useUiPreferences();
  const rtl = locale === "ar";
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "active" | "hidden">("all");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ServiceForm>(emptyForm);
  const [formError, setFormError] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => { let active = true; servicesApi.list().then((items) => { if (active) setServices(items.map((item) => ({ id: item.id, nameEn: item.name.en, nameAr: item.name.ar, descriptionEn: item.description.en, descriptionAr: item.description.ar, icon: item.icon, order: item.order, active: item.active }))); }).catch(() => { if (active) setToast(rtl ? "ØªØ¹Ø°Ø± ØªØ­Ù…ÙŠÙ„ Ø§Ù„Ø®Ø¯Ù…Ø§Øª Ù…Ù† Ø§Ù„Ø®Ø§Ø¯Ù…." : "Could not load services from the API."); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [rtl]);

  const visibleServices = useMemo(() => services.slice().sort((a, b) => a.order - b.order).filter((service) => filter === "all" || service.active === (filter === "active")).filter((service) => !query.trim() || `${service.nameEn} ${service.nameAr}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [filter, query, services]);
  const stats = [
    { label: t("statTotal"), value: services.length, icon: Layers3, tone: "indigo" },
    { label: t("statActive"), value: services.filter((service) => service.active).length, icon: Eye, tone: "green" },
    { label: t("statHidden"), value: services.filter((service) => !service.active).length, icon: EyeOff, tone: "amber" },
  ];
  const currentService = services.find((service) => service.id === deleteId);

  function openForm(service?: Service) {
    setEditingId(service?.id ?? null);
    setForm(service ? { nameEn: service.nameEn, nameAr: service.nameAr, descriptionEn: service.descriptionEn, descriptionAr: service.descriptionAr, icon: service.icon, order: service.order, active: service.active } : { ...emptyForm, order: services.length + 1 });
    setFormError(false);
    setModalOpen(true);
  }

  async function saveService(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.nameEn.trim() || !form.nameAr.trim() || !form.descriptionEn.trim() || !form.descriptionAr.trim()) { setFormError(true); return; }
    const payload = { name: { en: form.nameEn, ar: form.nameAr }, description: { en: form.descriptionEn, ar: form.descriptionAr }, icon: form.icon, order: form.order, active: form.active };
    try { const result = editingId ? await servicesApi.update(editingId, payload) : await servicesApi.create(payload); const record = { id: result.id, nameEn: result.name.en, nameAr: result.name.ar, descriptionEn: result.description.en, descriptionAr: result.description.ar, icon: result.icon, order: result.order, active: result.active }; if (editingId) setServices((current) => current.map((service) => service.id === editingId ? record : service)); else setServices((current) => [...current, record]); }
    catch { setToast(rtl ? "ØªØ¹Ø°Ø± Ø­ÙØ¸ Ø§Ù„Ø®Ø¯Ù…Ø©. Ø­Ø§ÙˆÙ„ Ù…Ø±Ø© Ø£Ø®Ø±Ù‰." : "Could not save the service. Please try again."); return; }
    setModalOpen(false);
    setToast(editingId ? t("toastUpdated") : t("toastSaved"));
    setFormError(false);
  }

  async function toggleActive(service: Service) {
    try { await servicesApi.update(service.id, { name: { en: service.nameEn, ar: service.nameAr }, description: { en: service.descriptionEn, ar: service.descriptionAr }, icon: service.icon, order: service.order, active: !service.active }); } catch { setToast(rtl ? "ØªØ¹Ø°Ø± ØªØ­Ø¯ÙŠØ« Ø¸Ù‡ÙˆØ± Ø§Ù„Ø®Ø¯Ù…Ø©." : "Could not update service visibility."); return; }
    setServices((current) => current.map((item) => item.id === service.id ? { ...item, active: !item.active } : item));
    setToast(service.active ? t("toastHidden") : t("toastShown"));
  }

  async function confirmDelete() {
    if (!deleteId) return;
    try { await servicesApi.remove(deleteId); } catch { setToast(rtl ? "ØªØ¹Ø°Ø± Ø­Ø°Ù Ø§Ù„Ø®Ø¯Ù…Ø©." : "Could not delete the service."); return; }
    setServices((current) => current.filter((service) => service.id !== deleteId));
    setDeleteId(null);
    setToast(t("toastDeleted"));
  }

  async function refreshFromApi() { try { const items = await servicesApi.list(); setServices(items.map((item) => ({ id: item.id, nameEn: item.name.en, nameAr: item.name.ar, descriptionEn: item.description.en, descriptionAr: item.description.ar, icon: item.icon, order: item.order, active: item.active }))); setFilter("all"); setQuery(""); setToast(t("toastRefreshed")); } catch { setToast(rtl ? "ØªØ¹Ø°Ø± ØªØ­Ù…ÙŠÙ„ Ø§Ù„Ø®Ø¯Ù…Ø§Øª Ù…Ù† Ø§Ù„Ø®Ø§Ø¯Ù…." : "Could not load services from the API."); } }
  const ServiceIcon = (icon: string) => iconComponents[icon as keyof typeof iconComponents] ?? Globe2;

  if (loading) return <PageLoading label={stateText("loadingContent")} />;

  return <main className="admin-services-page" dir={rtl ? "rtl" : "ltr"}>
    <section className="admin-services-stat-grid" aria-label={t("statisticsLabel")}>
      {stats.map(({ label, value, icon: Icon, tone }) => <article className="admin-services-stat-card" key={label}><div><span>{label}</span><strong>{value}</strong></div><span className={`admin-services-stat-icon tone-${tone}`}><Icon size={22} /></span></article>)}
    </section>

    <section className="admin-services-controls" aria-label={t("actionsAndFilters")}>
      <div className="admin-services-toolbar"><label className="admin-services-search"><Search size={18} aria-hidden="true" /><input type="search" aria-label={t("searchLabel")} placeholder={t("searchPlaceholder")} value={query} onChange={(event) => setQuery(event.target.value)} /></label><div><button className="admin-services-refresh" type="button" onClick={refreshFromApi} aria-label={t("refresh")} title={t("refresh")}><RefreshCw size={17} /></button><button className="admin-services-add" type="button" onClick={() => openForm()}><Plus size={18} />{t("addNewService")}</button></div></div>
      <div className="admin-services-filter-tabs" role="tablist" aria-label={t("filterTabs")}>
        {(["all", "active", "hidden"] as const).map((value) => <button key={value} type="button" role="tab" aria-selected={filter === value} className={filter === value ? "is-active" : ""} onClick={() => setFilter(value)}>{t(value === "all" ? "filterAll" : value === "active" ? "filterActive" : "filterHidden")}</button>)}
      </div>
    </section>

    {services.length === 0 ? <section className="admin-services-empty"><span><Layers3 size={25} /></span><h2>{t("emptyTitle")}</h2><p>{t("emptyDescription")}</p><button type="button" onClick={() => openForm()}><Plus size={17} />{t("addFirstService")}</button></section>
      : visibleServices.length === 0 ? <section className="admin-services-empty no-results"><span><Search size={25} /></span><h2>{t("noResultsTitle")}</h2><p>{t("noResultsDescription")}</p><button type="button" onClick={() => { setFilter("all"); setQuery(""); }}>{t("clearFilters")}</button></section>
      : <section className="admin-services-grid" aria-label={t("managedServices")}>
        {visibleServices.map((service) => { const Icon = ServiceIcon(service.icon); return <article className="admin-service-card" key={service.id}><div className="admin-service-card-main"><div className="admin-service-card-top"><span className="admin-service-icon"><Icon size={22} /></span><div><span className="admin-service-order">#{service.order}</span><span className={`admin-service-status${service.active ? " is-active" : " is-hidden"}`}>{service.active ? t("statusActive") : t("statusHidden")}</span></div></div><h2>{rtl ? service.nameAr : service.nameEn}</h2><p>{rtl ? service.descriptionAr : service.descriptionEn}</p></div><footer><button type="button" className="admin-service-edit" onClick={() => openForm(service)}><Code2 size={14} />{t("editBtn")}</button><div><button type="button" aria-label={service.active ? t("hideBtn") : t("showBtn")} title={service.active ? t("hideBtn") : t("showBtn")} onClick={() => toggleActive(service)}>{service.active ? <EyeOff size={16} /> : <Eye size={16} />}</button><button type="button" className="delete" aria-label={t("deleteServiceTitle")} onClick={() => setDeleteId(service.id)}><Trash2 size={16} /></button></div></footer></article>; })}
      </section>}

    {modalOpen && <div className="admin-services-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}><section className="admin-services-modal" role="dialog" aria-modal="true" aria-labelledby="admin-service-modal-title"><header><h2 id="admin-service-modal-title">{t(editingId ? "editServiceModalTitle" : "addServiceModalTitle")}</h2><button type="button" aria-label={t("closeModal")} onClick={() => setModalOpen(false)}><X size={18} /></button></header><form onSubmit={saveService}>
      {formError && <div className="admin-services-form-error"><AlertCircle size={16} />{t("serviceFormError")}</div>}
      <div className="admin-services-form-grid"><label>{t("serviceNameEn")} *<input dir="ltr" value={form.nameEn} onChange={(event) => setForm((current) => ({ ...current, nameEn: event.target.value }))} placeholder="e.g. Frontend Development" /></label><label>{t("serviceNameAr")} *<input dir="rtl" value={form.nameAr} onChange={(event) => setForm((current) => ({ ...current, nameAr: event.target.value }))} placeholder="Ù…Ø«Ø§Ù„: ØªØ·ÙˆÙŠØ± Ø§Ù„ÙˆØ§Ø¬Ù‡Ø§Øª Ø§Ù„Ø£Ù…Ø§Ù…ÙŠØ©" /></label></div>
      <div className="admin-services-form-grid"><label>{t("serviceDescEn")} *<textarea dir="ltr" rows={3} value={form.descriptionEn} onChange={(event) => setForm((current) => ({ ...current, descriptionEn: event.target.value }))} placeholder="Describe the service..." /></label><label>{t("serviceDescAr")} *<textarea dir="rtl" rows={3} value={form.descriptionAr} onChange={(event) => setForm((current) => ({ ...current, descriptionAr: event.target.value }))} placeholder="Ø§ÙƒØªØ¨ ÙˆØµÙÙ‹Ø§ Ù…Ø®ØªØµØ±Ù‹Ø§ Ù„Ù„Ø®Ø¯Ù…Ø©..." /></label></div>
      <div className="admin-services-icon-row"><div className="admin-services-icon-picker"><label>{t("serviceIcon")}</label><div><span className="admin-services-icon-preview">{(() => { const Icon = ServiceIcon(form.icon); return <Icon size={21} />; })()}</span><input dir="ltr" value={form.icon} aria-label={t("serviceIcon")} onChange={(event) => setForm((current) => ({ ...current, icon: event.target.value }))} />{iconNames.map((icon) => { const Icon = ServiceIcon(icon); return <button type="button" key={icon} title={icon} aria-label={`${t("chooseIcon")} ${icon}`} onClick={() => setForm((current) => ({ ...current, icon }))}><Icon size={16} /></button>; })}</div></div><label className="admin-services-order-field">{t("displayOrder")}<input type="number" min="1" value={form.order} onChange={(event) => setForm((current) => ({ ...current, order: Number(event.target.value) }))} /></label></div>
      <label className="admin-services-active-toggle"><span>{t("visibilityToggleLabel")}</span><input type="checkbox" checked={form.active} onChange={(event) => setForm((current) => ({ ...current, active: event.target.checked }))} /></label>
      <footer><button className="admin-services-cancel" type="button" onClick={() => setModalOpen(false)}>{t("cancelBtn")}</button><button className="admin-services-submit" type="submit"><Check size={16} />{t("saveServiceBtn")}</button></footer>
      </form></section></div>}

    {currentService && <div className="admin-services-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteId(null); }}><section className="admin-services-delete-modal" role="dialog" aria-modal="true" aria-labelledby="admin-service-delete-title"><div className="admin-services-delete-copy"><span><Trash2 size={21} /></span><div><h2 id="admin-service-delete-title">{t("deleteServiceTitle")}</h2><p>{t("deleteServiceWarning")}</p><strong>{rtl ? currentService.nameAr : currentService.nameEn}</strong></div></div><footer><button type="button" onClick={() => setDeleteId(null)}>{t("cancelBtn")}</button><button type="button" onClick={confirmDelete}>{t("confirmDeleteBtn")}</button></footer></section></div>}
    {toast && <div className="admin-services-toast" role="status"><Check size={17} /><span>{toast}</span><button type="button" aria-label={t("dismissToast")} onClick={() => setToast("")}><X size={15} /></button></div>}
  </main>;
}
