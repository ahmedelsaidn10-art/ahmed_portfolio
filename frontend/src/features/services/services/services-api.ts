import { apiRequest } from "@/lib/api/client";

export type ServiceRecord = { id: string; name: { en: string; ar: string }; description: { en: string; ar: string }; icon: string; active: boolean; order: number };
export type ServicePayload = Omit<ServiceRecord, "id">;
export const servicesApi = {
  async list() { return (await apiRequest<{ data: { items: ServiceRecord[] } }>("admin/services")).data.items; },
  async create(item: ServicePayload) { return (await apiRequest<{ data: { service: ServiceRecord } }>("admin/services", { method: "POST", body: JSON.stringify(item) })).data.service; },
  async update(id: string, item: ServicePayload) { return (await apiRequest<{ data: { service: ServiceRecord } }>(`admin/services/${id}`, { method: "PATCH", body: JSON.stringify(item) })).data.service; },
  async remove(id: string) { await apiRequest(`admin/services/${id}`, { method: "DELETE" }); },
};
