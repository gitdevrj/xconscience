export const TYPE_LABEL: Record<string, string> = {
  ARTICLE: "Artigo",
  EBOOK: "eBook",
  VIDEO: "Vídeo",
};

export const TYPE_PLURAL: Record<string, string> = {
  ARTICLE: "Artigos",
  EBOOK: "eBooks",
  VIDEO: "Vídeos",
};

/** Mapeia o parâmetro de URL (?tipo=artigos) para o tipo interno */
export const TYPE_FROM_PARAM: Record<string, string> = {
  artigos: "ARTICLE",
  ebooks: "EBOOK",
  videos: "VIDEO",
};

export function brl(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function dateBR(d?: Date | null) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
}

export function slugify(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function youtubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

export function stripHtml(html: string, max = 400) {
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#8217;|&#039;|&#39;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, "–")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? text.slice(0, max).replace(/\s\S*$/, "") + "…" : text;
}
