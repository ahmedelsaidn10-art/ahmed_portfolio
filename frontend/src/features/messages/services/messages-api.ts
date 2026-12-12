import { apiRequest } from "@/lib/api/client";

export type MessageDto = { id: string; senderName: string; email: string; subject: string; body: string; preview: string; isRead: boolean; receivedAt: string };
export const messagesApi = {
  async submit(input: { senderName: string; email: string; subject: string; body: string }) { return (await apiRequest<{ data: { message: { id: string; receivedAt: string } } }>("public/messages", { method: "POST", body: JSON.stringify(input) })).data.message; },
  async list(options: { q?: string; status?: "all" | "read" | "unread"; page?: number; limit?: number } = {}) { const query = new URLSearchParams(); for (const [key, value] of Object.entries(options)) if (value !== undefined) query.set(key, String(value)); return (await apiRequest<{ data: { items: MessageDto[]; pagination: { page: number; limit: number; totalItems: number; totalPages: number }; counts: { all: number; read: number; unread: number } } }>(`admin/messages?${query}`)).data; },
  async get(id: string) { return (await apiRequest<{ data: { message: MessageDto } }>(`admin/messages/${id}`)).data.message; },
  async setRead(id: string, isRead: boolean) { return (await apiRequest<{ data: { message: MessageDto } }>(`admin/messages/${id}`, { method: "PATCH", body: JSON.stringify({ isRead }) })).data.message; },
  async remove(id: string) { await apiRequest(`admin/messages/${id}`, { method: "DELETE" }); },
};
