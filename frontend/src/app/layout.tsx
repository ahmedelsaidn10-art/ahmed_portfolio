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

export const metadata: Metadata = {
  title: "Portfolio | Full-Stack Web Developer",
  description: "Full-Stack Web Developer building modern, scalable digital products.",
};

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
