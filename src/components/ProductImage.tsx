const GLYPH: Record<string, string> = {
  Meditação: "◎",
  Papelaria: "✎",
  Ambiente: "♨",
  "Cursos digitais": "▶",
  eBooks: "❧",
};

export function ProductImage({ src, category, className = "" }: { src?: string | null; category: string; className?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className={`h-full w-full object-cover ${className}`} />;
  }
  return (
    <div className={`stars grid h-full w-full place-items-center bg-gradient-to-br from-deep to-night font-display text-6xl text-mist/30 ${className}`}>
      {GLYPH[category] ?? "✦"}
    </div>
  );
}
