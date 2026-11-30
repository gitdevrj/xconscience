import Link from "next/link";
import { and, asc, count, desc, eq, ilike, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { aspects, contents, topics } from "@/db/schema";
import { TYPE_LABEL, dateBR } from "@/lib/format";
import { deleteContentAction, setContentStatusAction, updateContentAction } from "../actions";

export const metadata = { title: "Curadoria" };

const STATUSES = [
  ["PENDING", "Fila"],
  ["APPROVED", "Publicados"],
  ["REJECTED", "Rejeitados"],
];

export default async function Curadoria({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; tipo?: string }> }) {
  const { status = "PENDING", q, tipo } = await searchParams;
  const where: SQL[] = [eq(contents.status, status)];
  if (tipo) where.push(eq(contents.type, tipo));
  if (q) where.push(ilike(contents.title, `%${q}%`));
  const [rows, topicList, counts] = await Promise.all([
    db.query.contents.findMany({
      where: and(...where),
      orderBy: [desc(contents.score), desc(contents.createdAt)],
      limit: 100,
      with: { topic: { columns: { name: true } }, aspect: { columns: { name: true } } },
    }),
    db.query.topics.findMany({
      columns: { id: true, name: true },
      orderBy: [asc(topics.order)],
      with: { aspects: { columns: { id: true, name: true }, orderBy: [asc(aspects.order)] } },
    }),
    db.select({ status: contents.status, n: count() }).from(contents).groupBy(contents.status),
  ]);
  const countOf = Object.fromEntries(counts.map((c) => [c.status, Number(c.n)]));

  return (
    <div>
      <h1 className="font-display text-4xl">Curadoria</h1>
      <p className="mt-1 text-sm text-mist">
        Itens de fontes sem aprovação automática chegam na fila. Ordenados pela pontuação de relevância.
      </p>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {STATUSES.map(([s, label]) => (
          <Link key={s} href={`/admin/conteudos?status=${s}`} className={`border px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] transition duration-500 ${status === s ? "border-light text-light" : "border-line text-mist"}`}>
            {label} ({countOf[s] ?? 0})
          </Link>
        ))}
        <form className="ml-auto flex gap-2">
          <input type="hidden" name="status" value={status} />
          <select name="tipo" defaultValue={tipo ?? ""} className="input !w-auto">
            <option value="">Todos os tipos</option>
            <option value="ARTICLE">Artigos</option>
            <option value="EBOOK">eBooks</option>
            <option value="VIDEO">Vídeos</option>
          </select>
          <input name="q" defaultValue={q} className="input !w-48" placeholder="Título…" />
          <button className="btn btn-ghost">Filtrar</button>
        </form>
      </div>

      {rows.length > 0 && status !== "APPROVED" && (
        <form action={setContentStatusAction} className="mt-4">
          {rows.map((r) => <input key={r.id} type="hidden" name="id" value={r.id} />)}
          <input type="hidden" name="status" value="APPROVED" />
          <button className="btn btn-ghost !text-ok">Aprovar todos os {rows.length} listados</button>
        </form>
      )}

      <div className="mt-6 space-y-3">
        {rows.length === 0 && <p className="card p-6 text-mist">Nada por aqui.</p>}
        {rows.map((r) => (
          <div key={r.id} className="card flex flex-col gap-4 p-4 md:flex-row">
            {r.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.imageUrl} alt="" className="h-24 w-36 shrink-0 rounded-lg object-cover" />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="chip">{TYPE_LABEL[r.type]}</span>
                <span className={`chip ${r.score >= 60 ? "text-ok" : r.score >= 40 ? "text-warn" : "text-bad"}`}>relevância {r.score}</span>
                <span className="chip">{r.sourceName}</span>
                <span className="chip">{r.topic ? `${r.topic.name}${r.aspect ? ` → ${r.aspect.name}` : ""}` : "sem tema"}</span>
                {r.publishedAt && <span className="chip">{dateBR(r.publishedAt)}</span>}
              </div>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="mt-2 block font-medium hover:text-gold">{r.title} ↗</a>
              <p className="mt-1 text-sm text-mist line-clamp-2">{r.summary}</p>
              <form action={updateContentAction} className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                <input type="hidden" name="id" value={r.id} />
                <select
                  name="classification"
                  defaultValue={r.aspectId ? `a:${r.aspectId}` : r.topicId ? `t:${r.topicId}` : ""}
                  className="input !w-auto !py-1.5"
                >
                  <option value="">Sem tema</option>
                  {topicList.map((t) => (
                    <optgroup key={t.id} label={t.name}>
                      <option value={`t:${t.id}`}>{t.name} (geral)</option>
                      {t.aspects.map((a) => (
                        <option key={a.id} value={`a:${a.id}`}>
                          {t.name} → {a.name}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <label className="flex items-center gap-2 text-mist">
                  <input type="checkbox" name="restricted" defaultChecked={r.restricted} /> Só membros
                </label>
                <button className="text-mist hover:text-light">Salvar</button>
                <Link href={`/conteudo/${r.id}`} className="text-mist hover:text-light">Pré-visualizar</Link>
              </form>
            </div>
            <div className="flex shrink-0 gap-2 md:flex-col">
              {r.status !== "APPROVED" && (
                <form action={setContentStatusAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value="APPROVED" />
                  <button className="btn btn-primary w-full !py-1.5">Aprovar</button>
                </form>
              )}
              {r.status !== "REJECTED" && (
                <form action={setContentStatusAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value="REJECTED" />
                  <button className="btn btn-ghost w-full !py-1.5">Rejeitar</button>
                </form>
              )}
              {r.status === "REJECTED" && (
                <form action={deleteContentAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="btn btn-ghost w-full !py-1.5 !text-bad">Excluir</button>
                </form>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
