import { apiRequest } from "@/lib/api/client";

export type PublicPortfolioDto = {
  profile: null | { name: { en: string; ar: string }; title: { en: string; ar: string }; location: string; mainIntroduction: { en: string; ar: string }; additionalIntroduction: { en: string; ar: string }; socialLinks: { label: string; url: string }[] };
  projects: { slug: string; name: { en: string; ar: string }; category: string; shortDescription: { en: string; ar: string }; coverUrl: string | null; featured: boolean; technologies: string[]; liveUrl: string | null; repositoryUrl: string | null }[];
  skills: { id: string; name: { en: string; ar: string }; category: string; description: { en: string; ar: string }; icon: string; visible: boolean; order: number }[];
  services: { id: string; name: { en: string; ar: string }; description: { en: string; ar: string }; icon: string; active: boolean; order: number }[];
  experience: { id: string; title: { en: string; ar: string }; organization: { en: string; ar: string }; type: string; startDate: string | null; endDate: string | null; current: boolean; description: { en: string; ar: string }; visible: boolean; order: number }[];
  settings: { siteName: string; ownerName: string; professionalTitle: string; socialLinks: { label: string; url: string }[]; appearance: { defaultTheme: "dark" | "light" } };
};

export const publicPortfolioApi = {
  async get() { return (await apiRequest<{ data: PublicPortfolioDto }>("public/portfolio")).data; },
};
