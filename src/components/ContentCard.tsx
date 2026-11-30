import Link from "next/link";
import type { ContentWithTopic } from "@/lib/queries";
import { TYPE_LABEL, dateBR } from "@/lib/format";

const TYPE_GLYPH: Record<string, string> = { ARTICLE: "§", EBOOK: "❦", VIDEO: "◉" };

export function ContentCard({ item, locked, index }: { item: ContentWithTopic; locked: boolean; index?: number }) {
  return (
    <Link href={`/conteudo/${item.id}`} className="group flex flex-col">
      <div
        className={`relative ${item.type === "EBOOK" ? "aspect-[4/5]" : "aspect-video"} overflow-hidden border border-line bg-night transition duration-700 group-hover:border-mist/40`}
      >
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageUrl}
            alt=""
            loading="lazy"
            className={`h-full w-full ${item.type === "EBOOK" ? "object-contain p-6" : "object-cover"} opacity-60 grayscale transition duration-1000 group-hover:scale-[1.03] group-hover:opacity-90 group-hover:grayscale-0`}
          />
        ) : (
          <div className="stars grid h-full w-full place-items-center">
            <span className="font-display text-5xl text-mist/30 transition duration-1000 group-hover:text-light/70">
              {TYPE_GLYPH[item.type]}
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/70 via-transparent to-transparent" />
        {locked && (
          <span className="label-mono absolute bottom-3 right-3 !text-[0.55rem] text-light/70">◇ restrito</span>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-5">
        <p className="label-mono !text-[0.58rem]">
          {index !== undefined && <span className="text-mist/50">{String(index + 1).padStart(2, "0")} — </span>}
          {TYPE_LABEL[item.type]}
          {(item.aspect || item.topic) && <span className="text-mist/60"> · {item.aspect?.name ?? item.topic?.name}</span>}
        </p>
        <h3 className="mt-3 font-display text-2xl leading-tight text-light/90 transition duration-500 line-clamp-2 group-hover:text-light">
          {item.title}
        </h3>
        {item.summary && <p className="mt-3 text-sm leading-relaxed text-mist line-clamp-3">{item.summary}</p>}
        <p className="mt-auto pt-4 font-mono text-[0.62rem] tracking-wider text-mist/50">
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
      <div className="py-20 text-center">
        <p className="font-display text-2xl italic text-mist">Ainda em silêncio.</p>
        <p className="label-mono mt-4">A coleta traz novos sinais todos os dias</p>
      </div>
    );
  }
  return (
    <div data-reveal className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {items.map((it, i) => (
        <ContentCard key={it.id} item={it} index={i} locked={it.restricted && !signedIn} />
      ))}
    </div>
  );
}
