import Parser from "rss-parser";
import { stripHtml } from "@/lib/format";
import { UA, type CollectedItem, type SourceLike } from "./types";

type YtItem = {
  "content:encoded"?: string;
  "yt:videoId"?: string;
  "media:group"?: {
    "media:description"?: string[];
    "media:thumbnail"?: { $: { url: string } }[];
  };
  "media:content"?: { $: { url: string } };
  "media:thumbnail"?: { $: { url: string } };
  enclosure?: { url: string; type?: string };
};

const parser: Parser<{ language?: string }, YtItem> = new Parser({
  timeout: 20000,
  headers: { "User-Agent": UA },
  customFields: {
    item: ["yt:videoId", "media:group", "media:content", "media:thumbnail"],
  },
});

function firstImage(html?: string) {
  const m = html?.match(/<img[^>]+src=["']([^"']+)["']/i);
  return m ? m[1] : null;
}

/** Artigos de um feed RSS/Atom */
export async function collectRss(source: SourceLike): Promise<CollectedItem[]> {
  const feed = await parser.parseURL(source.value);
  return (feed.items ?? []).slice(0, 25).flatMap((it) => {
    if (!it.link || !it.title) return [];
    const html = it["content:encoded"] || it.content || it.summary || "";
    const image =
      it["media:content"]?.$?.url ||
      it["media:thumbnail"]?.$?.url ||
      (it.enclosure?.type?.startsWith("image") ? it.enclosure.url : null) ||
      firstImage(html);
    return [
      {
        type: "ARTICLE" as const,
        title: it.title.trim(),
        url: it.link,
        summary: stripHtml(it.contentSnippet || html, 500),
        imageUrl: image,
        author: it.creator || (it as { author?: string }).author || feed.title || source.name,
        publishedAt: it.isoDate ? new Date(it.isoDate) : null,
        language: feed.language?.slice(0, 2) ?? null,
      },
    ];
  });
}

/** Vídeos de um canal do YouTube via feed público (não precisa de chave de API) */
export async function collectYoutubeChannel(source: SourceLike): Promise<CollectedItem[]> {
  const url = source.value.startsWith("http")
    ? source.value
    : `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(source.value)}`;
  const feed = await parser.parseURL(url);
  return (feed.items ?? []).slice(0, 15).flatMap((it) => {
    const id = it["yt:videoId"];
    if (!id || !it.title) return [];
    const group = it["media:group"];
    return [
      {
        type: "VIDEO" as const,
        title: it.title,
        url: `https://www.youtube.com/watch?v=${id}`,
        summary: stripHtml(group?.["media:description"]?.[0] ?? "", 500),
        imageUrl: group?.["media:thumbnail"]?.[0]?.$?.url ?? `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        author: feed.title ?? source.name,
        externalId: id,
        publishedAt: it.isoDate ? new Date(it.isoDate) : null,
      },
    ];
  });
}
