import { apiRequest } from "@/lib/api/client";

export type AboutDto = { id: string; name: { en: string; ar: string }; title: { en: string; ar: string }; location: string; mainIntroduction: { en: string; ar: string }; additionalIntroduction: { en: string; ar: string }; socialLinks: { label: string; url: string }[]; visible: boolean; order: number };
export type AboutInput = Omit<AboutDto, "id">;
export const aboutApi = {
  async get() { return (await apiRequest<{ data: { profile: AboutDto } }>("admin/about")).data.profile; },
  async save(profile: AboutInput) { return (await apiRequest<{ data: { profile: AboutDto } }>("admin/about", { method: "PUT", body: JSON.stringify(profile) })).data.profile; },
};
