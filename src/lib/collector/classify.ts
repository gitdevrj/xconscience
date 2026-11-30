import type { CollectedItem } from "./types";

type TopicLike = { id: string; keywords: string };

function norm(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function keywordList(topic: TopicLike) {
  return topic.keywords
    .split(",")
    .map((k) => norm(k.trim()))
    .filter(Boolean);
}

/** Conta quantas palavras-chave do assunto aparecem no título/resumo (título vale o dobro) */
export function matchScore(item: CollectedItem, topic: TopicLike) {
  const title = norm(item.title);
  const body = norm(item.summary);
  let score = 0;
  for (const k of keywordList(topic)) {
    if (title.includes(k)) score += 2;
    else if (body.includes(k)) score += 1;
  }
  return score;
}

/** Escolhe o assunto com mais correspondências; se nenhum, usa o assunto padrão da fonte */
export function classify(item: CollectedItem, topics: TopicLike[], fallbackTopicId?: string | null) {
  let best: { id: string; score: number } | null = null;
  for (const t of topics) {
    const s = matchScore(item, t);
    if (s > 0 && (!best || s > best.score)) best = { id: t.id, score: s };
  }
  // Se a fonte já é de um assunto e esse assunto teve alguma correspondência, prefere-o
  if (fallbackTopicId) {
    const own = topics.find((t) => t.id === fallbackTopicId);
    if (own && matchScore(item, own) > 0) return { topicId: own.id, matches: matchScore(item, own) };
  }
  if (best) return { topicId: best.id, matches: best.score };
  return { topicId: fallbackTopicId ?? null, matches: 0 };
}

/**
 * Pontuação de relevância 0–100 usada para ordenar e para a fila de curadoria.
 * Considera: aderência aos assuntos, qualidade do resumo, imagem, recência e autoria.
 */
export function relevance(item: CollectedItem, matches: number) {
  let s = 20;
  s += Math.min(matches, 6) * 7; // até 42
  if (item.summary.length > 120) s += 10;
  if (item.imageUrl) s += 6;
  if (item.author) s += 4;
  if (item.publishedAt) {
    const days = (Date.now() - new Date(item.publishedAt).getTime()) / 86_400_000;
    if (days < 30) s += 10;
    else if (days < 365) s += 5;
  } else if (item.type === "EBOOK") {
    s += 8; // obras clássicas não têm data de publicação no feed
  }
  // Sinais de conteúdo sensacionalista reduzem a pontuação
  if (/!!|\b(chocante|urgente|ningu[eé]m te conta|you won'?t believe|shocking)\b/i.test(item.title)) s -= 25;
  return Math.max(0, Math.min(100, s));
}
