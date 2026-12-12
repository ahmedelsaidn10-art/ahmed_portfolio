"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { NextIntlClientProvider } from "next-intl";
import ar from "@/i18n/ar.json";
import en from "@/i18n/en.json";

type Locale = "en" | "ar";
type Theme = "dark" | "light";
type Preferences = {
  locale: Locale;
  theme: Theme;
  toggleLocale: () => void;
  toggleTheme: () => void;
};

const PreferencesContext = createContext<Preferences | null>(null);

function persistPreference(name: string, value: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
  window.localStorage.setItem(name, value);
}

export function useUiPreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("useUiPreferences must be used inside UiPreferencesProvider");
  return value;
}

export function UiPreferencesProvider({ children, initialLocale, initialTheme }: { children: ReactNode; initialLocale: Locale; initialTheme: Theme }) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [theme, setTheme] = useState<Theme>(initialTheme);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "ar" ? "rtl" : "ltr";
    document.documentElement.dataset.theme = theme;
  }, [locale, theme]);

  const toggleLocale = useCallback(() => {
    const next = locale === "en" ? "ar" : "en";
    persistPreference("portfolio-locale", next);
    setLocale(next);
  }, [locale]);
  const toggleTheme = useCallback(() => {
    const next = theme === "dark" ? "light" : "dark";
    persistPreference("portfolio-theme", next);
    setTheme(next);
  }, [theme]);
  const value = useMemo(() => ({ locale, theme, toggleLocale, toggleTheme }), [locale, theme, toggleLocale, toggleTheme]);

  return (
    <PreferencesContext.Provider value={value}>
      <NextIntlClientProvider locale={locale} messages={locale === "ar" ? ar : en}>
        {children}
      </NextIntlClientProvider>
    </PreferencesContext.Provider>
  );
}
