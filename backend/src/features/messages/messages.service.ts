import { ApiError } from "../../utils/ApiError.js";
import * as repository from "./messages.repository.js";

const toDto = (row: NonNullable<Awaited<ReturnType<typeof repository.getMessage>>>) => ({ id: row.id, senderName: row.senderName, email: row.email, subject: row.subject, body: row.body, preview: row.body.slice(0, 140), isRead: row.isRead, receivedAt: row.receivedAt });
export async function create(data: repository.NewMessage) {
  return toDto(await repository.createMessage(data));
}
export async function list(options: { q?: string; status: "all" | "read" | "unread"; page: number; limit: number }) {
  const where = { q: options.q, isRead: options.status === "all" ? undefined : options.status === "read" };
  const [rows, totalItems, grouped] = await Promise.all([repository.listMessages(where, options.page, options.limit), repository.countMessages(where), repository.messageCounts()]);
  const counts = { all: grouped.reduce((sum, item) => sum + item._count._all, 0), read: grouped.find((item) => item.isRead)?._count._all ?? 0, unread: grouped.find((item) => !item.isRead)?._count._all ?? 0 };
  return { items: rows.map(toDto), pagination: { page: options.page, limit: options.limit, totalItems, totalPages: Math.ceil(totalItems / options.limit) }, counts };
}
export async function get(id: string) { const row = await repository.getMessage(id); if (!row) throw new ApiError(404, "Message not found", "NOT_FOUND"); return toDto(row); }
export async function markRead(id: string, isRead: boolean) { if (!(await repository.getMessage(id))) throw new ApiError(404, "Message not found", "NOT_FOUND"); return toDto(await repository.setMessageRead(id, isRead)); }
export async function remove(id: string) { if (!(await repository.getMessage(id))) throw new ApiError(404, "Message not found", "NOT_FOUND"); await repository.removeMessage(id); }
