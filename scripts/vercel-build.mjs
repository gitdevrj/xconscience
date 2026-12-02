// Build de produção na Vercel: com DATABASE_URL, aplica as migrações e o seed (idempotente) antes do next build.
import { execSync } from "node:child_process";
const run = (cmd) => execSync(cmd, { stdio: "inherit" });
if (process.env.DATABASE_URL?.startsWith("postgres")) {
  run("npx tsx src/db/migrate.ts");
  run("npx tsx src/db/seed.ts");
} else {
  console.warn("DATABASE_URL não definida — pulando migrações e seed.");
}
run("npx next build");
