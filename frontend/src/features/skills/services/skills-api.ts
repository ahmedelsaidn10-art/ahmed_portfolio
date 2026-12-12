import { apiRequest } from "@/lib/api/client";

export type SkillRecord = { id: string; name: { en: string; ar: string }; category: string; description: { en: string; ar: string }; icon: string; visible: boolean; order: number };
export type SkillPayload = Omit<SkillRecord, "id">;
export const skillsApi = {
  async list() { return (await apiRequest<{ data: { items: SkillRecord[] } }>("admin/skills")).data.items; },
  async create(skill: SkillPayload) { return (await apiRequest<{ data: { skill: SkillRecord } }>("admin/skills", { method: "POST", body: JSON.stringify(skill) })).data.skill; },
  async update(id: string, skill: SkillPayload) { return (await apiRequest<{ data: { skill: SkillRecord } }>(`admin/skills/${id}`, { method: "PATCH", body: JSON.stringify(skill) })).data.skill; },
  async remove(id: string) { await apiRequest(`admin/skills/${id}`, { method: "DELETE" }); },
};
