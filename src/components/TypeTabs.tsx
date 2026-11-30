import Link from "next/link";

const tabs = [
  ["", "Tudo"],
  ["artigos", "Artigos"],
  ["ebooks", "eBooks"],
  ["videos", "Vídeos"],
];

/** Abas de tipo de conteúdo que preservam os demais parâmetros de busca */
export function TypeTabs({ base, current, params = {} }: { base: string; current?: string; params?: Record<string, string | undefined> }) {
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map(([value, label]) => {
        const qs = new URLSearchParams();
        for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
        if (value) qs.set("tipo", value);
        const active = (current ?? "") === value;
        return (
          <Link
            key={value}
            href={`${base}${qs.size ? `?${qs}` : ""}`}
            className={`border px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] transition duration-500 ${active ? "border-light text-light" : "border-line text-mist hover:text-light"}`}
          >
            {label}
          </Link>
        );
      })}
    </div>
  );
}
