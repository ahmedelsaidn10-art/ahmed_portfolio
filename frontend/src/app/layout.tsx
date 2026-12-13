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

const cairo = localFont({
  src: "./fonts/cairo-arabic-variable.woff2",
  variable: "--font-cairo",
  weight: "200 1000",
  display: "swap",
});

const sourceCodePro = localFont({
  src: "./fonts/source-code-pro-latin-variable.woff2",
  variable: "--font-source-code-pro",
  weight: "200 900",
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
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} data-theme={theme} data-scroll-behavior="smooth" className={`${inter.variable} ${cairo.variable} ${sourceCodePro.variable}`}>
      <body><UiPreferencesProvider initialLocale={locale} initialTheme={theme} hasSavedTheme={savedTheme === "light" || savedTheme === "dark"}>{children}</UiPreferencesProvider></body>
    </html>
  );
}
