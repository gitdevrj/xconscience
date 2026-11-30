import Link from "next/link";

export const metadata = { title: "Manifesto" };

const principles = [
  ["Mente aberta, olhar crítico", "Abrir a mente não é acreditar em tudo. É investigar sem preconceito e sem ingenuidade."],
  ["Conhecimento antes de crença", "Trazemos ciência, filosofia e tradições lado a lado — para que você compare, reflita e conclua por si."],
  ["Conexão com o todo", "A expansão da consciência acontece quando o conhecimento se transforma em prática e em presença."],
  ["Fonte sempre visível", "Todo conteúdo mostra de onde veio. Respeitamos os autores e levamos você até a origem."],
  ["Menos ruído", "Rejeitamos sensacionalismo, promessas milagrosas e conteúdo feito para viciar, não para despertar."],
  ["Respeito às diferenças", "Nenhuma tradição é dona da verdade inteira. Aqui elas dialogam."],
];

export default function Manifesto() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-20">
      <p className="text-xs uppercase tracking-[0.3em] text-gold/80">Manifesto</p>
      <h1 className="mt-4 font-display text-5xl">A verdade se encontra com método, abertura e presença.</h1>
      <div className="mt-12 space-y-8">
        {principles.map(([t, d], i) => (
          <div key={t} className="flex gap-6">
            <span className="font-display text-2xl text-gold/60">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h2 className="font-display text-2xl">{t}</h2>
              <p className="mt-1 text-mist">{d}</p>
            </div>
          </div>
        ))}
      </div>
      <Link href="/cadastro" className="btn btn-primary mt-14">Aceito e quero entrar</Link>
    </div>
  );
}
