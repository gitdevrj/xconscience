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
    <div className="mx-auto max-w-3xl px-5 py-24">
      <p className="label-mono">Manifesto</p>
      <h1 className="mt-8 font-display text-5xl leading-tight md:text-6xl">A verdade se encontra com método, abertura e presença.</h1>
      <div className="mt-20 border-t border-line">
        {principles.map(([t, d], i) => (
          <div key={t} data-reveal className="flex gap-8 border-b border-line py-10">
            <span className="w-10 shrink-0 pt-2 font-display text-lg italic text-mist/60">{["I","II","III","IV","V","VI"][i]}.</span>
            <div>
              <h2 className="font-display text-3xl">{t}</h2>
              <p className="mt-3 leading-relaxed text-mist">{d}</p>
            </div>
          </div>
        ))}
      </div>
      <Link href="/cadastro" className="btn btn-primary mt-16">Aceito e quero entrar</Link>
    </div>
  );
}
