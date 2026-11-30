import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { aspects, topics } from "@/db/schema";
import { ContentGrid } from "@/components/ContentCard";
import { Decrypt } from "@/components/Decrypt";
import { ProductShelf } from "@/components/ProductShelf";
import { TypeTabs } from "@/components/TypeTabs";
import { getSession } from "@/lib/auth";
import { TYPE_FROM_PARAM } from "@/lib/format";
import { aspectCounts, listContents, productsForTopic } from "@/lib/queries";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const topic = await db.query.topics.findFirst({ where: eq(topics.slug, (await params).slug) });
  return { title: topic?.name ?? "Trilha", description: topic?.description };
}

export default async function Assunto({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tipo?: string; aspecto?: string }>;
}) {
  const { slug } = await params;
  const { tipo, aspecto } = await searchParams;
  const topic = await db.query.topics.findFirst({
    where: eq(topics.slug, slug),
    with: { aspects: { where: eq(aspects.active, true), orderBy: [asc(aspects.order)] } },
  });
  if (!topic) notFound();
  const current = topic.aspects.find((a) => a.slug === aspecto);

  const [session, items, counts, shelf] = await Promise.all([
    getSession(),
    listContents({
      topicId: topic.id,
      aspectId: current?.id,
      type: tipo ? TYPE_FROM_PARAM[tipo] : undefined,
      limit: 60,
      order: "relevance",
    }),
    aspectCounts(),
    productsForTopic(topic.id),
  ]);

  const chip = (active: boolean) =>
    `border px-4 py-2 font-mono text-[0.62rem] uppercase tracking-[0.2em] transition duration-500 ${active ? "border-light text-light" : "border-line text-mist hover:text-light"}`;
  const href = (a?: string) => {
    const qs = new URLSearchParams();
    if (a) qs.set("aspecto", a);
    if (tipo) qs.set("tipo", tipo);
    return `/assuntos/${slug}${qs.size ? `?${qs}` : ""}`;
  };

  return (
    <div className="mx-auto max-w-7xl px-5 py-20 md:px-10">
      <p className="label-mono">
        <Decrypt text={`Trilha · ${topic.icon}`} />
      </p>
      <h1 className="mt-6 font-display text-5xl md:text-6xl">{topic.name}</h1>
      <p className="mt-4 max-w-2xl text-mist">{topic.description}</p>

      {topic.aspects.length > 0 && (
        <nav aria-label="Aspectos da trilha" className="mt-12">
          <p className="label-mono !text-[0.58rem]">Aspectos</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={href()} className={chip(!current)}>
              Todos
            </Link>
            {topic.aspects.map((a) => (
              <Link key={a.id} href={href(a.slug)} className={chip(current?.id === a.id)}>
                {a.name}
                <span className="ml-2 text-mist/50">{counts[a.id] ?? 0}</span>
              </Link>
            ))}
          </div>
        </nav>
      )}

      {current && (
        <div className="mt-10 border-l border-line pl-6">
          <h2 className="font-display text-3xl italic">{current.name}</h2>
          {current.description && <p className="mt-2 max-w-xl text-sm text-mist">{current.description}</p>}
        </div>
      )}

      <div className="mb-14 mt-10">
        <TypeTabs base={`/assuntos/${slug}`} current={tipo} params={{ aspecto: current?.slug }} />
      </div>
      <ContentGrid items={items} signedIn={!!session} />

      <ProductShelf products={shelf} context={`Selecionados para quem percorre a trilha ${topic.name}.`} />
    </div>
  );
}
