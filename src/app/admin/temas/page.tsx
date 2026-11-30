import { and, asc, count, desc, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import { aspects, collectorRuns, contents, sources, topics, type Aspect } from "@/db/schema";
import { dateBR } from "@/lib/format";
import { createAspectAction, deleteAspectAction, runSweepAction, saveAspectAction } from "../actions";
import { SubmitButton } from "../SubmitButton";

/** A varredura pode levar dezenas de segundos — o botão "coletar" roda aqui */
export const maxDuration = 300;

export const metadata = { title: "Temas & varredura" };

/** search.list custa 100 unidades; a cota padrão do YouTube é 10.000/dia */
const UNITS_PER_SEARCH = 100;
const DAILY_QUOTA = 10_000;

function AspectFields({ a }: { a?: Aspect }) {
  return (
    <>
      <div className="md:col-span-2">
        <label className="label">Nome</label>
        <input name="name" className="input" defaultValue={a?.name} required />
      </div>
      <div className="md:col-span-4">
        <label className="label">Descrição (aparece na trilha)</label>
        <input name="description" className="input" defaultValue={a?.description} />
      </div>
      <div className="md:col-span-3">
        <label className="label">Palavras-chave — classificam o conteúdo (separe por vírgula)</label>
        <textarea name="keywords" rows={4} className="input font-mono !text-xs" defaultValue={a?.keywords.split(",").join(", ")} />
      </div>
      <div className="md:col-span-3">
        <label className="label">Buscas no YouTube — uma por linha · &quot;en:&quot; = em inglês</label>
        <textarea name="queries" rows={4} className="input font-mono !text-xs" defaultValue={a?.queries} />
      </div>
    </>
  );
}

export default async function Temas() {
  const [topicList, counts, sweepSource, lastRuns] = await Promise.all([
    db.query.topics.findMany({
      orderBy: [asc(topics.order)],
      with: { aspects: { orderBy: [asc(aspects.order)] } },
    }),
    db
      .select({ aspectId: contents.aspectId, status: contents.status, n: count() })
      .from(contents)
      .where(isNotNull(contents.aspectId))
      .groupBy(contents.aspectId, contents.status),
    db.query.sources.findFirst({ where: and(eq(sources.type, "YOUTUBE_SWEEP"), eq(sources.active, true)) }),
    db.select().from(collectorRuns).orderBy(desc(collectorRuns.startedAt)).limit(1),
  ]);

  const countOf = (id: string, status: string) =>
    counts.filter((c) => c.aspectId === id && c.status === status).reduce((s, c) => s + Number(c.n), 0);
  const allAspects = topicList.flatMap((t) => t.aspects);
  const active = allAspects.filter((a) => a.active);
  const totalQueries = active.reduce((s, a) => s + a.queries.split("\n").filter((q) => q.trim()).length, 0);
  const budget = Math.min(95, parseInt(sweepSource?.value ?? "", 10) || 30);
  const runsPerCycle = Math.max(1, Math.ceil(totalQueries / budget));
  const lastRun = lastRuns[0];

  return (
    <div>
      <h1 className="font-display text-4xl">Temas & varredura</h1>
      <p className="mt-2 max-w-3xl text-sm text-mist">
        Cada tema tem aspectos. A varredura do YouTube roda as buscas de todos os aspectos, junta os vídeos e classifica
        cada um <strong className="text-light">pelo conteúdo</strong> (título, tags e descrição) — não pela busca que o
        encontrou. Um vídeo de tigelas tibetanas achado na busca de ufologia vai para Meditação → Som &amp; frequências.
      </p>

      <section className="card mt-6 grid gap-6 p-5 md:grid-cols-[1fr_auto]">
        <dl className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm md:grid-cols-4">
          <div>
            <dt className="label">Aspectos ativos</dt>
            <dd className="font-display text-3xl">{active.length}</dd>
          </div>
          <div>
            <dt className="label">Buscas no total</dt>
            <dd className="font-display text-3xl">{totalQueries}</dd>
          </div>
          <div>
            <dt className="label">Buscas por execução</dt>
            <dd className="font-display text-3xl">{sweepSource ? budget : "—"}</dd>
            <dd className="text-xs text-mist">
              {sweepSource ? `≈ ${budget * UNITS_PER_SEARCH} de ${DAILY_QUOTA} unidades/dia` : "varredura desativada em Fontes"}
            </dd>
          </div>
          <div>
            <dt className="label">Ciclo completo</dt>
            <dd className="font-display text-3xl">{runsPerCycle} {runsPerCycle === 1 ? "dia" : "dias"}</dd>
            <dd className="text-xs text-mist">com a coleta diária</dd>
          </div>
        </dl>
        <form action={runSweepAction} className="flex flex-col items-start gap-2 md:items-end">
          <SubmitButton className="btn btn-primary" pendingText="Varrendo…">
            Rodar varredura agora
          </SubmitButton>
          {lastRun && (
            <p className="text-xs text-mist">
              Última coleta: {dateBR(lastRun.startedAt)} · {lastRun.created} novos · {lastRun.errors} erros
            </p>
          )}
          {!process.env.YOUTUBE_API_KEY && <p className="text-xs text-warn">Defina YOUTUBE_API_KEY para a varredura funcionar.</p>}
        </form>
      </section>

      <div className="mt-8 space-y-4">
        {topicList.map((t) => (
          <details key={t.id} className="card p-5">
            <summary className="flex cursor-pointer flex-wrap items-baseline gap-3">
              <span className="text-xl text-mist">{t.icon}</span>
              <span className="font-display text-2xl">{t.name}</span>
              <span className="chip">{t.aspects.length} aspectos</span>
            </summary>

            <div className="mt-6 space-y-6">
              {t.aspects.map((a) => (
                <div key={a.id} className="border-t border-line pt-5">
                  <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-display text-xl">{a.name}</span>
                    {!a.active && <span className="chip text-bad">pausado</span>}
                    <span className="chip">{countOf(a.id, "APPROVED")} publicados</span>
                    <span className="chip">{countOf(a.id, "PENDING")} na fila</span>
                    <span className="chip">varrido {a.lastSweptAt ? dateBR(a.lastSweptAt) : "nunca"}</span>
                  </div>
                  <form action={saveAspectAction} className="grid gap-3 md:grid-cols-6">
                    <input type="hidden" name="id" value={a.id} />
                    <AspectFields a={a} />
                    <div className="flex flex-wrap items-center gap-4 md:col-span-6">
                      <label className="flex items-center gap-2 text-sm text-mist">
                        <input type="checkbox" name="active" defaultChecked={a.active} /> Ativo (classifica e entra na varredura)
                      </label>
                      <SubmitButton className="btn btn-ghost !py-2" pendingText="Salvando…">
                        Salvar
                      </SubmitButton>
                    </div>
                  </form>
                  <form action={deleteAspectAction} className="mt-2">
                    <input type="hidden" name="id" value={a.id} />
                    <button className="text-xs text-mist hover:text-bad">Excluir aspecto (os conteúdos continuam no tema)</button>
                  </form>
                </div>
              ))}

              <form action={createAspectAction} className="grid gap-3 border-t border-dashed border-line pt-5 md:grid-cols-6">
                <input type="hidden" name="topicId" value={t.id} />
                <p className="label-mono md:col-span-6">Novo aspecto em {t.name}</p>
                <AspectFields />
                <div className="md:col-span-6">
                  <SubmitButton className="btn btn-ghost !py-2" pendingText="Criando…">
                    Criar aspecto
                  </SubmitButton>
                </div>
              </form>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
