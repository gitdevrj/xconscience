import Link from "next/link";
import { ContentGrid } from "@/components/ContentCard";
import { TypeTabs } from "@/components/TypeTabs";
import { getSession } from "@/lib/auth";
import { TYPE_FROM_PARAM } from "@/lib/format";
import { listContents } from "@/lib/queries";

export const metadata = { title: "Biblioteca" };
const PAGE = 24;

export default async function Biblioteca({ searchParams }: { searchParams: Promise<{ tipo?: string; q?: string; p?: string }> }) {
  const { tipo, q, p } = await searchParams;
  const page = Math.max(1, Number(p) || 1);
  const [session, items] = await Promise.all([
    getSession(),
    listContents({ type: tipo ? TYPE_FROM_PARAM[tipo] : undefined, q: q?.trim() || undefined, limit: PAGE + 1, offset: (page - 1) * PAGE }),
  ]);
  const hasMore = items.length > PAGE;
  const link = (n: number) => {
    const qs = new URLSearchParams();
    if (tipo) qs.set("tipo", tipo);
    if (q) qs.set("q", q);
    qs.set("p", String(n));
    return `/biblioteca?${qs}`;
  };
  return (
    <div className="mx-auto max-w-7xl px-5 py-16">
      <h1 className="font-display text-5xl">Biblioteca</h1>
      <p className="mt-3 text-mist">Tudo o que já foi coletado e aprovado pela curadoria.</p>
      <div className="mb-8 mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <TypeTabs base="/biblioteca" current={tipo} params={{ q }} />
        <form className="flex gap-2 md:w-96">
          {tipo && <input type="hidden" name="tipo" value={tipo} />}
          <input className="input" name="q" defaultValue={q} placeholder="Buscar título, autor, tema…" />
          <button className="btn btn-ghost">Buscar</button>
        </form>
      </div>
      <ContentGrid items={items.slice(0, PAGE)} signedIn={!!session} />
      <div className="mt-10 flex justify-center gap-3">
        {page > 1 && <Link href={link(page - 1)} className="btn btn-ghost">← Anteriores</Link>}
        {hasMore && <Link href={link(page + 1)} className="btn btn-ghost">Próximos →</Link>}
      </div>
    </div>
  );
}
