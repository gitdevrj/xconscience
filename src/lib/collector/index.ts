import { eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { aspects as aspectsT, collectorRuns, contents, sources as sourcesT, topics as topicsT } from "@/db/schema";
import { classify, relevance } from "./classify";
import { collectGutenberg, collectOpenLibrary } from "./ebooks";
import { collectRss, collectYoutubeChannel } from "./rss";
import type { CollectedItem, Logger, SourceLike } from "./types";
import { collectYoutubeSearch, collectYoutubeSweep } from "./youtube";

export const SOURCE_TYPES: Record<string, { label: string; hint: string }> = {
  RSS: { label: "Feed RSS (artigos)", hint: "URL do feed RSS/Atom" },
  YOUTUBE_CHANNEL: { label: "Canal do YouTube", hint: "ID do canal (UC...) ou URL do feed" },
  YOUTUBE_SWEEP: {
    label: "Varredura temática do YouTube",
    hint: "Máximo de buscas por execução (padrão 30). As buscas vêm dos aspectos em /admin/temas",
  },
  YOUTUBE_SEARCH: { label: "Busca no YouTube (termo único)", hint: "Termo de busca (requer YOUTUBE_API_KEY)" },
  GUTENBERG: { label: "eBooks — Projeto Gutenberg", hint: "Termo de busca (inglês funciona melhor)" },
  OPENLIBRARY: { label: "eBooks — Open Library", hint: "Termo de busca" },
};

const handlers: Record<string, (s: SourceLike, log: Logger) => Promise<CollectedItem[]>> = {
  YOUTUBE_SWEEP: collectYoutubeSweep,
  RSS: collectRss,
  YOUTUBE_CHANNEL: collectYoutubeChannel,
  YOUTUBE_SEARCH: collectYoutubeSearch,
  GUTENBERG: collectGutenberg,
  OPENLIBRARY: collectOpenLibrary,
};

/** Itens com relevância abaixo disso nem entram na fila de curadoria */
const MIN_SCORE = 25;

export type CollectorResult = { runId: string; found: number; created: number; errors: number; log: string[] };

/**
 * Executa a coleta automática nas fontes ativas (ou numa fonte específica):
 * busca → classifica por assunto → calcula relevância → grava só o que é novo.
 * Fontes com autoApprove publicam direto; as demais vão para a fila de curadoria.
 */
export async function runCollector(opts: { sourceId?: string } = {}): Promise<CollectorResult> {
  const [run] = await db.insert(collectorRuns).values({}).returning({ id: collectorRuns.id });
  const log: string[] = [];
  let found = 0;
  let created = 0;
  let errors = 0;

  const [topicBase, aspectRows] = await Promise.all([
    db.select({ id: topicsT.id, keywords: topicsT.keywords }).from(topicsT),
    db
      .select({ id: aspectsT.id, topicId: aspectsT.topicId, keywords: aspectsT.keywords, active: aspectsT.active })
      .from(aspectsT),
  ]);
  const topicRows = topicBase.map((t) => ({ ...t, aspects: aspectRows.filter((a) => a.topicId === t.id) }));
  const sourceRows = await db
    .select()
    .from(sourcesT)
    .where(opts.sourceId ? eq(sourcesT.id, opts.sourceId) : eq(sourcesT.active, true));

  for (const source of sourceRows) {
    const handler = handlers[source.type];
    if (!handler) {
      log.push(`⚠ ${source.name}: tipo desconhecido ${source.type}`);
      continue;
    }
    try {
      const items = await handler(source, (line) => log.push(line));
      found += items.length;
      const urls = items.map((i) => i.url);
      const existing = new Set(
        urls.length
          ? (await db.select({ url: contents.url }).from(contents).where(inArray(contents.url, urls))).map((c) => c.url)
          : [],
      );

      const fresh = items.flatMap((item) => {
        if (existing.has(item.url)) return [];
        existing.add(item.url);
        // Classificação pelo conteúdo; a dica da busca/fonte só vale se nada casar
        const { topicId, aspectId, matches } = classify(item, topicRows, item.hint ?? { topicId: source.topicId });
        const score = relevance(item, matches);
        if (score < MIN_SCORE) return [];
        return [
          {
            type: item.type,
            title: item.title.slice(0, 300),
            url: item.url,
            summary: item.summary,
            imageUrl: item.imageUrl ?? null,
            author: item.author ?? null,
            language: item.language ?? null,
            externalId: item.externalId ?? null,
            publishedAt: item.publishedAt && !isNaN(+item.publishedAt) ? item.publishedAt : null,
            sourceName: source.name,
            sourceId: source.id,
            topicId,
            aspectId,
            score,
            status: source.autoApprove ? "APPROVED" : "PENDING",
          },
        ];
      });

      const inserted = fresh.length
        ? await db.insert(contents).values(fresh).onConflictDoNothing({ target: contents.url }).returning({ id: contents.id })
        : [];
      created += inserted.length;
      log.push(`✓ ${source.name}: ${items.length} encontrados, ${inserted.length} novos`);
      await db.update(sourcesT).set({ lastRunAt: new Date(), lastError: null }).where(eq(sourcesT.id, source.id));
    } catch (e) {
      errors++;
      const msg = e instanceof Error ? e.message : String(e);
      log.push(`✗ ${source.name}: ${msg}`);
      await db
        .update(sourcesT)
        .set({ lastRunAt: new Date(), lastError: msg.slice(0, 500) })
        .where(eq(sourcesT.id, source.id));
    }
  }

  await db
    .update(collectorRuns)
    .set({ finishedAt: new Date(), found, created, errors, log: log.join("\n") })
    .where(eq(collectorRuns.id, run.id));
  return { runId: run.id, found, created, errors, log };
}
