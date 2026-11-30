export type ContentType = "ARTICLE" | "EBOOK" | "VIDEO";

export type CollectedItem = {
  type: ContentType;
  title: string;
  url: string;
  summary: string;
  imageUrl?: string | null;
  author?: string | null;
  language?: string | null;
  externalId?: string | null;
  publishedAt?: Date | null;
  /** Tags do vídeo (YouTube) — entram na classificação */
  tags?: string[];
  views?: number | null;
  likes?: number | null;
  durationSec?: number | null;
  /** Dica da busca que encontrou o item — usada só se o conteúdo não casar com nenhum tema */
  hint?: { topicId?: string | null; aspectId?: string | null };
};

export type SourceLike = {
  id: string;
  name: string;
  type: string;
  value: string;
};

/** Registro de execução: o coletor anota aqui o que cada fonte fez */
export type Logger = (line: string) => void;

export const UA = "xconscience-collector/1.0 (+https://github.com/gitdevrj/xconscience)";

export async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: { "User-Agent": UA, Accept: "application/json" },
    signal: AbortSignal.timeout(20000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} em ${new URL(url).host}`);
  return (await res.json()) as T;
}
