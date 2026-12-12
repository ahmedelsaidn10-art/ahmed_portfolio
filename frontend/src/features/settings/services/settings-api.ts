import { apiRequest } from "@/lib/api/client";

export type PortfolioSettings = { siteName: string; ownerName: string; professionalTitle: string; defaultLanguage: "en" | "ar"; visibility: "public" | "maintenance"; seo: { title: { en: string; ar: string }; description: { en: string; ar: string }; keywords: string[]; faviconUrl: string | null }; socialLinks: { label: string; url: string }[]; appearance: { defaultTheme: "dark" | "light"; primaryColor: string; secondaryColor: string } };
export const settingsApi = {
  async get() { return (await apiRequest<{ data: { settings: PortfolioSettings } }>("admin/settings")).data.settings; },
  async save(settings: PortfolioSettings) { return (await apiRequest<{ data: { settings: PortfolioSettings } }>("admin/settings", { method: "PUT", body: JSON.stringify(settings) })).data.settings; },
  async reset() { return (await apiRequest<{ data: { settings: PortfolioSettings } }>("admin/settings/reset", { method: "POST" })).data.settings; },
};
