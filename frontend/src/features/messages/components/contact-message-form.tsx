"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Check, Mail, X } from "lucide-react";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import { messagesApi } from "@/features/messages/services/messages-api";

type ContactField = "name" | "email" | "subject" | "message";

export function ContactMessageForm() {
  const t = useTranslations("home");
  const { locale } = useUiPreferences();
  const [open, setOpen] = useState(false);
  const [readyToSend, setReadyToSend] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<ContactField, string>>>({});

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const name = String(formData.get("name") ?? "").trim();
    const senderEmail = String(formData.get("email") ?? "").trim();
    const subject = String(formData.get("subject") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    const requiredMessage = locale === "ar" ? "الحقل مطلوب." : "This field is required.";
    const errors: Partial<Record<ContactField, string>> = {};
    if (!name) errors.name = requiredMessage;
    if (!senderEmail) errors.email = requiredMessage;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) errors.email = locale === "ar" ? "أدخل بريدًا إلكترونيًا صالحًا." : "Enter a valid email address.";
    if (!subject) errors.subject = requiredMessage;
    if (!message) errors.message = requiredMessage;
    setFieldErrors(errors);
    if (Object.keys(errors).length) { setReadyToSend(false); setSendError(""); return; }

    setSending(true);
    setSendError("");
    setReadyToSend(false);
    try {
      await messagesApi.submit({ senderName: name, email: senderEmail, subject, body: message });
      formElement.reset();
      setFieldErrors({});
      setReadyToSend(true);
    } catch {
      setReadyToSend(false);
      setSendError(locale === "ar" ? "تعذر إرسال رسالتك الآن. حاول مرة أخرى." : "Your message could not be sent right now. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <button className="button-primary contact-me-button" type="button" onClick={() => { setOpen(true); setReadyToSend(false); setSendError(""); setFieldErrors({}); }}>
        {t("contactMe")} <ArrowUpRight size={17} />
      </button>

      {open && typeof document !== "undefined" && createPortal(<div className="contact-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
        <section className="contact-dialog" role="dialog" aria-modal="true" aria-labelledby="contact-dialog-title" dir={locale === "ar" ? "rtl" : "ltr"}>
          <button className="contact-dialog-close" type="button" onClick={() => setOpen(false)} aria-label={t("closeContactForm")}><X size={19} /></button>
          <header className="contact-dialog-heading">
            <span className="contact-dialog-icon" aria-hidden="true"><Mail size={20} /></span>
            <span className="eyebrow">{t("contactFormEyebrow")}</span>
            <h2 id="contact-dialog-title">{t("contactFormTitle")}</h2>
            <p>{t("contactFormDescription")}</p>
          </header>

          {readyToSend && <p className="contact-form-notice" role="status"><Check size={16} />{locale === "ar" ? "وصلت رسالتك بنجاح، شكرًا لتواصلك." : "Your message was sent successfully. Thank you for reaching out."}</p>}
          {sendError && <p className="contact-form-notice contact-form-error" role="alert">{sendError}</p>}
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="contact-form-row">
              <label>{t("fullName")}<input name="name" type="text" autoComplete="name" placeholder={t("yourName")} aria-invalid={Boolean(fieldErrors.name)} aria-describedby={fieldErrors.name ? "contact-error-name" : undefined} />{fieldErrors.name && <small className="contact-field-error" id="contact-error-name">{fieldErrors.name}</small>}</label>
              <label>{t("emailAddress")}<input name="email" type="email" autoComplete="email" placeholder="name@example.com" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "contact-error-email" : undefined} />{fieldErrors.email && <small className="contact-field-error" id="contact-error-email">{fieldErrors.email}</small>}</label>
            </div>
            <label>{t("subject")}<input name="subject" type="text" placeholder={t("subjectPlaceholder")} aria-invalid={Boolean(fieldErrors.subject)} aria-describedby={fieldErrors.subject ? "contact-error-subject" : undefined} />{fieldErrors.subject && <small className="contact-field-error" id="contact-error-subject">{fieldErrors.subject}</small>}</label>
            <label>{t("message")}<textarea name="message" placeholder={t("messagePlaceholder")} rows={5} aria-invalid={Boolean(fieldErrors.message)} aria-describedby={fieldErrors.message ? "contact-error-message" : undefined} />{fieldErrors.message && <small className="contact-field-error" id="contact-error-message">{fieldErrors.message}</small>}</label>
            <button className="button-primary contact-form-submit" type="submit" disabled={sending}>{sending ? (locale === "ar" ? "جارٍ الإرسال…" : "Sending…") : t("sendMessage")} <ArrowUpRight size={16} /></button>
          </form>
        </section>
      </div>, document.body)}
    </>
  );
}
