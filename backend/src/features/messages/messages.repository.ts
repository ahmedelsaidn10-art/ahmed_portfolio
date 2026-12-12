import { prisma } from "../../config/database.js";

export type NewMessage = { senderName: string; email: string; subject: string; body: string };
export const createMessage = (data: NewMessage) => prisma.message.create({ data: { ...data, email: data.email.toLowerCase() } });
export const countMessages = (where: { q?: string; isRead?: boolean }) => prisma.message.count({ where: { ...(where.isRead === undefined ? {} : { isRead: where.isRead }), ...(where.q ? { OR: [{ senderName: { contains: where.q, mode: "insensitive" } }, { email: { contains: where.q, mode: "insensitive" } }, { subject: { contains: where.q, mode: "insensitive" } }, { body: { contains: where.q, mode: "insensitive" } }] } : {}) } });
export const listMessages = (where: { q?: string; isRead?: boolean }, page: number, limit: number) => prisma.message.findMany({ where: { ...(where.isRead === undefined ? {} : { isRead: where.isRead }), ...(where.q ? { OR: [{ senderName: { contains: where.q, mode: "insensitive" } }, { email: { contains: where.q, mode: "insensitive" } }, { subject: { contains: where.q, mode: "insensitive" } }, { body: { contains: where.q, mode: "insensitive" } }] } : {}) }, orderBy: { receivedAt: "desc" }, skip: (page - 1) * limit, take: limit });
export const getMessage = (id: string) => prisma.message.findUnique({ where: { id } });
export const setMessageRead = (id: string, isRead: boolean) => prisma.message.update({ where: { id }, data: { isRead } });
export const removeMessage = (id: string) => prisma.message.delete({ where: { id } });
export const messageCounts = () => prisma.message.groupBy({ by: ["isRead"], _count: { _all: true } });
