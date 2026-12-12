-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('draft', 'published');

-- CreateEnum
CREATE TYPE "ExperienceType" AS ENUM ('education', 'training', 'experience');

-- CreateTable
CREATE TABLE "admins" (
    "id" UUID NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "passwordHash" VARCHAR(255) NOT NULL,
    "sessionVersion" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "about_profiles" (
    "id" UUID NOT NULL,
    "nameEn" VARCHAR(120) NOT NULL,
    "nameAr" VARCHAR(120) NOT NULL,
    "titleEn" VARCHAR(160) NOT NULL,
    "titleAr" VARCHAR(160) NOT NULL,
    "location" VARCHAR(120) NOT NULL,
    "mainIntroductionEn" TEXT NOT NULL,
    "mainIntroductionAr" TEXT NOT NULL,
    "additionalIntroEn" TEXT NOT NULL DEFAULT '',
    "additionalIntroAr" TEXT NOT NULL DEFAULT '',
    "socialLinks" JSONB NOT NULL DEFAULT '[]',
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "about_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" UUID NOT NULL,
    "slug" VARCHAR(120) NOT NULL,
    "nameEn" VARCHAR(160) NOT NULL,
    "nameAr" VARCHAR(160) NOT NULL DEFAULT '',
    "category" VARCHAR(60) NOT NULL,
    "shortEn" VARCHAR(300) NOT NULL,
    "shortAr" VARCHAR(300) NOT NULL DEFAULT '',
    "overviewEn" TEXT NOT NULL,
    "overviewAr" TEXT NOT NULL DEFAULT '',
    "features" JSONB NOT NULL DEFAULT '{"en":[],"ar":[]}',
    "roleEn" TEXT NOT NULL,
    "roleAr" TEXT NOT NULL DEFAULT '',
    "coverUrl" TEXT,
    "gallery" JSONB NOT NULL DEFAULT '[]',
    "technologies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "liveUrl" TEXT,
    "repositoryUrl" TEXT,
    "status" "ProjectStatus" NOT NULL DEFAULT 'draft',
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skills" (
    "id" UUID NOT NULL,
    "nameEn" VARCHAR(100) NOT NULL,
    "nameAr" VARCHAR(100) NOT NULL DEFAULT '',
    "category" VARCHAR(80) NOT NULL,
    "descriptionEn" TEXT NOT NULL DEFAULT '',
    "descriptionAr" TEXT NOT NULL DEFAULT '',
    "icon" VARCHAR(50) NOT NULL DEFAULT 'code',
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "services" (
    "id" UUID NOT NULL,
    "nameEn" VARCHAR(120) NOT NULL,
    "nameAr" VARCHAR(120) NOT NULL DEFAULT '',
    "descriptionEn" TEXT NOT NULL,
    "descriptionAr" TEXT NOT NULL DEFAULT '',
    "icon" VARCHAR(50) NOT NULL DEFAULT 'web',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "services_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "experiences" (
    "id" UUID NOT NULL,
    "titleEn" VARCHAR(160) NOT NULL,
    "titleAr" VARCHAR(160) NOT NULL DEFAULT '',
    "organizationEn" VARCHAR(180) NOT NULL,
    "organizationAr" VARCHAR(180) NOT NULL DEFAULT '',
    "type" "ExperienceType" NOT NULL,
    "startDate" DATE,
    "endDate" DATE,
    "current" BOOLEAN NOT NULL DEFAULT false,
    "descriptionEn" TEXT NOT NULL DEFAULT '',
    "descriptionAr" TEXT NOT NULL DEFAULT '',
    "visible" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "experiences_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "messages" (
    "id" UUID NOT NULL,
    "senderName" VARCHAR(100) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "subject" VARCHAR(160) NOT NULL,
    "body" VARCHAR(5000) NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "messages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_settings" (
    "id" VARCHAR(40) NOT NULL DEFAULT 'main',
    "siteName" VARCHAR(100) NOT NULL DEFAULT 'Ahmed | Portfolio',
    "ownerName" VARCHAR(120) NOT NULL DEFAULT 'Ahmed',
    "professionalTitle" VARCHAR(160) NOT NULL DEFAULT 'Full-Stack Web Developer',
    "defaultLanguage" VARCHAR(2) NOT NULL DEFAULT 'en',
    "visibility" VARCHAR(20) NOT NULL DEFAULT 'public',
    "metaTitleEn" VARCHAR(60) NOT NULL DEFAULT '',
    "metaTitleAr" VARCHAR(60) NOT NULL DEFAULT '',
    "metaDescriptionEn" VARCHAR(160) NOT NULL DEFAULT '',
    "metaDescriptionAr" VARCHAR(160) NOT NULL DEFAULT '',
    "keywords" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "faviconUrl" TEXT,
    "socialLinks" JSONB NOT NULL DEFAULT '[]',
    "defaultTheme" VARCHAR(10) NOT NULL DEFAULT 'dark',
    "primaryColor" VARCHAR(7) NOT NULL DEFAULT '#6366F1',
    "secondaryColor" VARCHAR(7) NOT NULL DEFAULT '#06B6D4',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "site_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admins_email_key" ON "admins"("email");

-- CreateIndex
CREATE UNIQUE INDEX "projects_slug_key" ON "projects"("slug");

-- CreateIndex
CREATE INDEX "projects_status_visible_order_idx" ON "projects"("status", "visible", "order");

-- CreateIndex
CREATE INDEX "projects_featured_order_idx" ON "projects"("featured", "order");

-- CreateIndex
CREATE INDEX "skills_visible_category_order_idx" ON "skills"("visible", "category", "order");

-- CreateIndex
CREATE INDEX "services_active_order_idx" ON "services"("active", "order");

-- CreateIndex
CREATE INDEX "experiences_visible_type_order_idx" ON "experiences"("visible", "type", "order");

-- CreateIndex
CREATE INDEX "messages_isRead_receivedAt_idx" ON "messages"("isRead", "receivedAt");
