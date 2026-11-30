import Link from "next/link";
import { ContentGrid } from "@/components/ContentCard";
import { SectionTitle } from "@/components/SectionTitle";
import { getSession } from "@/lib/auth";
import { brl } from "@/lib/format";
import { listContents, listProducts, listTopics, topicCounts } from "@/lib/queries";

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
      {/* Hero */}
      <section className="stars relative overflow-hidden border-b border-line/60">
        <div className="mx-auto max-w-7xl px-5 py-24 md:py-32">
          <p className="text-xs uppercase tracking-[0.3em] text-gold/80">Portal de expansão da consciência</p>
          <h1 className="mt-5 max-w-4xl font-display text-5xl leading-[1.05] md:text-7xl">
            Pare de procurar a verdade no <span className="text-gradient">caos</span> da internet.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-mist">
            O xconscience busca todos os dias artigos, eBooks e vídeos sobre consciência, filosofia, espiritualidade e
            ciência — e organiza tudo em trilhas claras, com curadoria. Menos ruído, menos confusão, mais conexão com o todo.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            {signedIn ? (
              <Link href="/membros" className="btn btn-primary">Ir para a área de membros</Link>
            ) : (
              <Link href="/cadastro" className="btn btn-primary">Tenho a mente aberta — quero entrar</Link>
            )}
            <Link href="/assuntos" className="btn btn-ghost">Explorar assuntos</Link>
          </div>
        </div>
      </section>

      {/* Problema → solução */}
      <section className="mx-auto grid max-w-7xl gap-6 px-5 py-20 md:grid-cols-3">
        {[
          ["Busca desorganizada", "Pular de vídeo em vídeo e de site em site gera tédio, confusão mental e perda de tempo."],
          ["Organizado por trilhas", "Coletamos automaticamente o melhor conteúdo e classificamos por assunto, tipo e relevância."],
          ["Curadoria com critério", "Fontes confiáveis, pontuação contra sensacionalismo e revisão antes de publicar."],
        ].map(([t, d], i) => (
          <div key={t} className="card p-6">
            <span className="font-display text-3xl text-gold/70">0{i + 1}</span>
            <h3 className="mt-3 font-display text-xl">{t}</h3>
            <p className="mt-2 text-sm text-mist">{d}</p>
          </div>
        ))}
      </section>

      {/* Assuntos */}
      <section className="mx-auto max-w-7xl px-5">
        <SectionTitle eyebrow="Trilhas" title="Assuntos" href="/assuntos" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {topics.map((t) => (
            <Link key={t.id} href={`/assuntos/${t.slug}`} className="card group p-5 transition hover:border-gold/50">
              <span className="text-2xl text-gold">{t.icon}</span>
              <h3 className="mt-3 font-display text-lg group-hover:text-gold-soft">{t.name}</h3>
              <p className="mt-1 text-sm text-mist line-clamp-2">{t.description}</p>
              <p className="mt-3 text-xs text-mist/70">{counts[t.id] ?? 0} conteúdos</p>
            </Link>
          ))}
        </div>
      </section>

      {ebooks.length > 0 && (
        <section className="mx-auto mt-20 max-w-7xl px-5">
          <SectionTitle eyebrow="Biblioteca" title="eBooks essenciais" href="/biblioteca?tipo=ebooks" />
          <ContentGrid items={ebooks} signedIn={signedIn} />
        </section>
      )}
      {articles.length > 0 && (
        <section className="mx-auto mt-20 max-w-7xl px-5">
          <SectionTitle eyebrow="Leituras" title="Artigos em destaque" href="/biblioteca?tipo=artigos" />
          <ContentGrid items={articles} signedIn={signedIn} />
        </section>
      )}
      {videos.length > 0 && (
        <section className="mx-auto mt-20 max-w-7xl px-5">
          <SectionTitle eyebrow="Assistir" title="Vídeos recentes" href="/biblioteca?tipo=videos" />
          <ContentGrid items={videos} signedIn={signedIn} />
        </section>
      )}

      {/* Loja */}
      {products.length > 0 && (
        <section className="mx-auto mt-20 max-w-7xl px-5">
          <SectionTitle eyebrow="Loja" title="Para a sua prática" href="/loja" linkLabel="Ver a loja" />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 4).map((p) => (
              <Link key={p.id} href={`/loja/${p.slug}`} className="card p-5 transition hover:border-gold/50">
                <p className="text-xs uppercase tracking-wider text-mist">{p.category}</p>
                <h3 className="mt-2 font-display text-lg">{p.name}</h3>
                <p className="mt-3 text-gold-soft">{brl(p.priceCents)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {!signedIn && (
        <section className="mx-auto mt-24 max-w-4xl px-5 text-center">
          <h2 className="font-display text-4xl">A porta está aberta. Mas só para quem quer atravessá-la.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-mist">
            O cadastro é gratuito e libera a biblioteca completa, os vídeos, os favoritos e as trilhas de estudo.
          </p>
          <Link href="/cadastro" className="btn btn-primary mt-8">Criar meu acesso</Link>
        </section>
      )}
    </>
  );
}
