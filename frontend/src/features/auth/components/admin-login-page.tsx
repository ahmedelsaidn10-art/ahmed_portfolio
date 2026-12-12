"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Eye, EyeOff, LockKeyhole, Mail, Moon, ShieldCheck, Sun } from "lucide-react";
import { useUiPreferences } from "@/providers/ui-preferences-provider";
import { useRouter } from "next/navigation";
import { ApiRequestError, apiRequest } from "@/lib/api/client";

export function AdminLoginPage() {
  const router = useRouter();
  const t = useTranslations("adminLogin");
  const { locale, theme, toggleLocale, toggleTheme } = useUiPreferences();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState<"credentials" | "unavailable" | null>(null);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: typeof errors = {};
    if (!email.trim()) nextErrors.email = t("emailRequired");
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = t("emailInvalid");
    if (!password) nextErrors.password = t("passwordRequired");
    setErrors(nextErrors);
    setAuthError(null);
    if (Object.keys(nextErrors).length) return;

    setIsSubmitting(true);
    try {
      await apiRequest("auth/login", { method: "POST", body: JSON.stringify({ email: email.trim(), password }) });
      router.replace("/admin");
    } catch (error) {
      setIsSubmitting(false);
      setAuthError(error instanceof ApiRequestError && error.status === 401 ? "credentials" : "unavailable");
    }
  }

  return (
    <main className="admin-login-page" dir={locale === "ar" ? "rtl" : "ltr"}>
      <div className="admin-login-glow admin-login-glow-top" aria-hidden="true" />
      <div className="admin-login-glow admin-login-glow-bottom" aria-hidden="true" />

      <div className="admin-login-utilities">
        <button type="button" className="admin-utility-language" onClick={toggleLocale} aria-label={t("switchLanguage")}>
          <span className={locale === "en" ? "is-current" : ""}>EN</span><span className="utility-divider">/</span><span className={locale === "ar" ? "is-current" : ""}>AR</span>
        </button>
        <button type="button" className="admin-utility-theme" onClick={toggleTheme} aria-label={theme === "dark" ? t("switchToLight") : t("switchToDark")}>
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>

      <div className="admin-login-layout">
        <section className="admin-login-intro">
          <div className="admin-intro-copy">
            <span className="admin-brand">Portfolio<span>.</span></span>
            <h1>{t("welcomeTitle")}</h1>
            <p>{t("welcomeDescription")}</p>
          </div>

          <div className="admin-auth-illustration" dir="ltr" aria-label={t("guardIllustration")}>
            <div className="admin-illustration-glow admin-illustration-glow-indigo" aria-hidden="true" />
            <div className="admin-illustration-glow admin-illustration-glow-cyan" aria-hidden="true" />
            <div className="admin-guard-badge"><i />{t("guardActive")}</div>
            <div className="admin-terminal">
              <div className="admin-terminal-titlebar">
                <div className="admin-terminal-dots" aria-hidden="true"><i /><i /><i /></div>
                <span>auth.guard.ts</span>
              </div>
              <div className="admin-terminal-code" aria-hidden="true">
                <p><b>export async function</b> <strong>verifyAdminSession</strong>() &#123;</p>
                <p><b>const</b> policy = <em>&apos;single-owner&apos;</em>;</p>
                <p><b>const</b> session = <b>await</b> auth.getToken();</p>
                <p><b>return</b> session.isAuthorized(policy);</p>
                <p>&#125;</p>
              </div>
              <div className="admin-terminal-status"><span>{t("encrypted")}</span><ShieldCheck size={18} /></div>
            </div>
          </div>
        </section>

        <section className="admin-login-panel-wrap" aria-labelledby="admin-login-heading">
          <div className="admin-mobile-intro">
            <span className="admin-brand">Portfolio<span>.</span></span>
            <p>{t("welcomeDescription")}</p>
          </div>
          <div className="admin-login-panel">
            <div className="admin-login-heading">
              <div className="admin-owner-label"><ShieldCheck size={17} /><span>{t("ownerAccess")}</span></div>
              <h2 id="admin-login-heading">{t("loginHeading")}</h2>
              <p>{t("loginDescription")}</p>
            </div>

            {authError && <div className="admin-auth-error" role="alert">{t(authError === "credentials" ? "invalidCredentials" : "serviceUnavailable")}</div>}

            <form className="admin-login-form" noValidate onSubmit={handleSubmit}>
              <div className="admin-field-group">
                <label htmlFor="admin-email">{t("emailLabel")}</label>
                <div className={`admin-input-wrap${errors.email ? " has-error" : ""}`}>
                  <Mail size={18} aria-hidden="true" />
                  <input id="admin-email" name="email" type="email" autoComplete="email" placeholder={t("emailPlaceholder")} value={email} onChange={(event) => { setEmail(event.target.value); setErrors((current) => ({ ...current, email: undefined })); setAuthError(null); }} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "admin-email-error" : undefined} />
                </div>
                {errors.email && <p className="admin-field-error" id="admin-email-error">{errors.email}</p>}
              </div>

              <div className="admin-field-group">
                <label htmlFor="admin-password">{t("passwordLabel")}</label>
                <div className={`admin-input-wrap${errors.password ? " has-error" : ""}`}>
                  <LockKeyhole size={18} aria-hidden="true" />
                  <input id="admin-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="••••••••••••" value={password} onChange={(event) => { setPassword(event.target.value); setErrors((current) => ({ ...current, password: undefined })); setAuthError(null); }} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "admin-password-error" : undefined} />
                  <button type="button" className="admin-password-toggle" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? t("hidePassword") : t("showPassword")}>
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <p className="admin-field-error" id="admin-password-error">{errors.password}</p>}
              </div>

              <button className="admin-submit-button" type="submit" disabled={isSubmitting}>
                {isSubmitting && <span className="admin-submit-spinner" aria-hidden="true" />}
                {isSubmitting ? t("signingIn") : t("signIn")}
              </button>
            </form>
          </div>
        </section>
      </div>
    </main>
  );
}
