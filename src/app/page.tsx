import { Fragment } from "react";
import Link from "next/link";
import { ContentGrid } from "@/components/ContentCard";
import { SectionTitle } from "@/components/SectionTitle";
import { Decrypt } from "@/components/Decrypt";
import { getSession } from "@/lib/auth";
import { brl } from "@/lib/format";
import { listContents, listProducts, listTopics, topicCounts } from "@/lib/queries";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

const HEADLINE = ["Há", "mais", "do", "que", "você", "foi", "ensinado", "a", "ver."];

export default async function Home() {
  const [session, topics, counts, articles, videos, ebooks, products] = await Promise.all([
    getSession(),
    listTopics(),
    topicCounts(),
    listContents({ type: "ARTICLE", limit: 4, order: "relevance" }),
    listContents({ type: "VIDEO", limit: 4 }),
    listContents({ type: "EBOOK", limit: 4, order: "relevance" }),
    listProducts(),
  ]);
  const signedIn = !!session;

  return (
    <>
      {/* ——— Limiar ——— */}
      <section className="relative -mt-24 flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 pb-32 pt-36 text-center">
        <div aria-hidden className="emerge pointer-events-none absolute left-1/2 top-1/2 w-[min(78vw,560px)] -translate-x-1/2 -translate-y-[58%]" style={{ animationDuration: "4s" }}>
          <div className="eclipse animate-breathe">
            <div className="orbit" />
            <div className="orbit" style={{ inset: "-42%", opacity: 0.6 }} />
          </div>
        </div>

        <div className="relative">
          <p className="label-mono emerge" style={{ animationDelay: "0.4s" }}>
            <Decrypt text="Além do véu · nº 00" delay={700} />
          </p>
          <h1 className="mx-auto mt-8 max-w-4xl font-display text-[clamp(2.6rem,7vw,6rem)] leading-[1.02]">
            {HEADLINE.map((w, i) => (
              <Fragment key={i}>
                <span className="emerge inline-block" style={{ animationDelay: `${0.9 + i * 0.16}s` }}>
                  {w === "ver." ? <em className="text-gradient pr-2">ver.</em> : w}
                </span>
                {i < HEADLINE.length - 1 && " "}
              </Fragment>
            ))}
          </h1>
          <p
            className="emerge mx-auto mt-10 max-w-md text-[0.95rem] leading-relaxed text-mist"
            style={{ animationDelay: `${0.9 + HEADLINE.length * 0.16 + 0.3}s` }}
          >
            Artigos, livros e vídeos sobre consciência, filosofia, espiritualidade e ciência — recolhidos em silêncio,
            separados do ruído, organizados em trilhas.
          </p>
          <div
            className="emerge mt-14 flex flex-wrap items-center justify-center gap-8"
            style={{ animationDelay: `${0.9 + HEADLINE.length * 0.16 + 0.8}s` }}
          >
            {signedIn ? (
              <Link href="/membros" className="btn btn-primary">Continuar</Link>
            ) : (
              <Link href="/cadastro" className="btn btn-primary">Atravessar</Link>
            )}
            <Link href="/assuntos" className="link-quiet font-mono text-[0.68rem] uppercase tracking-[0.24em]">
              <Decrypt text="Observar primeiro" trigger="hover" />
            </Link>
          </div>
        </div>

        <div className="emerge absolute bottom-8 hidden flex-col items-center gap-4 sm:flex" style={{ animationDelay: "4s" }}>
          <span className="label-mono !text-[0.55rem] !text-mist/50">Desça</span>
          <span className="scroll-cue" />
        </div>
      </section>

      {/* ——— Princípios ——— */}
      <section className="mx-auto max-w-6xl px-5 py-40 md:px-10">
        <div className="grid gap-16 md:grid-cols-3 md:gap-12">
          {[
            ["O ruído", "Pular de vídeo em vídeo, de site em site. Muita informação, pouca compreensão."],
            ["A peneira", "Todos os dias, fontes escolhidas são lidas, classificadas por assunto e pesadas por relevância."],
            ["O critério", "O sensacionalismo é penalizado. Nada é publicado sem passar pelos olhos da curadoria."],
          ].map(([t, d], i) => (
            <div key={t} data-reveal style={{ transitionDelay: `${i * 0.2}s` }}>
              <p className="font-display text-sm italic text-mist/60">{ROMAN[i]}.</p>
              <h3 className="mt-4 font-display text-3xl">{t}</h3>
              <p className="mt-4 text-sm leading-relaxed text-mist">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ——— Trilhas ——— */}
      <section className="mx-auto max-w-6xl px-5 md:px-10">
        <SectionTitle eyebrow="Índice" title="As trilhas" href="/assuntos" />
        <ol data-reveal>
          {topics.map((t, i) => (
            <li key={t.id}>
              <Link
                href={`/assuntos/${t.slug}`}
                className="group grid grid-cols-[3rem_1fr_auto] items-baseline gap-4 border-b border-line py-7 transition-colors duration-700 hover:border-mist/40 md:grid-cols-[4rem_2.5rem_1fr_1.2fr_auto]"
              >
                <span className="font-mono text-[0.65rem] tracking-widest text-mist/50">{String(i + 1).padStart(2, "0")}</span>
                <span className="hidden text-lg text-mist/50 transition duration-700 group-hover:text-light md:inline">{t.icon}</span>
                <span className="font-display text-2xl text-light/80 transition duration-700 group-hover:translate-x-2 group-hover:text-light md:text-3xl">
                  {t.name}
                </span>
                <span className="hidden text-sm text-mist/0 transition duration-700 group-hover:text-mist md:block line-clamp-2">
                  {t.description}
                </span>
                <span className="font-mono text-[0.62rem] tracking-widest text-mist/50">{counts[t.id] ?? 0}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      {ebooks.length > 0 && (
        <section className="mx-auto mt-40 max-w-7xl px-5 md:px-10">
          <SectionTitle eyebrow="Biblioteca" title="Livros que atravessaram o tempo" href="/biblioteca?tipo=ebooks" />
          <ContentGrid items={ebooks} signedIn={signedIn} />
        </section>
      )}
      {articles.length > 0 && (
        <section className="mx-auto mt-40 max-w-7xl px-5 md:px-10">
          <SectionTitle eyebrow="Leituras" title="O que está sendo pensado" href="/biblioteca?tipo=artigos" />
          <ContentGrid items={articles} signedIn={signedIn} />
        </section>
      )}
      {videos.length > 0 && (
        <section className="mx-auto mt-40 max-w-7xl px-5 md:px-10">
          <SectionTitle eyebrow="Imagens" title="Para ver de olhos abertos" href="/biblioteca?tipo=videos" />
          <ContentGrid items={videos} signedIn={signedIn} />
        </section>
      )}

      {/* ——— Loja ——— */}
      {products.length > 0 && (
        <section className="mx-auto mt-40 max-w-6xl px-5 md:px-10">
          <SectionTitle eyebrow="Objetos" title="Para a prática" href="/loja" linkLabel="Ver a loja" />
          <ul data-reveal>
            {products.slice(0, 4).map((p) => (
              <li key={p.id}>
                <Link
                  href={`/loja/${p.slug}`}
                  className="group flex items-baseline justify-between gap-6 border-b border-line py-6 transition-colors duration-700 hover:border-mist/40"
                >
                  <span>
                    <span className="label-mono !text-[0.58rem]">{p.category}</span>
                    <span className="mt-1 block font-display text-2xl text-light/80 transition duration-700 group-hover:text-light">
                      {p.name}
                    </span>
                  </span>
                  <span className="font-mono text-xs tracking-wider text-mist">{brl(p.priceCents)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ——— Convite ——— */}
      {!signedIn && (
        <section data-reveal className="mx-auto mt-48 max-w-3xl px-5 text-center">
          <p className="label-mono"><Decrypt text="Convite" /></p>
          <h2 className="mt-8 font-display text-4xl leading-tight md:text-6xl">
            A porta está aberta.
            <br />
            <em className="text-mist">Mas só para quem quer <span className="whitespace-nowrap">atravessá-la.</span></em>
          </h2>
          <p className="mx-auto mt-8 max-w-md text-sm leading-relaxed text-mist">
            O cadastro é gratuito e libera a biblioteca completa, os vídeos, os favoritos e as trilhas de estudo.
          </p>
          <Link href="/cadastro" className="btn btn-primary mt-12">Criar meu acesso</Link>
        </section>
      )}
    </>
  );
}
