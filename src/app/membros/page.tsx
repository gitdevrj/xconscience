import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { favorites } from "@/db/schema";
import { ContentGrid } from "@/components/ContentCard";
import { SectionTitle } from "@/components/SectionTitle";
import { requireUser } from "@/lib/auth";
import { listContents, listTopics, type ContentWithTopic } from "@/lib/queries";

export const metadata = { title: "Área de membros" };

export default async function Membros() {
  const session = await requireUser("/membros");
  const [latest, topics, favRows] = await Promise.all([
    listContents({ limit: 8 }),
    listTopics(),
    db.query.favorites.findMany({
      where: eq(favorites.userId, session.sub),
      orderBy: [desc(favorites.createdAt)],
      limit: 4,
      with: { content: { with: { topic: { columns: { slug: true, name: true, icon: true } } } } },
    }),
  ]);
  const favs = favRows.map((f) => f.content as ContentWithTopic);
  return (
    <div className="mx-auto max-w-7xl px-5 py-14">
      <p className="text-xs uppercase tracking-[0.3em] text-gold/80">Área de membros</p>
      <h1 className="mt-3 font-display text-5xl">Olá, {session.name.split(" ")[0]}.</h1>
      <p className="mt-3 text-mist">O que a sua consciência pede hoje?</p>

      <div className="mt-8 flex flex-wrap gap-2">
        {topics.map((t) => (
          <Link key={t.id} href={`/assuntos/${t.slug}`} className="chip !px-4 !py-1.5 !text-sm hover:border-gold hover:text-gold-soft">
            {t.icon} {t.name}
          </Link>
        ))}
      </div>

      {favs.length > 0 && (
        <section className="mt-14">
          <SectionTitle title="Seus favoritos" href="/conta" linkLabel="Todos os favoritos" />
          <ContentGrid items={favs} signedIn />
        </section>
      )}
      <section className="mt-14">
        <SectionTitle title="Chegou agora" href="/biblioteca" linkLabel="Biblioteca completa" />
        <ContentGrid items={latest} signedIn />
      </section>
    </div>
  );
}
