/* Aplica as migrações SQL de ./drizzle no banco configurado: npm run db:migrate */
import { migrate as migratePg } from "drizzle-orm/postgres-js/migrator";
import { migrate as migratePglite } from "drizzle-orm/pglite/migrator";
import { closeDb, db } from "./index";

async function main() {
  const usingPg = process.env.DATABASE_URL?.startsWith("postgres");
  const cfg = { migrationsFolder: "./drizzle" };
  if (usingPg) await migratePg(db, cfg);
  else await migratePglite(db as never, cfg);
  await closeDb();
  console.log(`Migrações aplicadas (${usingPg ? "PostgreSQL" : "PGlite local"}).`);
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
