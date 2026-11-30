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
};

export type SourceLike = {
  id: string;
  name: string;
  type: string;
  value: string;
};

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
