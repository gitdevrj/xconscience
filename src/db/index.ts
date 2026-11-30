// Conexão com o banco.
// - Produção (ou dev com Docker): DATABASE_URL=postgres://... (Neon, Supabase, Vercel Postgres, docker compose)
// - Desenvolvimento sem nada instalado: deixe DATABASE_URL vazio → PGlite (Postgres embutido) em ./.pglite
//   Atenção: o PGlite aceita UM processo por vez. Não rode `npm run collect`/`db:*`/`build` com o `npm run dev` aberto.
import { drizzle as drizzlePg, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import postgres from "postgres";
import { PGlite } from "@electric-sql/pglite";
import * as schema from "./schema";

export type DB = PostgresJsDatabase<typeof schema>;

type Holder = { db?: DB; close?: () => Promise<void> };
const g = globalThis as unknown as { __xcdb?: Holder };
const holder: Holder = g.__xcdb ?? (g.__xcdb = {});

function create(): DB {
  const url = process.env.DATABASE_URL;
  if (url && url.startsWith("postgres")) {
    const client = postgres(url, { max: 5, prepare: false });
    holder.close = () => client.end({ timeout: 5 });
    return drizzlePg(client, { schema });
  }
  const client = new PGlite(process.env.PGLITE_DIR || "./.pglite");
  holder.close = () => client.close();
  registerShutdown();
  return drizzlePglite(client, { schema }) as unknown as DB;
}

/** Fecha o PGlite com segurança ao encerrar o processo (Ctrl+C), evitando corromper ./.pglite */
function registerShutdown() {
  let closing = false;
  const shutdown = (code: number) => async () => {
    if (closing) return;
    closing = true;
    try {
      await holder.close?.();
    } catch {}
    process.exit(code);
  };
  process.once("SIGINT", shutdown(130));
  process.once("SIGTERM", shutdown(143));
}

/** Abre a conexão só no primeiro uso (o build não toca no banco) */
export function getDb(): DB {
  return (holder.db ??= create());
}

export async function closeDb() {
  await holder.close?.();
  holder.db = undefined;
  holder.close = undefined;
}

export const db: DB = new Proxy({} as DB, {
  get(_t, prop) {
    const real = getDb();
    const value = Reflect.get(real as object, prop);
    return typeof value === "function" ? value.bind(real) : value;
  },
});

export { schema };
