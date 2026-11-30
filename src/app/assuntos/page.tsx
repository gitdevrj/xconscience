import Link from "next/link";
import { listTopics, topicCounts } from "@/lib/queries";

export const metadata = { title: "Assuntos" };

export default async function Assuntos() {
  const [topics, counts] = await Promise.all([listTopics(), topicCounts()]);
  return (
    <div className="mx-auto max-w-6xl px-5 py-20 md:px-10">
      <p className="label-mono emerge">Índice</p>
      <h1 className="emerge mt-6 font-display text-6xl md:text-7xl" style={{ animationDelay: "0.3s" }}>
        As trilhas
      </h1>
      <p className="emerge mt-6 max-w-lg text-mist" style={{ animationDelay: "0.6s" }}>
        Escolha por onde começar. Cada trilha reúne artigos, livros e vídeos — e cada uma leva às outras.
      </p>
      <ol data-reveal className="mt-20 border-t border-line">
        {topics.map((t, i) => (
          <li key={t.id}>
            <Link
              href={`/assuntos/${t.slug}`}
              className="group grid grid-cols-[3rem_1fr_auto] gap-x-4 gap-y-3 border-b border-line py-10 transition-colors duration-700 hover:border-mist/40 md:grid-cols-[4rem_3rem_1fr_auto]"
            >
              <span className="pt-2 font-mono text-[0.65rem] tracking-widest text-mist/50">{String(i + 1).padStart(2, "0")}</span>
              <span className="hidden pt-1 text-xl text-mist/40 transition duration-700 group-hover:text-light md:inline">{t.icon}</span>
              <span>
                <span className="block font-display text-3xl text-light/80 transition duration-700 group-hover:translate-x-2 group-hover:text-light md:text-4xl">
                  {t.name}
                </span>
                <span className="mt-3 block max-w-xl text-sm leading-relaxed text-mist/70 transition duration-700 group-hover:text-mist">
                  {t.description}
                </span>
                {t.aspects.length > 0 && (
                  <span className="mt-4 block max-w-2xl font-mono text-[0.6rem] uppercase leading-relaxed tracking-[0.18em] text-mist/45 transition duration-700 group-hover:text-mist/80">
                    {t.aspects.map((a) => a.name).join("  ·  ")}
                  </span>
                )}
              </span>
              <span className="pt-2 font-mono text-[0.62rem] tracking-widest text-mist/50">{counts[t.id] ?? 0}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
