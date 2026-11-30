import Link from "next/link";
import { Decrypt } from "@/components/Decrypt";
import { notFound } from "next/navigation";
import { registerViewAction } from "@/app/actions";
import { ContentGrid } from "@/components/ContentCard";
import { ProductShelf } from "@/components/ProductShelf";
import { FavoriteButton } from "@/components/FavoriteButton";
import { getSession } from "@/lib/auth";
import { TYPE_LABEL, dateBR, youtubeId } from "@/lib/format";
import { getContent, listContents, productsForTopic, userFavoriteIds } from "@/lib/queries";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const c = await getContent((await params).id);
  return { title: c?.title ?? "Conteúdo" };
}

export default async function Conteudo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [item, session] = await Promise.all([getContent(id), getSession()]);
  if (!item || item.status !== "APPROVED") {
    // Admin pode pré-visualizar conteúdo pendente
    if (!item || session?.role !== "ADMIN") notFound();
  }
  const locked = item.restricted && !session;
  if (!locked) await registerViewAction(item.id);
  const [favs, sameAspect, sameTopic, shelf] = await Promise.all([
    userFavoriteIds(session?.sub),
    item.aspectId ? listContents({ aspectId: item.aspectId, limit: 5, order: "relevance" }) : Promise.resolve([]),
    item.topicId ? listContents({ topicId: item.topicId, limit: 9, order: "relevance" }) : Promise.resolve([]),
    productsForTopic(item.topicId),
  ]);
  // Primeiro o mesmo aspecto (mais específico), depois o restante da trilha
  const seen = new Set([item.id]);
  const related = [...sameAspect, ...sameTopic].filter((r) => !seen.has(r.id) && seen.add(r.id));
  const yt = item.type === "VIDEO" ? youtubeId(item.url) : null;

  return (
    <div className="mx-auto max-w-5xl px-5 py-14">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="chip">{TYPE_LABEL[item.type]}</span>
        {item.topic && (
          <Link href={`/assuntos/${item.topic.slug}`} className="chip hover:text-gold">
            {item.topic.icon} {item.topic.name}
          </Link>
        )}
        {item.topic && item.aspect && (
          <Link href={`/assuntos/${item.topic.slug}?aspecto=${item.aspect.slug}`} className="chip hover:text-gold">
            {item.aspect.name}
          </Link>
        )}
        {item.status !== "APPROVED" && <span className="chip border-warn/50 text-warn">Pré-visualização · {item.status}</span>}
      </div>
      <h1 className="mt-4 font-display text-4xl leading-tight md:text-5xl">{item.title}</h1>
      <p className="mt-3 text-mist">
        {[item.author, item.sourceName, dateBR(item.publishedAt)].filter(Boolean).join(" · ")}
      </p>

      <div className="mt-8">
        {locked ? (
          <div className="card stars relative overflow-hidden px-6 py-16 text-center">
            <p className="label-mono"><Decrypt text="◇ Restrito · atrás do véu" /></p>
            <h2 className="mt-6 font-display text-4xl italic">Este conteúdo ainda está velado.</h2>
            <p className="mx-auto mt-2 max-w-md text-mist">
              {item.summary
                ? item.summary.length > 220
                  ? item.summary.slice(0, 220) + "…"
                  : item.summary
                : "Cadastre-se gratuitamente para acessar este conteúdo."}
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link href={`/cadastro?next=/conteudo/${item.id}`} className="btn btn-primary">Criar acesso gratuito</Link>
              <Link href={`/entrar?next=/conteudo/${item.id}`} className="btn btn-ghost">Já sou membro</Link>
            </div>
          </div>
        ) : (
          <>
            {yt ? (
              <div className="aspect-video overflow-hidden border border-line">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${yt}`}
                  title={item.title}
                  className="h-full w-full"
                  allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="grid gap-8 md:grid-cols-[220px_1fr]">
                {item.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.imageUrl} alt="" className="w-full border border-line object-cover" />
                )}
                <div className={item.imageUrl ? "" : "md:col-span-2"}>
                  <p className="text-lg leading-relaxed text-light/90">{item.summary}</p>
                </div>
              </div>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                {item.type === "EBOOK" ? "Ler / baixar o eBook" : item.type === "VIDEO" ? "Ver no YouTube" : "Ler o artigo completo"} ↗
              </a>
              {session && <FavoriteButton contentId={item.id} active={favs.has(item.id)} />}
            </div>
            <p className="mt-4 text-xs text-mist">
              Conteúdo de terceiros. Direitos reservados aos autores — acesse a fonte original pelo link acima.
            </p>
          </>
        )}
      </div>

      <ProductShelf
        products={shelf}
        context={item.topic ? `Para quem quer ir além da leitura em ${item.topic.name}.` : undefined}
      />

      {related.length > 0 && (
        <section className="mt-24">
          <h2 className="mb-10 font-display text-3xl">Continue na trilha</h2>
          <ContentGrid items={related.slice(0, 4)} signedIn={!!session} />
        </section>
      )}
    </div>
  );
}
