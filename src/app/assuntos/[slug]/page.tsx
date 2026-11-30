import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { topics } from "@/db/schema";
import { ContentGrid } from "@/components/ContentCard";
import { TypeTabs } from "@/components/TypeTabs";
import { getSession } from "@/lib/auth";
import { TYPE_FROM_PARAM } from "@/lib/format";
import { listContents } from "@/lib/queries";

export default async function Assunto({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tipo?: string }>;
}) {
  const { slug } = await params;
  const { tipo } = await searchParams;
  const topic = await db.query.topics.findFirst({ where: eq(topics.slug, slug) });
  if (!topic) notFound();
  const [session, items] = await Promise.all([
    getSession(),
    listContents({ topicId: topic.id, type: tipo ? TYPE_FROM_PARAM[tipo] : undefined, limit: 60, order: "relevance" }),
  ]);
  return (
    <div className="mx-auto max-w-7xl px-5 py-20 md:px-10">
      <p className="label-mono">Trilha · {topic.icon}</p>
      <h1 className="mt-6 font-display text-6xl">{topic.name}</h1>
      <p className="mt-3 max-w-2xl text-mist">{topic.description}</p>
      <div className="mb-14 mt-12">
        <TypeTabs base={`/assuntos/${slug}`} current={tipo} />
      </div>
      <ContentGrid items={items} signedIn={!!session} />
    </div>
  );
}
