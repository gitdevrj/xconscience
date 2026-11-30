import Link from "next/link";
import type { ContentWithTopic } from "@/lib/queries";
import { TYPE_LABEL, dateBR } from "@/lib/format";

const TYPE_ICON: Record<string, string> = { ARTICLE: "✎", EBOOK: "❧", VIDEO: "▶" };

export function ContentCard({ item, locked }: { item: ContentWithTopic; locked: boolean }) {
  return (
    <Link
      href={`/conteudo/${item.id}`}
      className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:border-gold/50"
    >
      <div className={`relative ${item.type === "EBOOK" ? "aspect-[4/3]" : "aspect-video"} overflow-hidden bg-deep`}>
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt=""
            loading="lazy"
            className={`h-full w-full ${item.type === "EBOOK" ? "object-contain p-3" : "object-cover"} transition duration-500 group-hover:scale-105`}
          />
        ) : (
          <div className="stars grid h-full w-full place-items-center text-4xl text-gold/60">{TYPE_ICON[item.type]}</div>
        )}
        <span className="chip absolute left-3 top-3 border-line/0 bg-void/80 text-light">
          {TYPE_ICON[item.type]} {TYPE_LABEL[item.type]}
        </span>
        {locked && (
          <span className="chip absolute right-3 top-3 border-gold/40 bg-void/80 text-gold">🔒 Membros</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        {item.topic && (
          <span className="text-xs uppercase tracking-wider text-gold/80">
            {item.topic.icon} {item.topic.name}
          </span>
        )}
        <h3 className="font-display text-lg leading-snug text-light line-clamp-2">{item.title}</h3>
        {item.summary && <p className="text-sm text-mist line-clamp-3">{item.summary}</p>}
        <p className="mt-auto pt-2 text-xs text-mist/80">
          {[item.author, item.sourceName !== item.author ? item.sourceName : null, dateBR(item.publishedAt)]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
    </Link>
  );
}

export function ContentGrid({ items, signedIn }: { items: ContentWithTopic[]; signedIn: boolean }) {
  if (!items.length) {
    return (
      <div className="card p-10 text-center text-mist">
        Nenhum conteúdo aqui ainda. A coleta automática traz novidades todos os dias.
      </div>
    );
  }
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((it) => (
        <ContentCard key={it.id} item={it} locked={it.restricted && !signedIn} />
      ))}
    </div>
  );
}
