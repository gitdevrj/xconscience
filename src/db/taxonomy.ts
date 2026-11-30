/*
 * Taxonomia do xconscience: temas (trilhas) e seus aspectos (subtemas).
 *
 * keywords → identificam o tema/aspecto no título, nas tags e na descrição do conteúdo.
 *            É por elas que cada vídeo é classificado, independentemente da busca que o trouxe.
 * queries  → o que a varredura do YouTube pesquisa para o aspecto (uma por item).
 *            Prefixo "en:" busca em inglês; sem prefixo, em português.
 *
 * Isto é só a carga inicial: depois do seed, temas, aspectos, palavras e buscas
 * são editados no painel em /admin/temas.
 */

export type AspectSeed = {
  slug: string;
  name: string;
  description: string;
  keywords: string;
  queries: string[];
};

export type TopicSeed = {
  slug: string;
  name: string;
  icon: string;
  description: string;
  keywords: string;
  aspects: AspectSeed[];
};

export const TAXONOMY: TopicSeed[] = [
  {
    slug: "consciencia-e-mente",
    name: "Consciência & Mente",
    icon: "◉",
    description: "O que é a consciência, de onde ela vem e como se expande. Teorias, experiências e investigações sobre a natureza da mente.",
    keywords: "consciência,consciencia,consciousness,mente,mind,awareness,percepção,perception,ego,qualia",
    aspects: [
      {
        slug: "natureza-da-consciencia",
        name: "A natureza da consciência",
        description: "O problema difícil, panpsiquismo e as teorias sobre o que é estar consciente.",
        keywords: "problema difícil,hard problem,qualia,panpsiquismo,panpsychism,consciência universal,universal consciousness,consciência cósmica,cosmic consciousness,teoria da consciência,theory of consciousness",
        queries: ["o que é a consciência palestra", "en:hard problem of consciousness explained"],
      },
      {
        slug: "estados-alterados",
        name: "Estados alterados",
        description: "Transe, hipnose, estado de fluxo e outras formas de ampliar a percepção.",
        keywords: "estados alterados,estado alterado,altered states,altered state,transe,trance,hipnose,hypnosis,estado de fluxo,flow state,expansão da consciência,expansao da consciencia,consciousness expansion",
        queries: ["expansão da consciência estados alterados", "en:altered states of consciousness"],
      },
      {
        slug: "mente-e-realidade",
        name: "Mente & realidade",
        description: "A percepção constrói o mundo? Ilusão, simulação e o papel do observador.",
        keywords: "percepção da realidade,perception of reality,ilusão,illusion,simulação,simulation theory,teoria da simulação,realidade é,is reality,matrix,maya",
        queries: ["a realidade é uma ilusão consciência", "en:is reality an illusion consciousness"],
      },
    ],
  },
  {
    slug: "meditacao-e-praticas",
    name: "Meditação & Práticas",
    icon: "◎",
    description: "Técnicas contemplativas, respiração, atenção plena e práticas que transformam a forma como percebemos a realidade.",
    keywords: "meditação,meditacao,meditation,mindfulness,atenção plena,contemplação,contemplative,silêncio,silence",
    aspects: [
      {
        slug: "meditacao-guiada",
        name: "Meditação guiada",
        description: "Práticas conduzidas de atenção plena, vipassana e relaxamento profundo.",
        keywords: "meditação guiada,meditacao guiada,guided meditation,mindfulness,atenção plena,vipassana,body scan,escaneamento corporal",
        queries: ["meditação guiada atenção plena", "en:guided meditation mindfulness"],
      },
      {
        slug: "respiracao",
        name: "Respiração",
        description: "Pranayama, respiração holotrópica e técnicas de breathwork.",
        keywords: "respiração,respiracao,breathwork,breathing technique,técnica de respiração,pranayama,wim hof,holotrópica,holotropic",
        queries: ["técnicas de respiração consciente pranayama", "en:breathwork technique explained"],
      },
      {
        slug: "yoga-e-movimento",
        name: "Yoga & movimento",
        description: "Kundalini, qigong, tai chi e práticas que unem corpo e consciência.",
        keywords: "yoga,ioga,kundalini,qigong,chi kung,tai chi,taichi,asana",
        queries: ["kundalini yoga prática", "en:qigong practice for beginners"],
      },
      {
        slug: "som-e-frequencias",
        name: "Som & frequências",
        description: "Tigelas tibetanas, mantras, banhos de som e frequências.",
        keywords: "tigela tibetana,tigelas tibetanas,singing bowl,singing bowls,mantra,banho de som,sound bath,sound healing,binaural,432hz,528hz,frequência,frequency,gongo,gong",
        queries: ["tigela tibetana meditação som", "en:sound healing singing bowls"],
      },
    ],
  },
  {
    slug: "filosofia",
    name: "Filosofia",
    icon: "△",
    description: "As grandes perguntas — verdade, existência, ética e sentido — pelas tradições do Ocidente e do Oriente.",
    keywords: "filosofia,philosophy,filósofo,philosopher,ética,ethics,verdade,truth",
    aspects: [
      {
        slug: "estoicismo",
        name: "Estoicismo",
        description: "Sêneca, Epicteto e Marco Aurélio: a arte de viver com serenidade.",
        keywords: "estoicismo,estoico,estóico,stoicism,stoic,sêneca,seneca,epicteto,epictetus,marco aurélio,marcus aurelius",
        queries: ["estoicismo como viver", "en:stoicism philosophy explained"],
      },
      {
        slug: "filosofia-oriental",
        name: "Filosofia oriental",
        description: "Taoísmo filosófico, Confúcio, Advaita e o pensamento da Índia e da China.",
        keywords: "filosofia oriental,eastern philosophy,confúcio,confucius,lao tzu,lao-tsé,zhuangzi,advaita,upanishad,upanishads,nagarjuna,alan watts",
        queries: ["filosofia oriental explicada", "en:alan watts eastern philosophy"],
      },
      {
        slug: "existencialismo",
        name: "Existência & sentido",
        description: "Sartre, Camus, Kierkegaard e a pergunta pelo sentido da vida.",
        keywords: "existencialismo,existentialism,existencial,existential,sartre,camus,kierkegaard,heidegger,sentido da vida,meaning of life,absurdo,absurd",
        queries: ["sentido da vida filosofia existencialismo", "en:meaning of life existentialism"],
      },
      {
        slug: "metafisica",
        name: "Metafísica",
        description: "Ser, tempo, livre-arbítrio e a estrutura última da realidade.",
        keywords: "metafísica,metafisica,metaphysics,ontologia,ontology,platão,plato,livre-arbítrio,livre arbitrio,free will,mito da caverna,allegory of the cave",
        queries: ["metafísica livre arbítrio filosofia", "en:metaphysics free will philosophy"],
      },
    ],
  },
  {
    slug: "espiritualidade-e-tradicoes",
    name: "Espiritualidade & Tradições",
    icon: "✦",
    description: "Sabedoria perene das tradições: budismo, taoísmo, vedanta, hermetismo, misticismo cristão e sufismo.",
    keywords: "espiritualidade,spirituality,espiritual,spiritual,sagrado,sacred,despertar espiritual,spiritual awakening",
    aspects: [
      {
        slug: "budismo-e-zen",
        name: "Budismo & zen",
        description: "Os ensinamentos do Buda, o zen e o caminho da iluminação.",
        keywords: "budismo,buddhism,budista,buddhist,buda,buddha,zen,dharma,nirvana,iluminação,enlightenment,thich nhat hanh,dalai lama",
        queries: ["budismo ensinamentos do buda", "en:zen buddhism teaching"],
      },
      {
        slug: "hermetismo-e-esoterismo",
        name: "Hermetismo & esoterismo",
        description: "Hermes Trismegisto, cabala, alquimia, tarô e as escolas de mistério.",
        keywords: "hermetismo,hermetic,hermeticism,hermes trismegisto,caibalion,kybalion,cabala,kabbalah,alquimia,alchemy,rosacruz,rosicrucian,esoterismo,esoteric,ocultismo,occult,tarô,tarot,escolas de mistério,mystery schools",
        queries: ["hermetismo caibalion princípios", "en:hermeticism kybalion explained"],
      },
      {
        slug: "energia-e-chakras",
        name: "Energia & chakras",
        description: "Chakras, aura, reiki e as tradições do corpo energético.",
        keywords: "chakra,chakras,aura,reiki,energia vital,life force,prana,campo energético,energy field,corpo energético,energy body",
        queries: ["chakras o que são", "en:chakras explained energy body"],
      },
      {
        slug: "misticismo",
        name: "Misticismo",
        description: "Sufismo, gnosticismo e os místicos cristãos: a experiência direta do divino.",
        keywords: "misticismo,mysticism,místico,mistico,mystic,sufismo,sufism,sufi,rumi,gnóstico,gnostico,gnostic,gnosticismo,mestre eckhart,meister eckhart,teresa d'ávila",
        queries: ["misticismo experiência mística", "en:mysticism mystical experience"],
      },
      {
        slug: "xamanismo",
        name: "Xamanismo",
        description: "Saberes xamânicos, plantas de poder e as tradições dos povos originários.",
        keywords: "xamã,xama,xamanismo,shaman,shamanism,shamanic,ayahuasca,plantas de poder,plant medicine,povos originários,indigenous wisdom,sabedoria indígena",
        queries: ["xamanismo sabedoria indígena", "en:shamanism explained"],
      },
    ],
  },
  {
    slug: "paranormal-e-experiencias",
    name: "Paranormal & Experiências",
    icon: "◈",
    description: "Experiências que desafiam a explicação comum — quase-morte, projeção astral, mediunidade, reencarnação, aparições e contatos — com relatos, pesquisa e olhar crítico.",
    keywords: "paranormal,sobrenatural,supernatural,inexplicável,unexplained,mistério,mystery,fenômeno,phenomenon,fenômenos,phenomena",
    aspects: [
      {
        slug: "experiencia-de-quase-morte",
        name: "Experiências de quase-morte",
        description: "Relatos e pesquisas de quem esteve clinicamente morto e voltou — e o que viu.",
        keywords: "quase-morte,quase morte,eqm,near-death,near death,nde,morri e voltei,died and came back,clinically dead,clinicamente morto,vida após a morte,life after death,pós-vida,afterlife",
        queries: ["experiência de quase morte relato", "en:near death experience testimony"],
      },
      {
        slug: "projecao-astral",
        name: "Projeção astral",
        description: "Experiências fora do corpo, viagem astral e desdobramento.",
        keywords: "projeção astral,projecao astral,astral projection,viagem astral,astral travel,fora do corpo,out of body,out-of-body,obe,desdobramento,corpo astral,astral body",
        queries: ["projeção astral experiência real", "en:out of body experience astral projection"],
      },
      {
        slug: "mediunidade",
        name: "Mediunidade",
        description: "Médiuns, psicografia, canalização e a comunicação com espíritos.",
        keywords: "mediunidade,médium,medium,mediums,psicografia,canalização,channeling,espiritismo,spiritism,kardec,allan kardec,chico xavier,comunicação com espíritos,spirit communication",
        queries: ["mediunidade como funciona", "en:mediums spirit communication research"],
      },
      {
        slug: "reencarnacao",
        name: "Reencarnação & vidas passadas",
        description: "Memórias de vidas passadas, regressão e as pesquisas de Ian Stevenson.",
        keywords: "reencarnação,reencarnacao,reincarnation,vidas passadas,vida passada,past lives,past life,regressão,regressao,regression,ian stevenson,jim tucker",
        queries: ["reencarnação memórias de vidas passadas", "en:past life memories children research"],
      },
      {
        slug: "aparicoes-e-assombracoes",
        name: "Aparições & assombrações",
        description: "Fantasmas, poltergeists e casas assombradas investigadas.",
        keywords: "fantasma,fantasmas,ghost,ghosts,assombração,assombracao,assombrado,assombrada,haunted,haunting,aparição,aparicao,apparition,poltergeist",
        queries: ["casos de assombração investigação", "en:haunting investigation documentary"],
      },
      {
        slug: "ufologia",
        name: "Ufologia & contatos",
        description: "Óvnis, UAPs, contatos e abduções — dos arquivos oficiais aos casos brasileiros.",
        keywords: "ovni,óvni,ovnis,ufo,ufos,uap,uaps,ufologia,ufology,extraterrestre,extraterrestres,extraterrestrial,alienígena,alien,aliens,abdução,abduction,disco voador,contato imediato,close encounter,roswell,varginha",
        queries: ["ufologia casos brasileiros", "en:UAP UFO documentary"],
      },
      {
        slug: "percepcao-extrassensorial",
        name: "Percepção extrassensorial",
        description: "Telepatia, premonição, visão remota e sincronicidades estudadas pela parapsicologia.",
        keywords: "telepatia,telepathy,clarividência,clarividencia,clairvoyance,premonição,premonicao,premonition,precognição,precognition,sexto sentido,sixth sense,parapsicologia,parapsychology,visão remota,remote viewing,sincronicidade,synchronicity,psi",
        queries: ["parapsicologia telepatia pesquisa", "en:remote viewing research"],
      },
      {
        slug: "sonhos-lucidos",
        name: "Sonhos lúcidos",
        description: "Despertar dentro do sonho, paralisia do sono e sonhos premonitórios.",
        keywords: "sonho lúcido,sonho lucido,sonhos lúcidos,sonhos lucidos,lucid dream,lucid dreams,lucid dreaming,paralisia do sono,sleep paralysis,sonho premonitório,premonitory dream",
        queries: ["sonho lúcido como ter", "en:lucid dreaming techniques"],
      },
    ],
  },
  {
    slug: "ciencia-e-cosmos",
    name: "Ciência & Cosmos",
    icon: "✷",
    description: "Física quântica, cosmologia e a fronteira da ciência sobre a natureza da realidade e do universo.",
    keywords: "ciência,ciencia,science,física,physics,universo,universe,cosmos",
    aspects: [
      {
        slug: "fisica-quantica",
        name: "Física quântica",
        description: "Entrelaçamento, dupla fenda e o papel do observador.",
        keywords: "quântica,quantica,quântico,quantico,quantum,entrelaçamento,entanglement,dupla fenda,double slit,efeito observador,observer effect,mecânica quântica,quantum mechanics",
        queries: ["física quântica consciência documentário", "en:quantum physics observer effect explained"],
      },
      {
        slug: "cosmologia",
        name: "Cosmologia",
        description: "Big Bang, buracos negros, multiverso e a origem de tudo.",
        keywords: "cosmologia,cosmology,big bang,buraco negro,buracos negros,black hole,black holes,multiverso,multiverse,galáxia,galaxia,galaxy,origem do universo,origin of the universe",
        queries: ["origem do universo cosmologia", "en:multiverse cosmology documentary"],
      },
      {
        slug: "tempo-e-espaco",
        name: "Tempo & espaço",
        description: "Relatividade, a natureza do tempo e o universo holográfico.",
        keywords: "relatividade,relativity,espaço-tempo,espaco-tempo,spacetime,natureza do tempo,nature of time,viagem no tempo,time travel,holográfico,holografico,holographic",
        queries: ["o que é o tempo física", "en:what is time physics explained"],
      },
    ],
  },
  {
    slug: "neurociencia",
    name: "Neurociência",
    icon: "⌬",
    description: "Cérebro, comportamento e estados de consciência à luz da pesquisa científica.",
    keywords: "neurociência,neurociencia,neuroscience,neurocientista,neuroscientist,cérebro,cerebro,brain",
    aspects: [
      {
        slug: "cerebro-e-consciencia",
        name: "Cérebro & consciência",
        description: "Como o cérebro gera — ou recebe — a experiência consciente.",
        keywords: "cérebro,cerebro,brain,neurônio,neuronio,neuron,neurons,córtex,cortex,neuroplasticidade,neuroplasticity,ondas cerebrais,brain waves",
        queries: ["neurociência da consciência cérebro", "en:neuroscience of consciousness brain"],
      },
      {
        slug: "sono-e-sonhos",
        name: "Sono & sonhos",
        description: "O que a ciência sabe sobre o sono, o REM e a função dos sonhos.",
        keywords: "sono,sleep,sonho,sonhos,dream,dreams,rem,insônia,insomnia",
        queries: ["por que sonhamos neurociência", "en:why do we dream neuroscience"],
      },
      {
        slug: "psicodelicos",
        name: "Psicodélicos & pesquisa",
        description: "Psilocibina, DMT e a nova onda de pesquisa clínica com psicodélicos.",
        keywords: "psicodélico,psicodelico,psicodélicos,psicodelicos,psychedelic,psychedelics,psilocibina,psilocybin,dmt,lsd,mdma,microdose,microdosing",
        queries: ["psicodélicos pesquisa científica", "en:psilocybin research consciousness"],
      },
    ],
  },
  {
    slug: "autoconhecimento",
    name: "Autoconhecimento & Psicologia",
    icon: "◐",
    description: "Psicologia profunda, emoções, hábitos e o caminho de conhecer a si mesmo.",
    keywords: "autoconhecimento,self-knowledge,self knowledge,psicologia,psychology,psicólogo,psychologist",
    aspects: [
      {
        slug: "psicologia-junguiana",
        name: "Jung & a sombra",
        description: "Arquétipos, inconsciente coletivo, sombra e individuação.",
        keywords: "jung,junguiano,junguiana,jungian,arquétipo,arquetipo,archetype,archetypes,sombra,shadow work,inconsciente coletivo,collective unconscious,individuação,individuation",
        queries: ["carl jung sombra arquétipos", "en:carl jung shadow work explained"],
      },
      {
        slug: "emocoes-e-cura",
        name: "Emoções & cura",
        description: "Trauma, ansiedade e caminhos de cura emocional.",
        keywords: "emoções,emocoes,emotions,emotional,trauma,ansiedade,anxiety,cura emocional,emotional healing,inteligência emocional,emotional intelligence",
        queries: ["cura emocional trauma psicologia", "en:emotional healing trauma psychology"],
      },
      {
        slug: "proposito-e-habitos",
        name: "Propósito & hábitos",
        description: "Sentido, disciplina e a construção de uma vida com direção.",
        keywords: "propósito,proposito,purpose,hábito,habito,hábitos,habits,habit,disciplina,discipline,ikigai",
        queries: ["propósito de vida autoconhecimento", "en:finding purpose in life psychology"],
      },
    ],
  },
  {
    slug: "historia-e-civilizacoes",
    name: "História & Civilizações Antigas",
    icon: "⟁",
    description: "Civilizações antigas, mitologia, simbolismo e as origens do pensamento humano.",
    keywords: "história,historia,history,antigo,antiga,ancient,civilização,civilizacao,civilization,arqueologia,archaeology",
    aspects: [
      {
        slug: "civilizacoes-perdidas",
        name: "Civilizações perdidas",
        description: "Atlântida, Göbekli Tepe, pirâmides e os enigmas do passado remoto.",
        keywords: "atlântida,atlantida,atlantis,civilização perdida,civilizacao perdida,lost civilization,göbekli tepe,gobekli tepe,pirâmide,piramide,pirâmides,pyramid,pyramids,egito antigo,ancient egypt,maias,maya,mayan,sumérios,sumerian,anunnaki",
        queries: ["civilizações perdidas mistérios arqueologia", "en:gobekli tepe lost civilization"],
      },
      {
        slug: "mitologia-e-simbolos",
        name: "Mitologia & símbolos",
        description: "Mitos, deuses e a jornada do herói como mapas da psique.",
        keywords: "mitologia,mythology,mito,mitos,myth,myths,símbolo,simbolo,símbolos,symbol,symbols,deuses,gods,joseph campbell,jornada do herói,hero's journey",
        queries: ["mitologia significado dos símbolos", "en:joseph campbell mythology hero's journey"],
      },
      {
        slug: "textos-sagrados",
        name: "Textos sagrados",
        description: "Vedas, manuscritos do Mar Morto, Nag Hammadi e outras escrituras antigas.",
        keywords: "textos sagrados,sacred texts,escrituras,scriptures,manuscritos do mar morto,dead sea scrolls,nag hammadi,vedas,evangelhos apócrifos,apocryphal gospels",
        queries: ["manuscritos antigos textos sagrados", "en:nag hammadi gnostic gospels documentary"],
      },
    ],
  },
];

/** Produtos da loja ligados aos temas — cada trilha e cada conteúdo indicam os produtos certos */
export const PRODUCT_TOPICS: Record<string, string[]> = {
  "diario-de-autoconhecimento": ["autoconhecimento", "paranormal-e-experiencias", "meditacao-e-praticas"],
  "almofada-de-meditacao-zafu": ["meditacao-e-praticas", "espiritualidade-e-tradicoes"],
  "tigela-tibetana": ["meditacao-e-praticas", "espiritualidade-e-tradicoes"],
  "incenso-natural-kit": ["meditacao-e-praticas", "espiritualidade-e-tradicoes", "paranormal-e-experiencias"],
  "curso-fundamentos-da-meditacao": ["meditacao-e-praticas", "neurociencia", "consciencia-e-mente"],
  "ebook-mapa-da-consciencia": [
    "consciencia-e-mente",
    "paranormal-e-experiencias",
    "ciencia-e-cosmos",
    "filosofia",
    "neurociencia",
    "historia-e-civilizacoes",
  ],
};
