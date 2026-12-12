import { apiRequest } from "@/lib/api/client";

export type ExperienceRecordDto = { id: string; title: { en: string; ar: string }; organization: { en: string; ar: string }; type: "education" | "training" | "experience"; startDate: string | null; endDate: string | null; current: boolean; description: { en: string; ar: string }; visible: boolean; order: number };
export type ExperiencePayload = Omit<ExperienceRecordDto, "id">;
export const experienceApi = {
  async list() { return (await apiRequest<{ data: { items: ExperienceRecordDto[] } }>("admin/experience")).data.items; },
  async create(item: ExperiencePayload) { return (await apiRequest<{ data: { experience: ExperienceRecordDto } }>("admin/experience", { method: "POST", body: JSON.stringify(item) })).data.experience; },
  async update(id: string, item: ExperiencePayload) { return (await apiRequest<{ data: { experience: ExperienceRecordDto } }>(`admin/experience/${id}`, { method: "PATCH", body: JSON.stringify(item) })).data.experience; },
  async remove(id: string) { await apiRequest(`admin/experience/${id}`, { method: "DELETE" }); },
};
