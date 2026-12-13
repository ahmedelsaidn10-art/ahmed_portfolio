"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import { projectsApi } from "@/features/projects/services/projects-api";
import { apiRequest } from "@/lib/api/client";
import { Check, CloudUpload, Code2, ImagePlus, Link2, LoaderCircle, Plus, Save, Search, X } from "lucide-react";
import { PageLoadError, PageLoading } from "@/components/shared/data-state";

type EditorMode = "add" | "edit";
type ProjectFormData = {
  nameEn: string; nameAr: string; category: string; shortEn: string; shortAr: string;
  overviewEn: string; overviewAr: string; featuresEn: string[]; featuresAr: string[];
  roleEn: string; roleAr: string; cover: string; gallery: { id: number; src: string; name: string }[];
  technologies: string[]; liveUrl: string; repoUrl: string; status: "Draft" | "Published";
  featured: boolean; visible: boolean; order: number;
};

const initialForm = (): ProjectFormData => ({
  nameEn: "", nameAr: "", category: "Full-Stack", shortEn: "", shortAr: "", overviewEn: "", overviewAr: "",
  featuresEn: [""], featuresAr: [""], roleEn: "", roleAr: "", cover: "", technologies: [], liveUrl: "", repoUrl: "",
  status: "Draft", featured: false, visible: true, order: 1, gallery: [],
});

const technologyOptions = ["HTML5", "CSS3", "JavaScript", "TypeScript", "React", "Next.js", "Tailwind CSS", "Node.js", "Express.js", "PostgreSQL", "MongoDB", "Prisma"];
function readFile(file: File) { return new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Invalid file")); reader.onerror = () => reject(new Error("Could not read file")); reader.readAsDataURL(file); }); }

export function AdminProjectEditor({ projectId }: { projectId?: string }) {
  const router = useRouter();
  const t = useTranslations("adminProjectForm");
  const { locale } = useUiPreferences();
  const mode: EditorMode = projectId ? "edit" : "add";
  const [form, setForm] = useState<ProjectFormData>(initialForm);
  const [techInput, setTechInput] = useState("");
  const [toast, setToast] = useState("");
  const [dirty, setDirty] = useState(false);
  const [unsavedOpen, setUnsavedOpen] = useState(false);
  const [coverError, setCoverError] = useState("");
  const [uploadsInProgress, setUploadsInProgress] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingProject, setIsLoadingProject] = useState(mode === "edit");
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const stateText = useTranslations("asyncState");

  useEffect(() => { if (mode !== "edit" || !projectId) return; let active = true; projectsApi.get(projectId).then((project) => { if (!active) return; setForm({ nameEn: project.name.en, nameAr: project.name.ar, category: project.category, shortEn: project.shortDescription.en, shortAr: project.shortDescription.ar, overviewEn: project.overview.en, overviewAr: project.overview.ar, featuresEn: project.features.en.length ? project.features.en : [""], featuresAr: project.features.ar.length ? project.features.ar : [""], roleEn: project.roleDescription.en, roleAr: project.roleDescription.ar, cover: project.coverUrl ?? "", gallery: project.gallery.map((image, id) => ({ id, src: image.url, name: image.alt.en })), technologies: project.technologies, liveUrl: project.liveUrl ?? "", repoUrl: project.repositoryUrl ?? "", status: project.status === "published" ? "Published" : "Draft", featured: project.featured, visible: project.visible, order: project.order }); }).catch(() => { if (active) setLoadError(true); }).finally(() => { if (active) setIsLoadingProject(false); }); return () => { active = false; }; }, [mode, projectId, locale, loadAttempt]);

  useEffect(() => () => {
    if (form.cover.startsWith("blob:")) URL.revokeObjectURL(form.cover);
    form.gallery.forEach((image) => { if (image.src.startsWith("blob:")) URL.revokeObjectURL(image.src); });
  }, [form.cover, form.gallery]);

  const suggestions = useMemo(() => {
    const query = techInput.trim().toLowerCase();
    return technologyOptions.filter((item) => !form.technologies.includes(item) && (!query || item.toLowerCase().includes(query)));
  }, [form.technologies, techInput]);

  function update<K extends keyof ProjectFormData>(key: K, value: ProjectFormData[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setDirty(true);
    setToast("");
  }

  function addTechnology(value = techInput) {
    const technology = value.trim();
    if (!technology || form.technologies.some((item) => item.toLowerCase() === technology.toLowerCase())) return;
    update("technologies", [...form.technologies, technology]);
    setTechInput("");
  }

  function addFeature(language: "featuresEn" | "featuresAr") {
    update(language, [...form[language], ""]);
  }

  function setFeature(language: "featuresEn" | "featuresAr", index: number, value: string) {
    update(language, form[language].map((item, row) => row === index ? value : item));
  }

  function removeFeature(language: "featuresEn" | "featuresAr", index: number) {
    update(language, form[language].filter((_, row) => row !== index));
  }

  async function selectCover(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    input.value = "";
    if (file.size > 5 * 1024 * 1024) { setCoverError(t("imageTooLarge")); return; }
    setCoverError("");
    const localUrl = URL.createObjectURL(file);
    update("cover", localUrl);
    setUploadsInProgress((count) => count + 1);
    try { const dataUri = await readFile(file); const uploaded = await apiRequest<{ data: { url: string } }>("admin/uploads", { method: "POST", body: JSON.stringify({ dataUri, purpose: "project-cover" }) }); update("cover", uploaded.data.url); }
    catch { setCoverError(locale === "ar" ? "تعذر رفع الصورة. تأكد من إعداد خدمة الصور." : "Could not upload the image. Check the image service configuration."); }
    finally { setUploadsInProgress((count) => Math.max(0, count - 1)); }
  }

  async function addGalleryImages(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const selectedFiles = Array.from(input.files ?? []);
    input.value = "";
    const files = selectedFiles.filter((file) => file.size <= 5 * 1024 * 1024);
    if (files.length !== selectedFiles.length) setCoverError(t("imageTooLarge"));
    if (!files.length) return;

    const previews = files.map((file) => ({ id: Date.now() + Math.random(), src: URL.createObjectURL(file), name: file.name }));
    update("gallery", [...form.gallery, ...previews]);
    setUploadsInProgress((count) => count + 1);
    try {
      const uploadedImages = await Promise.all(files.map(async (file, index) => {
        const dataUri = await readFile(file);
        const uploaded = await apiRequest<{ data: { url: string } }>("admin/uploads", { method: "POST", body: JSON.stringify({ dataUri, purpose: "project-gallery" }) });
        return { ...previews[index], src: uploaded.data.url };
      }));
      setForm((current) => ({ ...current, gallery: [...current.gallery.filter((image) => !previews.some((preview) => preview.id === image.id)), ...uploadedImages] }));
      setDirty(true);
    } catch {
      setCoverError(locale === "ar" ? "تعذر رفع بعض الصور. تأكد من إعداد خدمة الصور." : "Could not upload the gallery images. Check the image service configuration.");
    } finally {
      setUploadsInProgress((count) => Math.max(0, count - 1));
    }
  }

  async function save(kind: "draft" | "publish" | "primary") {
    if (isSaving) return;
    if (uploadsInProgress > 0) { setToast(t("waitForUploads")); return; }
    if (!form.nameEn.trim() || !form.shortEn.trim()) {
      setToast(t("requiredFieldsError"));
      return;
    }
    const status = kind === "draft" ? "draft" : kind === "publish" ? "published" : form.status.toLowerCase() as "draft" | "published";
    setIsSaving(true);
    const payload = { slug: form.nameEn.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `project-${Date.now()}`, name: { en: form.nameEn, ar: form.nameAr }, category: form.category, shortDescription: { en: form.shortEn, ar: form.shortAr }, overview: { en: form.overviewEn, ar: form.overviewAr }, features: { en: form.featuresEn.filter(Boolean), ar: form.featuresAr.filter(Boolean) }, roleDescription: { en: form.roleEn, ar: form.roleAr }, coverUrl: form.cover || null, gallery: form.gallery.map((image, order) => ({ url: image.src, alt: { en: image.name, ar: "" }, order })), technologies: form.technologies, liveUrl: form.liveUrl || null, repositoryUrl: form.repoUrl || null, status, featured: form.featured, visible: form.visible, order: form.order };
    try { await (mode === "edit" ? projectsApi.update(projectId!, payload) : projectsApi.create(payload)); setDirty(false); router.replace("/admin/projects"); }
    catch { setToast(locale === "ar" ? "تعذر حفظ المشروع. راجع البيانات وحاول مرة أخرى." : "Could not save the project. Check the fields and try again."); }
    finally { setIsSaving(false); }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    save(mode === "add" ? "publish" : "primary");
  }

  if (isLoadingProject) return <PageLoading label={stateText("loadingProjects")} />;
  if (loadError) return <PageLoadError title={stateText("loadErrorTitle")} description={stateText("loadErrorDescription")} retryLabel={stateText("retry")} onRetry={() => { setIsLoadingProject(true); setLoadError(false); setLoadAttempt((attempt) => attempt + 1); }} />;

  function requestCancel() {
    if (dirty) setUnsavedOpen(true);
    else router.push("/admin/projects");
  }

  function handleTechKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") { event.preventDefault(); addTechnology(); }
  }

  return (
    <main className="admin-project-editor-page" dir={locale === "ar" ? "rtl" : "ltr"}>
      {toast && <div className="admin-editor-toast" role="status"><Check size={17} /><span>{toast}</span><button type="button" onClick={() => setToast("")} aria-label={t("dismissNotice")}><X size={16} /></button></div>}

      <form className="admin-editor-form" onSubmit={submit}>
        <div className="admin-editor-main-column">
          <section className="admin-editor-card">
            <div className="admin-editor-card-heading"><h2>{t("basicInfoTitle")}</h2></div>
            <div className="admin-editor-two-column">
              <label className="admin-editor-field">{t("nameEnLabel")}<input value={form.nameEn} onChange={(event) => update("nameEn", event.target.value)} placeholder="e.g. Project name" /></label>
              <label className="admin-editor-field" dir="rtl">{t("nameArLabel")}<input value={form.nameAr} onChange={(event) => update("nameAr", event.target.value)} placeholder={t("nameArPlaceholder")} /></label>
            </div>
            <label className="admin-editor-field">{t("categoryLabel")}<select value={form.category} onChange={(event) => update("category", event.target.value)}><option>Full-Stack</option><option>Frontend</option><option>Backend</option></select></label>
            <div className="admin-editor-two-column">
              <label className="admin-editor-field">{t("shortDescEnLabel")}<textarea rows={3} value={form.shortEn} onChange={(event) => update("shortEn", event.target.value)} placeholder={t("shortDescEnPlaceholder")} /></label>
              <label className="admin-editor-field" dir="rtl">{t("shortDescArLabel")}<textarea rows={3} value={form.shortAr} onChange={(event) => update("shortAr", event.target.value)} placeholder={t("shortDescArPlaceholder")} /></label>
            </div>
          </section>

          <section className="admin-editor-card">
            <div className="admin-editor-card-heading"><h2>{t("detailsTitle")}</h2></div>
            <div className="admin-editor-two-column">
              <label className="admin-editor-field">{t("overviewEnLabel")}<textarea rows={4} value={form.overviewEn} onChange={(event) => update("overviewEn", event.target.value)} placeholder={t("overviewEnPlaceholder")} /></label>
              <label className="admin-editor-field" dir="rtl">{t("overviewArLabel")}<textarea rows={4} value={form.overviewAr} onChange={(event) => update("overviewAr", event.target.value)} placeholder={t("overviewArPlaceholder")} /></label>
            </div>
            <div className="admin-editor-two-column">
              {(["featuresEn", "featuresAr"] as const).map((key) => <div className="admin-editor-repeatable" key={key} dir={key === "featuresAr" ? "rtl" : "ltr"}>
                <div className="admin-editor-repeatable-heading"><span>{t(key === "featuresEn" ? "featuresEnLabel" : "featuresArLabel")}</span><button type="button" onClick={() => addFeature(key)}><Plus size={14} />{t("addFeature")}</button></div>
                {form[key].map((feature, index) => <div className="admin-editor-repeatable-row" key={`${key}-${index}`}><input value={feature} onChange={(event) => setFeature(key, index, event.target.value)} placeholder={key === "featuresEn" ? t("featureEnPlaceholder") : t("featureArPlaceholder")} /><button type="button" aria-label={t("removeFeature")} onClick={() => removeFeature(key, index)}><X size={15} /></button></div>)}
              </div>)}
            </div>
            <div className="admin-editor-two-column">
              <label className="admin-editor-field">{t("roleEnLabel")}<textarea rows={3} value={form.roleEn} onChange={(event) => update("roleEn", event.target.value)} placeholder={t("roleEnPlaceholder")} /></label>
              <label className="admin-editor-field" dir="rtl">{t("roleArLabel")}<textarea rows={3} value={form.roleAr} onChange={(event) => update("roleAr", event.target.value)} placeholder={t("roleArPlaceholder")} /></label>
            </div>
          </section>
          <section className="admin-editor-card">
            <div className="admin-editor-card-heading"><h2>{t("imagesTitle")}</h2><span>Cloudinary</span></div>
            <div className="admin-editor-field-group">
              <span className="admin-editor-field-label">{t("coverImageLabel")}</span>
              <label className="admin-cover-dropzone"><CloudUpload size={28} /><strong>{t("dropCoverText")}</strong><span>{t("uploadHint")}</span><input type="file" accept="image/png,image/jpeg,image/webp" onChange={selectCover} /></label>
              {coverError && <p className="admin-editor-image-error">{coverError}</p>}
              {uploadsInProgress > 0 && <p className="admin-editor-image-status" role="status">{t("uploadingImages")}</p>}
              {form.cover && <div className="admin-cover-preview"><Image src={form.cover} alt={t("coverImagePreview")} width={640} height={360} unoptimized={form.cover.startsWith("blob:") || form.cover.startsWith("data:")} /><div><span>{mode === "edit" ? t("currentCover") : t("selectedCover")}</span><button type="button" onClick={() => update("cover", "")}>{t("removeImage")}</button></div></div>}
            </div>
            <div className="admin-editor-field-group">
              <span className="admin-editor-field-label">{t("galleryLabel")}</span>
              <label className="admin-gallery-upload"><ImagePlus size={16} />{t("uploadScreenshots")}<input type="file" accept="image/*" multiple onChange={addGalleryImages} /></label>
              {form.gallery.length > 0 && <div className="admin-editor-gallery">{form.gallery.map((image) => <div key={image.id}><Image src={image.src} alt={image.name} width={120} height={75} unoptimized={image.src.startsWith("blob:") || image.src.startsWith("data:")} /><button type="button" onClick={() => update("gallery", form.gallery.filter((item) => item.id !== image.id))} aria-label={t("removeImage")}><X size={13} /></button></div>)}</div>}
            </div>
          </section>

          <section className="admin-editor-card">
            <div className="admin-editor-card-heading"><h2>{t("techTitle")}</h2></div>
            <div className="admin-editor-tech-input"><div><Search size={17} /><input value={techInput} onChange={(event) => setTechInput(event.target.value)} onKeyDown={handleTechKey} placeholder={t("techSearchPlaceholder")} /></div><button type="button" onClick={() => addTechnology()}><Plus size={15} />{t("addTechBtn")}</button></div>
            <div className="admin-editor-tech-list">{form.technologies.map((technology) => <span key={technology}>{technology}<button type="button" onClick={() => update("technologies", form.technologies.filter((item) => item !== technology))} aria-label={t("removeTechnology", { name: technology })}><X size={12} /></button></span>)}</div>
            <div className="admin-editor-tech-suggestions">{suggestions.map((technology) => <button type="button" key={technology} onClick={() => addTechnology(technology)}>{technology}<Plus size={12} /></button>)}</div>
          </section>

        </div>

        <aside className="admin-editor-side-column">
          <section className="admin-editor-card">
            <div className="admin-editor-card-heading"><h2>{t("linksTitle")}</h2><Link2 size={16} /></div>
            <label className="admin-editor-field">{t("liveUrlLabel")}<span className="admin-editor-icon-input"><Link2 size={17} /><input dir="ltr" type="url" value={form.liveUrl} onChange={(event) => update("liveUrl", event.target.value)} placeholder="https://example.com" /></span></label>
            <label className="admin-editor-field">{t("githubUrlLabel")}<span className="admin-editor-icon-input"><Code2 size={17} /><input dir="ltr" type="url" value={form.repoUrl} onChange={(event) => update("repoUrl", event.target.value)} placeholder="https://github.com/username/repo" /></span></label>
          </section>

          <section className="admin-editor-card">
            <div className="admin-editor-card-heading"><h2>{t("pubTitle")}</h2></div>
            {mode === "edit" && <label className="admin-editor-field">{t("statusLabel")}<select value={form.status} onChange={(event) => update("status", event.target.value as ProjectFormData["status"])}><option value="Draft">{t("statusDraft")}</option><option value="Published">{t("statusPublished")}</option></select></label>}
            <label className="admin-editor-toggle"><span>{t("featuredLabel")}</span><input type="checkbox" checked={form.featured} onChange={(event) => update("featured", event.target.checked)} /></label>
            <label className="admin-editor-toggle"><span>{t("visibilityLabel")}</span><input type="checkbox" checked={form.visible} onChange={(event) => update("visible", event.target.checked)} /></label>
            <label className="admin-editor-field">{t("orderLabel")}<input type="number" min={1} value={form.order} onChange={(event) => update("order", Number(event.target.value))} /></label>
          </section>

          <section className="admin-editor-card admin-editor-live-preview">
            <div className="admin-editor-card-heading"><h2>{t("previewTitle")}</h2><span className={`admin-preview-status is-${form.status.toLowerCase()}`}>{form.status === "Draft" ? t("statusDraft") : t("statusPublished")}</span></div>
            <div className="admin-live-preview-card">
              {form.cover ? <Image src={form.cover} alt={t("coverImagePreview")} width={640} height={360} unoptimized={form.cover.startsWith("blob:") || form.cover.startsWith("data:")} /> : <div className="admin-preview-cover-placeholder"><ImagePlus size={24} /></div>}
              <div><span className="admin-preview-category">{form.category}</span>{form.featured && <span className="admin-preview-featured">{t("featuredBadge")}</span>}<h3>{form.nameEn || t("previewDefaultName")}</h3><p>{form.shortEn || t("previewDefaultDesc")}</p><div className="admin-preview-tech">{form.technologies.slice(0, 4).map((technology) => <span key={technology}>{technology}</span>)}</div></div>
            </div>
          </section>
        </aside>

        <footer className="admin-editor-actions">
          <button className="admin-editor-cancel" type="button" onClick={requestCancel}>{t("cancel")}</button>
          <div><button className="admin-editor-save-draft" type="button" disabled={isSaving || uploadsInProgress > 0} onClick={() => save("draft")}>{isSaving ? <LoaderCircle size={15} className="is-spinning" /> : <Save size={15} />}{isSaving ? stateText("loading") : t("saveDraftBtn")}</button><button className="admin-editor-publish" type="submit" disabled={isSaving || uploadsInProgress > 0}>{isSaving ? <LoaderCircle size={16} className="is-spinning" /> : <Check size={16} />}{isSaving ? stateText("loading") : mode === "edit" ? t("updateProjectBtn") : t("publishProjectBtn")}</button></div>
        </footer>
      </form>

      {unsavedOpen && <div className="admin-editor-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setUnsavedOpen(false); }}><section className="admin-editor-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="unsaved-title"><span className="admin-editor-warning-icon">!</span><h2 id="unsaved-title">{t("unsavedTitle")}</h2><p>{t("unsavedDescription")}</p><div><button type="button" onClick={() => setUnsavedOpen(false)}>{t("stayBtn")}</button><button type="button" onClick={() => router.push("/admin/projects")}>{t("leaveBtn")}</button></div></section></div>}
    </main>
  );
}
