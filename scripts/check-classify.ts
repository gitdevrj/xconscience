/* Confere a classificação por conteúdo com títulos de exemplo: npm run check:classify */
import { TAXONOMY } from "../src/db/taxonomy";
import { classify, relevance } from "../src/lib/collector/classify";
import type { CollectedItem } from "../src/lib/collector/types";
const topics = TAXONOMY.map((t) => ({ id: t.slug, keywords: t.keywords, aspects: t.aspects.map((a) => ({ id: a.slug, topicId: t.slug, keywords: a.keywords })) }));
type Hint = CollectedItem["hint"];
const v = (title: string, summary = "", tags: string[] = [], hint?: Hint): CollectedItem => ({ type: "VIDEO", title, url: "x", summary, tags, hint });
const cases: [string, CollectedItem, string][] = [
  ["EQM relato", v("Ela morreu por 7 minutos e voltou: relato de experiência de quase morte"), "paranormal-e-experiencias/experiencia-de-quase-morte"],
  ["NDE en", v("My Near-Death Experience: What I Saw on the Other Side", "", ["nde", "afterlife"]), "paranormal-e-experiencias/experiencia-de-quase-morte"],
  ["Projeção", v("Como fazer projeção astral: guia para iniciantes", "técnica de desdobramento"), "paranormal-e-experiencias/projecao-astral"],
  ["Varginha", v("O caso Varginha 30 anos depois", "ovni extraterrestre Minas Gerais"), "paranormal-e-experiencias/ufologia"],
  ["Chico", v("Chico Xavier e a psicografia: o que dizem os pesquisadores"), "paranormal-e-experiencias/mediunidade"],
  ["Tigela achada na busca de ufo", v("Banho de som com tigelas tibetanas 432hz", "", [], { topicId: "paranormal-e-experiencias", aspectId: "ufologia" }), "meditacao-e-praticas/som-e-frequencias"],
  ["Sonho lúcido x sono", v("Sonho lúcido: como despertar dentro do sonho"), "paranormal-e-experiencias/sonhos-lucidos"],
  ["Sono ciência", v("Why do we sleep? The neuroscience of sleep and dreams"), "neurociencia/sono-e-sonhos"],
  ["psi vs psicologia", v("Psicologia do trauma e cura emocional"), "autoconhecimento/emocoes-e-cura"],
  ["Jung", v("Carl Jung e o trabalho com a sombra"), "autoconhecimento/psicologia-junguiana"],
  ["Estoico", v("Sêneca: cartas sobre a brevidade da vida"), "filosofia/estoicismo"],
  ["Göbekli", v("Göbekli Tepe e a civilização perdida de 12 mil anos"), "historia-e-civilizacoes/civilizacoes-perdidas"],
  ["Nada casa → dica", v("Entrevista completa episódio 214", "", [], { topicId: "paranormal-e-experiencias", aspectId: "mediunidade" }), "paranormal-e-experiencias/mediunidade"],
];
let ok = 0;
for (const [name, item, want] of cases) {
  const r = classify(item, topics, item.hint);
  const got = `${r.topicId}/${r.aspectId}`;
  const pass = got === want; if (pass) ok++;
  console.log(`${pass ? "✓" : "✗"} ${name.padEnd(30)} → ${got}${pass ? "" : `   (esperado ${want})`}  m=${r.matches}`);
}
console.log(`${ok}/${cases.length}`);
const clickbait: CollectedItem = { type: "VIDEO", title: "FANTASMA FLAGRADO EM CÂMERA!! VOCÊ NÃO VAI ACREDITAR", url: "x", summary: "", views: 2_000_000 };
const serio: CollectedItem = { type: "VIDEO", title: "Investigação de assombração: o caso Enfield", url: "x", summary: "x".repeat(200), imageUrl: "i", author: "Canal", views: 80_000, likes: 4000, publishedAt: new Date() };
console.log("relevância caça-clique:", relevance(clickbait, 3), " sério:", relevance(serio, 6));
if (ok !== cases.length) process.exit(1);
