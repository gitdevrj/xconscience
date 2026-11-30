import Link from "next/link";
import { count, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { collectorRuns, contents, orders, sources, users } from "@/db/schema";
import { brl } from "@/lib/format";
import { runCollectorAction } from "./actions";
import { SubmitButton } from "./SubmitButton";

export const metadata = { title: "Admin" };

export default async function AdminHome() {
  const [[pending], [approved], [members], [activeSources], [revenue], runs] = await Promise.all([
    db.select({ n: count() }).from(contents).where(eq(contents.status, "PENDING")),
    db.select({ n: count() }).from(contents).where(eq(contents.status, "APPROVED")),
    db.select({ n: count() }).from(users),
    db.select({ n: count() }).from(sources).where(eq(sources.active, true)),
    db.select({ total: sql<number>`coalesce(sum(${orders.totalCents}), 0)` }).from(orders).where(eq(orders.status, "PAID")),
    db.select().from(collectorRuns).orderBy(desc(collectorRuns.startedAt)).limit(5),
  ]);
  const stats = [
    ["Na fila de curadoria", pending.n, "/admin/conteudos"],
    ["Conteúdos publicados", approved.n, "/biblioteca"],
    ["Membros", members.n, "/admin/usuarios"],
    ["Fontes ativas", activeSources.n, "/admin/fontes"],
    ["Receita (pagos)", brl(Number(revenue.total)), "/admin/pedidos"],
  ] as const;
  return (
    <div>
      <h1 className="font-display text-4xl">Painel</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(([label, value, href]) => (
          <Link key={label} href={href} className="card p-5 hover:border-gold/50">
            <p className="text-xs text-mist">{label}</p>
            <p className="mt-2 font-display text-3xl text-gold-soft">{value}</p>
          </Link>
        ))}
      </div>

      <section className="card mt-8 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl">Coleta automática</h2>
            <p className="text-sm text-mist">Roda diariamente pelo agendador. Você também pode disparar agora.</p>
          </div>
          <form action={runCollectorAction}>
            <SubmitButton className="btn btn-primary" pendingText="Coletando… (pode levar 1–2 min)">Coletar agora</SubmitButton>
          </form>
        </div>
        <div className="mt-6 space-y-3">
          {runs.length === 0 && <p className="text-sm text-mist">Nenhuma coleta executada ainda.</p>}
          {runs.map((r) => (
            <details key={r.id} className="rounded-xl border border-line p-3">
              <summary className="cursor-pointer text-sm">
                {r.startedAt.toLocaleString("pt-BR")} — {r.found} encontrados · <span className="text-ok">{r.created} novos</span>
                {r.errors > 0 && <span className="text-bad"> · {r.errors} erros</span>}
                {!r.finishedAt && <span className="text-warn"> · em andamento</span>}
              </summary>
              <pre className="mt-3 whitespace-pre-wrap text-xs text-mist">{r.log || "—"}</pre>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
