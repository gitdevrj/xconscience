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
  // No `next build`, vários processos importam este módulo ao mesmo tempo; abrir o mesmo diretório
  // em paralelo corrompe o PGlite. Como as páginas são dinâmicas, o build não consulta o banco:
  // nessa fase usa um banco em memória, descartável.
  const building = process.env.NEXT_PHASE === "phase-production-build";
  const dir = building ? undefined : process.env.PGLITE_DIR || "./.pglite";
  return drizzlePglite(new PGlite(dir), { schema }) as unknown as DB;
}

const g = globalThis as unknown as { __xcdb?: DB };
export const db: DB = g.__xcdb ?? (g.__xcdb = create());
export { schema };
