import { copyFileSync } from "fs";
import path from "path";
import { execSync } from "child_process";

function run(command) {
  console.log(`[vercel-build] Menjalankan: ${command}`);
  execSync(command, { stdio: "inherit" });
}

const dbUrl = (process.env.DATABASE_URL || "").trim();
const isPostgres =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

if (isPostgres) {
  const rootDir = process.cwd();
  const postgresSchema = path.join(rootDir, "prisma", "schema.postgres.prisma");
  const activeSchema = path.join(rootDir, "prisma", "schema.prisma");

  console.log("[vercel-build] Terdeteksi DATABASE_URL PostgreSQL, mengaktifkan skema PostgreSQL...");
  copyFileSync(postgresSchema, activeSchema);

  run("npx prisma generate");
  run("npx prisma db push --skip-generate");
  run("npx tsx prisma/seed.ts");
} else {
  console.log("[vercel-build] Menggunakan skema default (SQLite).");
  run("npx prisma generate");
}

run("npx next build --webpack");
