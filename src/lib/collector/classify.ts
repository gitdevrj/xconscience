import type { CollectedItem } from "./types";

export type AspectLike = { id: string; topicId: string; keywords: string; active?: boolean };
export type TopicLike = { id: string; keywords: string; aspects?: AspectLike[] };

export function norm(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

const patternCache = new Map<string, RegExp[]>();

/** Palavras-chave → expressões de palavra inteira (aceita plural: s/es). "psi" não casa com "psicologia". */
function patterns(keywords: string) {
  let cached = patternCache.get(keywords);
  if (!cached) {
    cached = keywords
      .split(",")
      .map((k) => norm(k.trim()))
      .filter(Boolean)
      .map((k) => new RegExp(`(?<![a-z0-9])${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:s|es)?(?![a-z0-9])`));
    patternCache.set(keywords, cached);
  }
  return cached;
}

type Fields = { title: string; tags: string; body: string };

function fields(item: CollectedItem): Fields {
  return { title: norm(item.title), tags: norm((item.tags ?? []).join(" · ")), body: norm(item.summary) };
}

/** Pontua um conjunto de palavras-chave: título vale 3, tags 2, descrição 1 (cada palavra conta uma vez). */
function scoreKeywords(f: Fields, keywords: string) {
  let score = 0;
  for (const re of patterns(keywords)) {
    if (re.test(f.title)) score += 3;
    else if (f.tags && re.test(f.tags)) score += 2;
    else if (re.test(f.body)) score += 1;
  }
  return score;
}

/** Mínimo para um aspecto ser atribuído: uma palavra no título/tags ou duas na descrição */
const MIN_ASPECT_SCORE = 2;

export type Classification = { topicId: string | null; aspectId: string | null; matches: number };

/**
 * Classifica pelo CONTEÚDO (título, tags e descrição), não pela fonte ou busca que trouxe o item.
 * Pontuação do tema = palavras do tema + melhor aspecto do tema. Vence o tema de maior pontuação;
 * dentro dele, o aspecto de maior pontuação (se passar do mínimo).
 * A dica da fonte/busca (fallback) só é usada quando nada no conteúdo casa com nenhum tema.
 */
export function classify(
  item: CollectedItem,
  topics: TopicLike[],
  fallback: { topicId?: string | null; aspectId?: string | null } = {},
): Classification {
  const f = fields(item);
  let best: { topicId: string; aspectId: string | null; score: number; aspectScore: number } | null = null;

  for (const t of topics) {
    const topicScore = scoreKeywords(f, t.keywords);
    let bestAspect: { id: string; score: number } | null = null;
    for (const a of t.aspects ?? []) {
      if (a.active === false || !a.keywords) continue;
      const s = scoreKeywords(f, a.keywords);
      if (s > 0 && (!bestAspect || s > bestAspect.score)) bestAspect = { id: a.id, score: s };
    }
    const total = topicScore + (bestAspect?.score ?? 0);
    if (total === 0) continue;
    // Empate: vence quem tem o aspecto mais específico
    if (
      !best ||
      total > best.score ||
      (total === best.score && (bestAspect?.score ?? 0) > best.aspectScore)
    ) {
      best = {
        topicId: t.id,
        aspectId: bestAspect && bestAspect.score >= MIN_ASPECT_SCORE ? bestAspect.id : null,
        score: total,
        aspectScore: bestAspect?.score ?? 0,
      };
    }
  }

  if (best) return { topicId: best.topicId, aspectId: best.aspectId, matches: best.score };
  return { topicId: fallback.topicId ?? null, aspectId: fallback.aspectId ?? null, matches: 0 };
}

/** Sinais de caça-clique: o portal existe para tirar o ruído, não para amplificá-lo */
const CLICKBAIT =
  /!!|\b(chocante|urgente|ningu[eé]m te conta|voc[eê] n[aã]o vai acreditar|inacredit[aá]vel|assustador|aterrorizante|bizarro|proibido|flagrad[oa]|you won'?t believe|shocking|terrifying|creepy|caught on camera|gone wrong|exposed)\b/i;

function shouting(title: string) {
  const letters = title.replace(/[^A-Za-zÀ-ÿ]/g, "");
  if (letters.length < 16) return false;
  const upper = letters.replace(/[^A-ZÀ-Þ]/g, "").length;
  return upper / letters.length > 0.6;
}

/**
 * Pontuação de relevância 0–100 usada para ordenar e para a fila de curadoria.
 * Considera: aderência aos temas, qualidade da descrição, imagem, recência, autoria
 * e — para vídeos — audiência (visualizações e curtidas).
 */
export function relevance(item: CollectedItem, matches: number) {
  let s = 20;
  s += Math.min(matches, 9) * 4; // até 36
  if (item.summary.length > 120) s += 8;
  if (item.imageUrl) s += 4;
  if (item.author) s += 4;
  if (item.publishedAt) {
    const days = (Date.now() - new Date(item.publishedAt).getTime()) / 86_400_000;
    if (days < 30) s += 8;
    else if (days < 365) s += 4;
  } else if (item.type === "EBOOK") {
    s += 8; // obras clássicas não têm data de publicação no feed
  }
  if (item.views != null) {
    // 1 mil views ≈ +4 · 100 mil ≈ +8 · 10 milhões ≈ +12
    s += Math.min(12, Math.max(0, Math.round(2 * Math.log10(Math.max(item.views, 1)) - 2)));
    if (item.likes != null && item.views > 500 && item.likes / item.views > 0.03) s += 4;
  }
  if (CLICKBAIT.test(item.title)) s -= 25;
  if (shouting(item.title)) s -= 10;
  if (matches === 0) s -= 15; // classificação incerta: vai para a fila com nota baixa
  return Math.max(0, Math.min(100, s));
}
