import { asc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { aspects } from "@/db/schema";
import { stripHtml } from "@/lib/format";
import { UA, type CollectedItem, type Logger, type SourceLike } from "./types";

/*
 * YouTube Data API v3. Custo de cota (padrão: 10.000 unidades/dia por projeto):
 *   search.list = 100 unidades · videos.list = 1 unidade a cada 50 vídeos.
 * Por isso a varredura tem um limite de buscas por execução e roda em rodízio.
 */

const API = "https://www.googleapis.com/youtube/v3";
/** Vídeos mais curtos que isso (Shorts, trechos) não entram: o portal prioriza conteúdo com profundidade */
const MIN_VIDEO_SECONDS = 120;
const DEFAULT_SWEEP_BUDGET = 30;
const MAX_SWEEP_BUDGET = 95;

class QuotaError extends Error {}

async function yt<T>(path: string, params: Record<string, string>): Promise<T> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error("YOUTUBE_API_KEY não configurada — fonte ignorada");
  const res = await fetch(`${API}/${path}?${new URLSearchParams({ ...params, key })}`, {
    headers: { "User-Agent": UA, Accept: "application/json" },
    signal: AbortSignal.timeout(20000),
    cache: "no-store",
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: { errors?: { reason?: string }[]; message?: string } } | null;
    const reason = body?.error?.errors?.[0]?.reason ?? "";
    if (res.status === 403 && /quota|rateLimit/i.test(reason)) throw new QuotaError("cota diária da API do YouTube esgotada");
    throw new Error(`YouTube API ${res.status}${reason ? ` (${reason})` : ""}`);
  }
  return (await res.json()) as T;
}

type SearchResponse = {
  items: {
    id: { videoId?: string };
    snippet: {
      title: string;
      description: string;
      channelTitle: string;
      publishedAt: string;
      thumbnails: { high?: { url: string }; medium?: { url: string } };
    };
  }[];
};

/** "en:termo" busca em inglês; sem prefixo, em português */
function parseQuery(raw: string) {
  const m = raw.trim().match(/^([a-z]{2}):\s*(.+)$/i);
  return m ? { lang: m[1].toLowerCase(), q: m[2] } : { lang: "pt", q: raw.trim() };
}

async function searchVideos(raw: string, maxResults = 15): Promise<CollectedItem[]> {
  const { lang, q } = parseQuery(raw);
  const data = await yt<SearchResponse>("search", {
    part: "snippet",
    type: "video",
    maxResults: String(maxResults),
    q,
    safeSearch: "moderate",
    videoEmbeddable: "true",
    relevanceLanguage: lang,
    order: "relevance",
  });
  return data.items.flatMap((it) => {
    const id = it.id.videoId;
    if (!id) return [];
    return [
      {
        type: "VIDEO" as const,
        title: stripHtml(it.snippet.title, 200),
        url: `https://www.youtube.com/watch?v=${id}`,
        summary: stripHtml(it.snippet.description, 500),
        imageUrl: it.snippet.thumbnails.high?.url ?? it.snippet.thumbnails.medium?.url,
        author: it.snippet.channelTitle,
        externalId: id,
        language: lang,
        publishedAt: new Date(it.snippet.publishedAt),
      },
    ];
  });
}

type VideosResponse = {
  items: {
    id: string;
    snippet: { description: string; tags?: string[]; defaultAudioLanguage?: string; liveBroadcastContent?: string };
    contentDetails: { duration: string };
    statistics: { viewCount?: string; likeCount?: string };
  }[];
};

/** "PT1H2M3S" → 3723 */
export function isoDuration(d: string) {
  const m = d.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/);
  if (!m) return null;
  const [, dd, h, mi, s] = m.map((x) => Number(x ?? 0));
  return dd * 86400 + h * 3600 + mi * 60 + s;
}

/**
 * Completa os vídeos com tags, descrição completa, duração e audiência (1 unidade de cota a cada 50),
 * e descarta Shorts, transmissões ao vivo/agendadas e vídeos removidos.
 */
async function enrich(items: CollectedItem[]): Promise<{ kept: CollectedItem[]; dropped: number }> {
  const byId = new Map(items.map((i) => [i.externalId!, i]));
  const ids = [...byId.keys()];
  const kept: CollectedItem[] = [];
  for (let i = 0; i < ids.length; i += 50) {
    const data = await yt<VideosResponse>("videos", {
      part: "snippet,contentDetails,statistics",
      id: ids.slice(i, i + 50).join(","),
      maxResults: "50",
    });
    for (const v of data.items) {
      const base = byId.get(v.id);
      if (!base) continue;
      const durationSec = isoDuration(v.contentDetails.duration);
      if (v.snippet.liveBroadcastContent && v.snippet.liveBroadcastContent !== "none") continue;
      if (durationSec != null && durationSec < MIN_VIDEO_SECONDS) continue;
      kept.push({
        ...base,
        summary: stripHtml(v.snippet.description || base.summary, 500),
        tags: v.snippet.tags?.slice(0, 30),
        durationSec,
        views: v.statistics.viewCount ? Number(v.statistics.viewCount) : null,
        likes: v.statistics.likeCount ? Number(v.statistics.likeCount) : null,
        language: v.snippet.defaultAudioLanguage?.slice(0, 2) ?? base.language,
      });
    }
  }
  return { kept, dropped: items.length - kept.length };
}

/** Busca simples por um termo (fonte do tipo YOUTUBE_SEARCH) */
export async function collectYoutubeSearch(source: SourceLike): Promise<CollectedItem[]> {
  const found = await searchVideos(source.value);
  return (await enrich(found)).kept;
}

/**
 * Varredura temática (fonte do tipo YOUTUBE_SWEEP).
 * Percorre os aspectos ativos de todos os temas — primeiro os que estão há mais tempo sem varredura —
 * e roda as buscas de cada um até o limite da execução (valor da fonte, padrão 30 buscas).
 * Os vídeos de todas as buscas são juntados e deduplicados; a classificação acontece depois,
 * pelo conteúdo de cada vídeo. A busca de origem fica só como dica, para quando nada casar.
 */
export async function collectYoutubeSweep(source: SourceLike, log: Logger): Promise<CollectedItem[]> {
  if (!process.env.YOUTUBE_API_KEY) throw new Error("YOUTUBE_API_KEY não configurada — varredura ignorada");
  const budget = Math.min(
    MAX_SWEEP_BUDGET,
    Math.max(1, parseInt(source.value, 10) || Number(process.env.YOUTUBE_SWEEP_MAX_QUERIES) || DEFAULT_SWEEP_BUDGET),
  );

  const rows = await db
    .select({ id: aspects.id, topicId: aspects.topicId, name: aspects.name, queries: aspects.queries })
    .from(aspects)
    .where(eq(aspects.active, true))
    .orderBy(sql`${aspects.lastSweptAt} asc nulls first`, asc(aspects.order));

  const found = new Map<string, CollectedItem>();
  const swept: string[] = [];
  let used = 0;
  let quotaHit = false;

  for (const a of rows) {
    const queries = a.queries.split("\n").map((q) => q.trim()).filter(Boolean);
    if (!queries.length) continue;
    if (used + queries.length > budget) break;
    let newHere = 0;
    for (const q of queries) {
      try {
        used++;
        for (const item of await searchVideos(q)) {
          if (found.has(item.externalId!)) continue;
          found.set(item.externalId!, { ...item, hint: { topicId: a.topicId, aspectId: a.id } });
          newHere++;
        }
      } catch (e) {
        if (e instanceof QuotaError) {
          quotaHit = true;
          break;
        }
        log(`    ✗ "${q}": ${e instanceof Error ? e.message : e}`);
      }
    }
    if (quotaHit) break;
    swept.push(a.id);
    log(`    · ${a.name}: ${newHere} vídeos`);
  }

  if (swept.length) await db.update(aspects).set({ lastSweptAt: new Date() }).where(inArray(aspects.id, swept));
  if (quotaHit) log("    ⚠ cota diária do YouTube esgotada — a varredura continua na próxima execução");
  if (!found.size) {
    if (quotaHit) throw new Error("cota diária da API do YouTube esgotada");
    return [];
  }

  const { kept, dropped } = await enrich([...found.values()]);
  log(
    `    = ${swept.length}/${rows.length} aspectos, ${used} buscas, ${found.size} vídeos únicos, ${dropped} descartados (Shorts/ao vivo)`,
  );
  return kept;
}
