import { stripHtml } from "@/lib/format";
import { fetchJson, type CollectedItem, type SourceLike } from "./types";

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

/** Busca vídeos por termo via YouTube Data API v3 (requer YOUTUBE_API_KEY) */
export async function collectYoutubeSearch(source: SourceLike): Promise<CollectedItem[]> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error("YOUTUBE_API_KEY não configurada — fonte ignorada");
  const params = new URLSearchParams({
    part: "snippet",
    type: "video",
    maxResults: "15",
    q: source.value,
    safeSearch: "strict",
    videoEmbeddable: "true",
    relevanceLanguage: "pt",
    order: "relevance",
    key,
  });
  const data = await fetchJson<SearchResponse>(`https://www.googleapis.com/youtube/v3/search?${params}`);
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
        publishedAt: new Date(it.snippet.publishedAt),
      },
    ];
  });
}
