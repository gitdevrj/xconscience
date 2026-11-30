import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { sources, topics } from "@/db/schema";
import { SOURCE_TYPES } from "@/lib/collector";
import { createSourceAction, deleteSourceAction, runCollectorAction, toggleSourceAction } from "../actions";
import { SubmitButton } from "../SubmitButton";

/** A varredura pode levar dezenas de segundos — o botão "coletar" roda aqui */
export const maxDuration = 300;

export const metadata = { title: "Fontes de coleta" };

export default async function Fontes() {
  const [rows, topicList] = await Promise.all([
    db.query.sources.findMany({ orderBy: [asc(sources.type), desc(sources.createdAt)], with: { topic: { columns: { name: true } } } }),
    db.select({ id: topics.id, name: topics.name }).from(topics).orderBy(asc(topics.order)),
  ]);
  return (
    <div>
      <h1 className="font-display text-4xl">Fontes de coleta</h1>
      <p className="mt-1 text-sm text-mist">De onde a plataforma busca artigos, vídeos e eBooks automaticamente.</p>

      <form action={createSourceAction} className="card mt-6 grid gap-3 p-5 md:grid-cols-6">
        <div className="md:col-span-2">
          <label className="label">Nome</label>
          <input name="name" className="input" required placeholder="Ex.: Canal X" />
        </div>
        <div className="md:col-span-2">
          <label className="label">Tipo</label>
          <select name="type" className="input" required>
            {Object.entries(SOURCE_TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="label">Assunto padrão</label>
          <select name="topicId" className="input">
            <option value="">Classificar automaticamente</option>
            {topicList.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div className="md:col-span-4">
          <label className="label">Valor — {Object.values(SOURCE_TYPES).map((t) => t.hint).join(" · ")}</label>
          <input name="value" className="input" required />
        </div>
        <label className="flex items-end gap-2 pb-3 text-sm text-mist">
          <input type="checkbox" name="autoApprove" /> Publicar sem curadoria
        </label>
        <div className="flex items-end"><button className="btn btn-primary w-full">Adicionar</button></div>
      </form>

      <div className="card mt-6 overflow-x-auto">
        <table className="admin-table w-full">
          <thead>
            <tr><th>Fonte</th><th>Tipo</th><th>Assunto</th><th>Status</th><th>Última coleta</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className={s.active ? "" : "opacity-50"}>
                <td>
                  <p className="font-medium">{s.name}</p>
                  <p className="max-w-xs truncate text-xs text-mist">{s.value}</p>
                  {s.lastError && <p className="mt-1 max-w-xs text-xs text-bad">{s.lastError}</p>}
                </td>
                <td className="text-mist">{SOURCE_TYPES[s.type]?.label ?? s.type}</td>
                <td className="text-mist">{s.topic?.name ?? "auto"}</td>
                <td>
                  <div className="flex flex-col gap-1">
                    <form action={toggleSourceAction}>
                      <input type="hidden" name="id" value={s.id} /><input type="hidden" name="field" value="active" />
                      <button className={`chip ${s.active ? "text-ok" : ""}`}>{s.active ? "● ativa" : "○ pausada"}</button>
                    </form>
                    <form action={toggleSourceAction}>
                      <input type="hidden" name="id" value={s.id} /><input type="hidden" name="field" value="autoApprove" />
                      <button className="chip">{s.autoApprove ? "publica direto" : "vai p/ curadoria"}</button>
                    </form>
                  </div>
                </td>
                <td className="text-xs text-mist">{s.lastRunAt ? s.lastRunAt.toLocaleString("pt-BR") : "nunca"}</td>
                <td>
                  <div className="flex gap-2">
                    <form action={runCollectorAction}>
                      <input type="hidden" name="sourceId" value={s.id} />
                      <SubmitButton className="text-sm text-gold hover:text-gold-soft" pendingText="coletando…">coletar</SubmitButton>
                    </form>
                    <form action={deleteSourceAction}>
                      <input type="hidden" name="id" value={s.id} />
                      <button className="text-sm text-mist hover:text-bad">remover</button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
