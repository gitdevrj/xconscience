import Link from "next/link";
import { listTopics, topicCounts } from "@/lib/queries";

export const metadata = { title: "Assuntos" };

export default async function Assuntos() {
  const [topics, counts] = await Promise.all([listTopics(), topicCounts()]);
  return (
    <div className="mx-auto max-w-7xl px-5 py-16">
      <p className="text-xs uppercase tracking-[0.3em] text-gold/80">Trilhas de conhecimento</p>
      <h1 className="mt-3 font-display text-5xl">Assuntos</h1>
      <p className="mt-3 max-w-2xl text-mist">Escolha por onde começar. Cada trilha reúne artigos, eBooks e vídeos organizados.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {topics.map((t) => (
          <Link key={t.id} href={`/assuntos/${t.slug}`} className="card group flex gap-5 p-6 transition hover:border-gold/50">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-gold/40 text-2xl text-gold">{t.icon}</span>
            <div>
              <h2 className="font-display text-2xl group-hover:text-gold-soft">{t.name}</h2>
              <p className="mt-1 text-sm text-mist">{t.description}</p>
              <p className="mt-3 text-xs text-mist/70">{counts[t.id] ?? 0} conteúdos</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
