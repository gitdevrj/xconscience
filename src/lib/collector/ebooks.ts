import { fetchJson, type CollectedItem, type SourceLike } from "./types";

type GutendexResponse = {
  results: {
    id: number;
    title: string;
    authors: { name: string }[];
    subjects: string[];
    languages: string[];
    formats: Record<string, string>;
    download_count: number;
  }[];
};

/** eBooks de domínio público do Projeto Gutenberg (via Gutendex) */
export async function collectGutenberg(source: SourceLike): Promise<CollectedItem[]> {
  const params = new URLSearchParams({ search: source.value, languages: "pt,en,es", sort: "popular" });
  const data = await fetchJson<GutendexResponse>(`https://gutendex.com/books/?${params}`);
  return data.results.slice(0, 15).map((b) => ({
    type: "EBOOK" as const,
    title: b.title,
    url: `https://www.gutenberg.org/ebooks/${b.id}`,
    summary: b.subjects.length
      ? `Temas: ${b.subjects.slice(0, 4).join("; ")}. Domínio público — leitura e download gratuitos.`
      : "Obra em domínio público — leitura e download gratuitos.",
    imageUrl: b.formats["image/jpeg"] ?? null,
    author: b.authors.map((a) => a.name).join(", ") || null,
    language: b.languages[0] ?? null,
    externalId: `gutenberg:${b.id}`,
  }));
}

type OpenLibraryResponse = {
  docs: {
    key: string;
    title: string;
    author_name?: string[];
    cover_i?: number;
    first_publish_year?: number;
    ebook_access?: string;
    language?: string[];
    subject?: string[];
  }[];
};

/** eBooks com acesso público na Open Library */
export async function collectOpenLibrary(source: SourceLike): Promise<CollectedItem[]> {
  const params = new URLSearchParams({
    q: source.value,
    has_fulltext: "true",
    limit: "20",
    fields: "key,title,author_name,cover_i,first_publish_year,ebook_access,language,subject",
  });
  const data = await fetchJson<OpenLibraryResponse>(`https://openlibrary.org/search.json?${params}`);
  return data.docs
    .filter((d) => d.ebook_access === "public")
    .slice(0, 15)
    .map((d) => ({
      type: "EBOOK" as const,
      title: d.title,
      url: `https://openlibrary.org${d.key}`,
      summary: [
        d.first_publish_year ? `Publicado em ${d.first_publish_year}.` : "",
        d.subject?.length ? `Temas: ${d.subject.slice(0, 4).join("; ")}.` : "",
        "Leitura gratuita na Open Library.",
      ]
        .filter(Boolean)
        .join(" "),
      imageUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg` : null,
      author: d.author_name?.join(", ") ?? null,
      language: d.language?.[0] ?? null,
      externalId: `openlibrary:${d.key}`,
    }));
}
