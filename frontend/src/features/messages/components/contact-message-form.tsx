"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight, Check, Mail, X } from "lucide-react";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import { messagesApi } from "@/features/messages/services/messages-api";

export function ContactMessageForm() {
  const t = useTranslations("home");
  const { locale } = useUiPreferences();
  const [open, setOpen] = useState(false);
  const [readyToSend, setReadyToSend] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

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
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const senderEmail = String(formData.get("email") ?? "").trim();
    const subject = String(formData.get("subject") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();
    setSending(true);
    setSendError("");
    try { await messagesApi.submit({ senderName: name, email: senderEmail, subject, body: message }); setReadyToSend(true); event.currentTarget.reset(); }
    catch { setSendError(locale === "ar" ? "تعذر إرسال رسالتك الآن. حاول مرة أخرى." : "Your message could not be sent right now. Please try again."); }
    finally { setSending(false); }
  }

  return (
    <>
      <button className="button-primary contact-me-button" type="button" onClick={() => { setOpen(true); setReadyToSend(false); setSendError(""); }}>
        {t("contactMe")} <ArrowUpRight size={17} />
      </button>

      {open && <div className="contact-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
        <section className="contact-dialog" role="dialog" aria-modal="true" aria-labelledby="contact-dialog-title" dir={locale === "ar" ? "rtl" : "ltr"}>
          <button className="contact-dialog-close" type="button" onClick={() => setOpen(false)} aria-label={t("closeContactForm")}><X size={19} /></button>
          <div className="contact-dialog-heading">
            <span className="contact-dialog-icon"><Mail size={20} /></span>
            <span className="eyebrow">{t("contactFormEyebrow")}</span>
            <h2 id="contact-dialog-title">{t("contactFormTitle")}</h2>
            <p>{t("contactFormDescription")}</p>
          </div>

          {readyToSend && <p className="contact-form-notice" role="status"><Check size={16} />{locale === "ar" ? "وصلت رسالتك بنجاح، شكرًا لتواصلك." : "Your message was sent successfully. Thank you for reaching out."}</p>}
          {sendError && <p className="contact-form-notice contact-form-error" role="alert">{sendError}</p>}
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="contact-form-row">
              <label>{t("fullName")}<input name="name" type="text" autoComplete="name" placeholder={t("yourName")} required /></label>
              <label>{t("emailAddress")}<input name="email" type="email" autoComplete="email" placeholder="name@example.com" required /></label>
            </div>
            <label>{t("subject")}<input name="subject" type="text" placeholder={t("subjectPlaceholder")} required /></label>
            <label>{t("message")}<textarea name="message" placeholder={t("messagePlaceholder")} rows={5} required /></label>
            <button className="button-primary contact-form-submit" type="submit" disabled={sending}>{sending ? (locale === "ar" ? "جارٍ الإرسال…" : "Sending…") : t("sendMessage")} <ArrowUpRight size={16} /></button>
          </form>
        </section>
      </div>}
    </>
  );
}
