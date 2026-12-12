import bcrypt from "bcrypt";
import { prisma } from "../../config/database.js";
import { ApiError } from "../../utils/ApiError.js";

const rounds = 12;

export async function authenticate(email: string, password: string) {
  const admin = await prisma.admin.findUnique({ where: { email: email.toLowerCase() } });
  if (!admin || !(await bcrypt.compare(password, admin.passwordHash))) throw new ApiError(401, "Email or password is incorrect", "INVALID_CREDENTIALS");
  return { id: admin.id, email: admin.email, sessionVersion: admin.sessionVersion };
}

export async function getAdmin(adminId: string) {
  const admin = await prisma.admin.findUnique({ where: { id: adminId }, select: { id: true, email: true } });
  if (!admin) throw new ApiError(401, "Administrator no longer exists", "UNAUTHORIZED");
  return admin;
}

export async function updateEmail(adminId: string, currentPassword: string, newEmail: string) {
  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash))) throw new ApiError(401, "Current password is incorrect", "INVALID_CREDENTIALS");
  try {
    const changed = await prisma.admin.update({ where: { id: adminId }, data: { email: newEmail.toLowerCase(), sessionVersion: { increment: 1 } }, select: { id: true, email: true, sessionVersion: true } });
    return changed;
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") throw new ApiError(409, "Email is already in use", "EMAIL_TAKEN");
    throw error;
  }
}

export async function updatePassword(adminId: string, currentPassword: string, newPassword: string) {
  const admin = await prisma.admin.findUnique({ where: { id: adminId } });
  if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash))) throw new ApiError(401, "Current password is incorrect", "INVALID_CREDENTIALS");
  await prisma.admin.update({ where: { id: adminId }, data: { passwordHash: await bcrypt.hash(newPassword, rounds), sessionVersion: { increment: 1 } } });
}
