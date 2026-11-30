import Link from "next/link";

export function SectionTitle({
  eyebrow,
  title,
  href,
  linkLabel,
}: {
  eyebrow?: string;
  title: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div data-reveal className="mb-12 flex items-end justify-between gap-6 border-b border-line pb-6">
      <div>
        {eyebrow && <p className="label-mono">{eyebrow}</p>}
        <h2 className="mt-3 font-display text-4xl md:text-5xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="link-quiet shrink-0 font-mono text-[0.62rem] uppercase tracking-[0.24em]">
          {linkLabel ?? "Ver tudo"} →
        </Link>
      )}
    </div>
  );
}
