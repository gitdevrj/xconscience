// Conexão com o banco.
// - Produção: defina DATABASE_URL=postgres://... (Neon, Supabase, Vercel Postgres, RDS...)
// - Desenvolvimento: sem DATABASE_URL, usa PGlite (Postgres embutido) gravado em ./.pglite
import { drizzle as drizzlePg, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import postgres from "postgres";
import { PGlite } from "@electric-sql/pglite";
import * as schema from "./schema";

export type DB = PostgresJsDatabase<typeof schema>;

function create(): DB {
  const url = process.env.DATABASE_URL;
  if (url && url.startsWith("postgres")) {
    const client = postgres(url, { max: 5, prepare: false });
    return drizzlePg(client, { schema });
  }
  const dir = process.env.PGLITE_DIR || "./.pglite";
  return drizzlePglite(new PGlite(dir), { schema }) as unknown as DB;
}

const g = globalThis as unknown as { __xcdb?: DB };
export const db: DB = g.__xcdb ?? (g.__xcdb = create());
export { schema };
