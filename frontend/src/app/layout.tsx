import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import { cookies } from "next/headers";
import { getLocale } from "next-intl/server";
import { UiPreferencesProvider } from "@/providers/ui-preferences-provider";
import "./globals.css";

const inter = localFont({
  src: "./fonts/inter-latin-variable.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

const alexandria = localFont({
  src: "./fonts/alexandria-arabic-variable.woff2",
  variable: "--font-alexandria",
  weight: "100 900",
  display: "swap",
});

const bricolage = localFont({
  src: "./fonts/bricolage-grotesque-latin-variable.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
  display: "swap",
});

const plexMono = localFont({
  src: "./fonts/ibm-plex-mono-latin-regular.woff2",
  variable: "--font-plex-mono",
  weight: "400",
  display: "swap",
});

type Locale = "en" | "ar";
type PublicSettingsPayload = {
  data?: {
    settings?: {
      seo?: {
        title?: Partial<Record<Locale, string>>;
        description?: Partial<Record<Locale, string>>;
        keywords?: string[];
        faviconUrl?: string | null;
      };
    };
  };
};

const fallbackMetadata = {
  en: {
    title: "Portfolio | Full-Stack Web Developer",
    description: "Full-Stack Web Developer building modern, scalable digital products.",
  },
  ar: {
    title: "معرض الأعمال | مطور ويب متكامل",
    description: "مطور ويب متكامل يبني منتجات رقمية حديثة وقابلة للتوسع.",
  },
} satisfies Record<Locale, { title: string; description: string }>;

export async function generateMetadata(): Promise<Metadata> {
  const cookieStore = await cookies();
  const savedLocale = cookieStore.get("portfolio-locale")?.value;
  const locale: Locale = savedLocale === "ar" || savedLocale === "en"
    ? savedLocale
    : (await getLocale()) === "ar" ? "ar" : "en";
  const defaults = fallbackMetadata[locale];
  const backendOrigin = (process.env.BACKEND_API_ORIGIN ?? "http://localhost:4000").replace(/\/+$/, "");

  try {
    const response = await fetch(`${backendOrigin}/api/public/portfolio`, {
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return defaults;
    const payload = await response.json() as PublicSettingsPayload;
    const seo = payload.data?.settings?.seo;
    const title = seo?.title?.[locale]?.trim() || defaults.title;
    const description = seo?.description?.[locale]?.trim() || defaults.description;
    const faviconUrl = seo?.faviconUrl?.trim();

    return {
      title,
      description,
      keywords: seo?.keywords?.length ? seo.keywords : undefined,
      icons: faviconUrl ? { icon: faviconUrl } : undefined,
      openGraph: {
        title,
        description,
        type: "website",
        locale: locale === "ar" ? "ar_EG" : "en_US",
      },
    };
  } catch {
    return defaults;
  }
}

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const cookieStore = await cookies();
  const savedLocale = cookieStore.get("portfolio-locale")?.value;
  const savedTheme = cookieStore.get("portfolio-theme")?.value;
  const locale: "ar" | "en" = savedLocale === "ar" || savedLocale === "en"
    ? savedLocale
    : (await getLocale()) === "ar" ? "ar" : "en";
  const theme = savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark";

  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} data-theme={theme} data-scroll-behavior="smooth" className={`${inter.variable} ${alexandria.variable} ${bricolage.variable} ${plexMono.variable}`}>
      <body><UiPreferencesProvider initialLocale={locale} initialTheme={theme} hasSavedTheme={savedTheme === "light" || savedTheme === "dark"}>{children}</UiPreferencesProvider></body>
    </html>
  );
}
