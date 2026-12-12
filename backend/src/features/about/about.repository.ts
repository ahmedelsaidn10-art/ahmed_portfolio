import { Prisma } from "../../generated/prisma/client.js";
import { prisma } from "../../config/database.js";

const profileId = "8af65256-9709-47a5-ad26-031bdd000001";
export const getAbout = () => prisma.aboutProfile.findUnique({ where: { id: profileId } });
type AboutData = { name: { en: string; ar: string }; title: { en: string; ar: string }; location: string; mainIntroduction: { en: string; ar: string }; additionalIntroduction: { en: string; ar: string }; socialLinks: { label: string; url: string }[]; visible: boolean; order: number };
function dataOf(data: AboutData) { return { nameEn: data.name.en, nameAr: data.name.ar, titleEn: data.title.en, titleAr: data.title.ar, location: data.location, mainIntroductionEn: data.mainIntroduction.en, mainIntroductionAr: data.mainIntroduction.ar, additionalIntroEn: data.additionalIntroduction.en, additionalIntroAr: data.additionalIntroduction.ar, socialLinks: data.socialLinks as unknown as Prisma.InputJsonValue, visible: data.visible, order: data.order }; }
export const saveAbout = (data: AboutData) => prisma.aboutProfile.upsert({ where: { id: profileId }, create: { id: profileId, ...dataOf(data) }, update: dataOf(data) });
