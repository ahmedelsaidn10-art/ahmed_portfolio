import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // `prisma generate` does not connect to the database; allow it to run during
    // builds that only need generated client types. Migrations still require the
    // real DATABASE_URL, and the backend validates it at runtime.
    url: process.env.DATABASE_URL ?? "",
  },
});
