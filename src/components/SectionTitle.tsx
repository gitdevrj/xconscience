import Link from "next/link";
import { Decrypt } from "./Decrypt";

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
        {eyebrow && (
          <p className="label-mono">
            <Decrypt text={eyebrow} delay={300} />
          </p>
        )}
        <h2 className="mt-3 font-display text-4xl md:text-5xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="link-quiet shrink-0 font-mono text-[0.62rem] uppercase tracking-[0.24em]">
          <Decrypt text={linkLabel ?? "Ver tudo"} trigger="hover" /> →
        </Link>
      )}
    </div>
  );
}
