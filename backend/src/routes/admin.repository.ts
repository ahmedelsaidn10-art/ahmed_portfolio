import { prisma } from "../config/database.js";

export async function getDashboardOverview() {
  const [projects, publishedProjects, skills, services, messages, unreadMessages, recentMessages] = await Promise.all([
    prisma.project.count(), prisma.project.count({ where: { status: "published", visible: true } }), prisma.skill.count(), prisma.service.count(),
    prisma.message.count(), prisma.message.count({ where: { isRead: false } }), prisma.message.findMany({ orderBy: { receivedAt: "desc" }, take: 5 }),
  ]);
  return { counts: { projects, publishedProjects, messages, unreadMessages, skills, services }, recentMessages: recentMessages.map((message) => ({ id: message.id, senderName: message.senderName, email: message.email, subject: message.subject, body: message.body, preview: message.body.slice(0, 140), isRead: message.isRead, receivedAt: message.receivedAt })) };
}
