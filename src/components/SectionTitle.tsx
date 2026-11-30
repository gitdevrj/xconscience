import Link from "next/link";

export function SectionTitle({ eyebrow, title, href, linkLabel }: { eyebrow?: string; title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-xs uppercase tracking-[0.2em] text-gold/80">{eyebrow}</p>}
        <h2 className="font-display text-3xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="shrink-0 text-sm text-mist hover:text-gold">
          {linkLabel ?? "Ver tudo"} →
        </Link>
      )}
    </div>
  );
}
