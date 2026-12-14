import type { AspectType, NatalChartData, PlanetPosition } from "@/types";

interface SignProfile {
  element: string;
  modality: string;
  solarDrive: string;
  lunarNeed: string;
  ascendantFilter: string;
  mindStyle: string;
  loveStyle: string;
  actionStyle: string;
  vocationStyle: string;
}

const SIGN_PROFILES: Record<string, SignProfile> = {
  Áries: {
    element: "Fogo",
    modality: "Cardinal",
    solarDrive: "pela coragem de iniciar, afirmar a própria identidade e agir sem rodeios",
    lunarNeed: "de movimento, resposta emocional imediata e autonomia para sentir sem amarras",
    ascendantFilter: "direto, espontâneo e corajoso, abrindo caminhos com energia pioneira",
    mindStyle: "pensa de forma ágil, direta e incisiva, preferindo ir ao ponto central sem rodeios",
    loveStyle: "ama com intensidade, entusiasmo e franqueza, valorizando a conquista e a vitalidade",
    actionStyle: "age por impulso firme e coragem imediata, rendendo mais quando enfrenta desafios claros",
    vocationStyle: "liderança empreendedora, inovação, autonomia decisória e projetos que exijam iniciativa",
  },
  Touro: {
    element: "Terra",
    modality: "Fixo",
    solarDrive: "pela construção sólida, constância e valorização do que traz segurança e prazer real",
    lunarNeed: "de estabilidade, previsibilidade afetiva e conforto sensorial para se sentir seguro",
    ascendantFilter: "sereno, firme e confiável, avançando no próprio ritmo com pés no chão",
    mindStyle: "processa ideias com calma e pragmatismo, retendo o que tem utilidade concreta",
    loveStyle: "ama com lealdade, presença física e gestos consistentes que constroem confiança",
    actionStyle: "age com persistência paciente, preferindo avanços seguros e duradouros a pressas",
    vocationStyle: "gestão patrimonial, finanças, estética, gastronomia, arquitetura e obras de longo prazo",
  },
  Gêmeos: {
    element: "Ar",
    modality: "Mutável",
    solarDrive: "pela curiosidade intelectual, troca de ideias e versatilidade para conectar mundos",
    lunarNeed: "de diálogo, variedade mental e leveza para elaborar o que sente por meio das palavras",
    ascendantFilter: "comunicativo, curioso e adaptável, lendo o ambiente com rapidez mental",
    mindStyle: "articula pensamentos com velocidade, humor e múltiplas conexões simultâneas",
    loveStyle: "ama pela conversa inteligente, cumplicidade mental e liberdade de movimento",
    actionStyle: "age de forma versátil e estratégica, alternando frentes com agilidade",
    vocationStyle: "comunicação, ensino, escrita, tecnologia, comércio, mídia e intermediação de projetos",
  },
  Câncer: {
    element: "Água",
    modality: "Cardinal",
    solarDrive: "pela proteção das raízes, nutrição emocional e construção de pertencimento verdadeiro",
    lunarNeed: "de acolhimento profundo, intimidade segura e preservação da memória afetiva",
    ascendantFilter: "sensível, receptivo e protetor, captando o clima emocional antes de se expor",
    mindStyle: "pensa por associação emocional e memória, guiado por forte percepção intuitiva",
    loveStyle: "ama com ternura, cuidado protetor e entrega leal a quem conquista sua confiança",
    actionStyle: "age movido pelo coração e pela proteção dos seus, usando estratégia indireta e persistente",
    vocationStyle: "cuidado humano, psicologia, educação, história, hospitalidade e gestão acolhedora",
  },
  Leão: {
    element: "Fogo",
    modality: "Fixo",
    solarDrive: "pela expressão criativa autêntica, generosidade e brilho próprio reconhecido",
    lunarNeed: "de afeto caloroso, lealdade sincera e espaço para expressar o coração com grandeza",
    ascendantFilter: "magnético, confiante e expressivo, ocupando espaço com presença natural",
    mindStyle: "comunica com convicção, calor dramático e visão ampla centrada no propósito",
    loveStyle: "ama com generosidade, romantismo e orgulho saudável de celebrar a parceria",
    actionStyle: "age com determinação nobre e foco criativo, buscando deixar marca pessoal",
    vocationStyle: "liderança inspiradora, artes, direção criativa, palco, mentoria e empreendedorismo",
  },
  Virgem: {
    element: "Terra",
    modality: "Mutável",
    solarDrive: "pelo aperfeiçoamento contínuo, utilidade prática e discernimento preciso",
    lunarNeed: "de ordem cotidiana, clareza funcional e sensação de estar contribuindo de forma útil",
    ascendantFilter: "observador, criterioso e prestativo, notando detalhes que outros ignoram",
    mindStyle: "analisa com rigor lógico, organização metódica e foco em soluções eficientes",
    loveStyle: "demonstra afeto no cuidado prático, na atenção aos detalhes e na lealdade discreta",
    actionStyle: "age com planejamento, técnica apurada e melhoria gradual de processos",
    vocationStyle: "saúde, análise de sistemas, pesquisa, edição, consultoria técnica e gestão de qualidade",
  },
  Libra: {
    element: "Ar",
    modality: "Cardinal",
    solarDrive: "pela busca de equilíbrio, justiça relacional, estética e parcerias harmônicas",
    lunarNeed: "de harmonia no entorno, diálogo justo e reciprocidade nos vínculos",
    ascendantFilter: "diplomático, elegante e sociável, buscando pontos de convergência",
    mindStyle: "pondera múltiplos lados antes de decidir, buscando clareza, justiça e elegância verbal",
    loveStyle: "ama pela parceria equilibrada, romantismo refinado e construção de projetos a dois",
    actionStyle: "age por meio da negociação, colaboração estratégica e senso estético apurado",
    vocationStyle: "direito, diplomacia, design, artes, mediação, parcerias comerciais e consultoria",
  },
  Escorpião: {
    element: "Água",
    modality: "Fixo",
    solarDrive: "pela profundidade emocional, regeneração e busca pela verdade sem máscaras",
    lunarNeed: "de entrega intensa, confiança absoluta e espaço para transformar dores em força",
    ascendantFilter: "magnético, reservado e penetrante, observando intenções ocultas em silêncio",
    mindStyle: "investiga a fundo, desconfia de explicações rasas e lê entrelinhas com precisão",
    loveStyle: "ama com paixão visceral, lealdade profunda e desejo de fusão transformadora",
    actionStyle: "age com foco cirúrgico, resistência silenciosa e poder de regeneração em crises",
    vocationStyle: "psicologia profunda, investigação, finanças estratégicas, medicina, pesquisa e transformação",
  },
  Sagitário: {
    element: "Fogo",
    modality: "Mutável",
    solarDrive: "pela expansão de horizontes, busca de sentido filosófico e liberdade com entusiasmo",
    lunarNeed: "de espaço para explorar, otimismo e fé em um propósito maior",
    ascendantFilter: "expansivo, franco e entusiasta, apontando sempre para o próximo horizonte",
    mindStyle: "pensa de forma sintética e visionária, conectando culturas, filosofias e grandes ideias",
    loveStyle: "ama com alegria, franqueza e parceria de aventuras e crescimento mútuo",
    actionStyle: "age guiado por grandes metas e convicções, aprendendo no próprio caminho",
    vocationStyle: "educação superior, direito, viagens, comércio exterior, publicação e mentoria",
  },
  Capricórnio: {
    element: "Terra",
    modality: "Cardinal",
    solarDrive: "pela construção de legado, responsabilidade madura e conquista consistente de metas",
    lunarNeed: "de respeito, estrutura confiável e autonomia emocional sem dramatizações",
    ascendantFilter: "sério, competente e focado, transmitindo maturidade e autoridade natural",
    mindStyle: "pensa de modo estratégico, realista e orientado a resultados sustentáveis",
    loveStyle: "ama com compromisso sério, lealdade de longo prazo e proteção concreta",
    actionStyle: "age com disciplina, planejamento de longo alcance e resistência diante de obstáculos",
    vocationStyle: "gestão executiva, engenharia, administração pública, finanças e arquitetura de negócios",
  },
  Aquário: {
    element: "Ar",
    modality: "Fixo",
    solarDrive: "pela originalidade, visão de futuro, independência e contribuição coletiva",
    lunarNeed: "de liberdade emocional, amizade genuína e espaço para pensar diferente",
    ascendantFilter: "autêntico, inventivo e um pouco desapegado, olhando o mundo fora da caixa",
    mindStyle: "conecta ideias inovadoras, sistemas complexos e soluções vanguardistas com clareza",
    loveStyle: "ama pela amizade livre, admiração intelectual e respeito à autonomia mútua",
    actionStyle: "age de forma original e colaborativa em rede, rompendo padrões obsoletos",
    vocationStyle: "tecnologia, ciência, inovação social, comunidades, engenharia e projetos de vanguarda",
  },
  Peixes: {
    element: "Água",
    modality: "Mutável",
    solarDrive: "pela sensibilidade espiritual, empatia universal e expressão imaginativa",
    lunarNeed: "de refúgio tranquilo, conexão anímica e acolhimento sem julgamentos",
    ascendantFilter: "suave, empático e permeável, adaptando-se com fluidez aos climas ao redor",
    mindStyle: "pensa por imagens, intuições e sínteses simbólicas, captando o todo de forma poética",
    loveStyle: "ama com compaixão profunda, romantismo sutil e entrega sensível",
    actionStyle: "age guiado pela inspiração e pelo timing intuitivo, precisando apenas ancorar prazos",
    vocationStyle: "artes, música, cinema, terapias integrativas, espiritualidade e serviço humanitário",
  },
};

const HOUSE_MEANINGS: Record<number, string> = {
  1: "Casa 1 (Identidade e Iniciativa — área da autoexpressão direta e presença pessoal)",
  2: "Casa 2 (Recursos e Valores — área das finanças, talentos práticos e autoestima)",
  3: "Casa 3 (Comunicação e Rotina Próxima — área dos estudos, escrita, trocas e deslocamentos)",
  4: "Casa 4 (Raízes e Lar — área da família, base emocional e vida íntima)",
  5: "Casa 5 (Criatividade e Prazer — área dos romances, filhos, arte e expressão autoral)",
  6: "Casa 6 (Trabalho e Saúde — área da rotina diária, técnica, serviço e bem-estar físico)",
  7: "Casa 7 (Parcerias e Contratos — área dos relacionamentos a dois e alianças)",
  8: "Casa 8 (Transformação e Recursos Compartilhados — área da intimidade profunda e regeneração)",
  9: "Casa 9 (Expansão e Sabedoria — área dos estudos superiores, viagens e visão de mundo)",
  10: "Casa 10 (Carreira e Legado — área da vocação pública, reputação e metas de vida)",
  11: "Casa 11 (Redes e Futuro — área das amizades, grupos, causas e projetos visionários)",
  12: "Casa 12 (Inconsciente e Recolhimento — área da espiritualidade, sonhos e bastidores)",
};

function findPlanet(planets: PlanetPosition[], name: string): PlanetPosition | undefined {
  return planets.find((p) => p.body.toLowerCase() === name.toLowerCase());
}

export function buildTriadReading(chart: NatalChartData): {
  sunText: string;
  moonText: string;
  ascendantText: string;
  synthesisText: string;
} {
  const sun = findPlanet(chart.planets, "Sol");
  const moon = findPlanet(chart.planets, "Lua");

  const sunProfile = SIGN_PROFILES[chart.sunSign];
  const moonProfile = SIGN_PROFILES[chart.moonSign];
  const ascProfile = chart.ascendantSign ? SIGN_PROFILES[chart.ascendantSign] : null;

  const sunHouseText = sun?.house ? ` na ${HOUSE_MEANINGS[sun.house]}` : "";
  const moonHouseText = moon?.house ? ` na ${HOUSE_MEANINGS[moon.house]}` : "";

  const sunText = sunProfile
    ? `Seu Sol em ${chart.sunSign}${sunHouseText} indica que sua identidade central e propósito vital se realizam ${sunProfile.solarDrive}. É nessa área que você encontra vitalidade genuína quando assume quem realmente é.`
    : `Seu Sol em ${chart.sunSign}${sunHouseText} define o núcleo da sua identidade e direção criativa.`;

  const moonText = moonProfile
    ? `Sua Lua em ${chart.moonSign}${moonHouseText} revela uma necessidade emocional ${moonProfile.lunarNeed}. É o ponto de segurança interna para onde você retorna quando precisa se nutrir afetivamente.`
    : `Sua Lua em ${chart.moonSign}${moonHouseText} governa sua memória afetiva e reações emocionais.`;

  const ascendantText =
    chart.ascendantSign && ascProfile
      ? `Com Ascendente em ${chart.ascendantSign}, o seu filtro natural de ação e primeira impressão diante do mundo é ${ascProfile.ascendantFilter}. Ele funciona como o leme pelo qual você inicia experiências e manifesta seu Sol na prática.`
      : `Sem o horário exato de nascimento, o Ascendente permanece oculto, mas o diálogo entre seu Sol e sua Lua já descreve o eixo principal entre propósito e emoção.`;

  const synthesisText =
    chart.ascendantSign && sunProfile && moonProfile && ascProfile
      ? `Na síntese da sua Tríade Fundamental, você filtra a vida pelo olhar ${chart.ascendantSign} (${ascProfile.element}), busca realizar o propósito solar de ${chart.sunSign} (${sunProfile.element}) e precisa nutrir a sensibilidade lunar de ${chart.moonSign} (${moonProfile.element}). Quando esses três centros conversam — agindo com a postura do Ascendente, honrando as necessidades da Lua e mirando a direção do Sol — suas decisões ganham coerência entre o que você mostra, o que sente e o que veio construir.`
      : `Na síntese entre Sol em ${chart.sunSign} e Lua em ${chart.moonSign}, seu equilíbrio nasce quando a razão e o propósito solar respeitam o ritmo emocional da Lua, evitando que metas externas desconectem você do que traz paz interior.`;

  return { sunText, moonText, ascendantText, synthesisText };
}

export function buildPersonalPlanetsReading(chart: NatalChartData): Array<{
  title: string;
  subtitle: string;
  text: string;
}> {
  const items: Array<{ title: string; subtitle: string; text: string }> = [];

  if (chart.midheavenSign) {
    const mcProfile = SIGN_PROFILES[chart.midheavenSign];
    items.push({
      title: `Meio do Céu em ${chart.midheavenSign}`,
      subtitle: "Vocação, Reputação & Direção Pública",
      text: mcProfile
        ? `O Meio do Céu em ${chart.midheavenSign} aponta para o topo do seu mapa e revela como você constrói reconhecimento e legado profissional. Sua vocação amadurece quando você abraça caminhos ligados a ${mcProfile.vocationStyle}.`
        : `O Meio do Céu em ${chart.midheavenSign} orienta sua ambição pública e realização profissional.`,
    });
  }

  const mercury = findPlanet(chart.planets, "Mercúrio");
  if (mercury) {
    const p = SIGN_PROFILES[mercury.sign];
    const house = mercury.house ? ` na ${HOUSE_MEANINGS[mercury.house]}` : "";
    items.push({
      title: `Mercúrio em ${mercury.sign}`,
      subtitle: mercury.house ? `Mente & Comunicação · Casa ${mercury.house}` : "Mente & Comunicação",
      text: p
        ? `Mercúrio em ${mercury.sign}${house} mostra que você ${p.mindStyle}.${mercury.retrograde ? " Por estar retrógrado no nascimento, seu raciocínio tende a ser mais reflexivo e revisional antes de se expressar." : ""}`
        : `Mercúrio em ${mercury.sign}${house} molda seu estilo de raciocínio e troca de ideias.`,
    });
  }

  const venus = findPlanet(chart.planets, "Vênus");
  if (venus) {
    const p = SIGN_PROFILES[venus.sign];
    const house = venus.house ? ` na ${HOUSE_MEANINGS[venus.house]}` : "";
    items.push({
      title: `Vênus em ${venus.sign}`,
      subtitle: venus.house ? `Afeto & Valores · Casa ${venus.house}` : "Afeto & Valores",
      text: p
        ? `Vênus em ${venus.sign}${house} descreve o que você valoriza e como constrói vínculos: você ${p.loveStyle}. É também um indicador direto de como você atrai prosperidade e prazer.`
        : `Vênus em ${venus.sign}${house} orienta sua forma de amar e valorizar.`,
    });
  }

  const mars = findPlanet(chart.planets, "Marte");
  if (mars) {
    const p = SIGN_PROFILES[mars.sign];
    const house = mars.house ? ` na ${HOUSE_MEANINGS[mars.house]}` : "";
    items.push({
      title: `Marte em ${mars.sign}`,
      subtitle: mars.house ? `Ação & Conquista · Casa ${mars.house}` : "Ação & Conquista",
      text: p
        ? `Marte em ${mars.sign}${house} revela o motor da sua iniciativa e coragem: você ${p.actionStyle}.${mars.retrograde ? " Com Marte retrógrado, sua energia tende a se voltar primeiro para dentro, pedindo estratégia antes do confronto direto." : ""}`
        : `Marte em ${mars.sign}${house} define como você age e defende seus objetivos.`,
    });
  }

  return items;
}

const TRANSIT_BODY_THEME: Record<string, string> = {
  Sol: "vitalidade, foco consciente e clareza de propósito",
  Lua: "sensibilidade emocional, humor e necessidades íntimas",
  Mercúrio: "comunicação, acordos, raciocínio e decisões práticas",
  Vênus: "afeto, diplomacia, finanças e atração harmônica",
  Marte: "iniciativa, coragem, energia física e imposição de limites",
  Júpiter: "expansão, oportunidades, confiança e visão de crescimento",
  Saturno: "responsabilidade, estruturação, paciência e amadurecimento",
  Urano: "mudanças súbitas, libertação de rotinas e insights originais",
  Netuno: "intuição, sensibilidade artística, inspiração e dissolução de certezas rígidas",
  Plutão: "transformação profunda, poder pessoal e eliminação do que perdeu sentido",
};

const NATAL_BODY_TARGET: Record<string, string> = {
  Sol: "sua identidade central e direção de vida",
  Lua: "seu mundo emocional e segurança interna",
  Mercúrio: "sua mente, forma de falar e tomadas de decisão",
  Vênus: "seus relacionamentos, autoestima e valores materiais",
  Marte: "sua força de ação, desejo e coragem prática",
  Júpiter: "seus planos de expansão, fé e oportunidades",
  Saturno: "suas estruturas, carreira e compromissos de longo prazo",
  Urano: "seu desejo de autonomia e inovação",
  Netuno: "sua sensibilidade espiritual e ideais",
  Plutão: "seus processos profundos de poder e regeneração",
};

const ASPECT_ACTION: Record<AspectType, string> = {
  conjuncao: "intensifica e funde essas duas forças em um ponto de foco direto",
  trigono: "abre um canal de fluxo natural e facilidade para avançar sem resistência",
  sextil: "oferece uma janela de oportunidade que responde bem à sua iniciativa consciente",
  quadratura: "gera atrito produtivo que pede ajuste prático e coragem para sair da inércia",
  oposicao: "coloca forças em polaridade, pedindo equilíbrio entre o seu centro e o entorno",
};

export function buildIndividualizedTransitReading(params: {
  transitBody: string;
  natalBody: string;
  type: AspectType;
  transitRetrograde?: boolean;
  applying: boolean;
}): string {
  const tTheme = TRANSIT_BODY_THEME[params.transitBody] ?? "movimento planetário";
  const nTarget = NATAL_BODY_TARGET[params.natalBody] ?? "esse ponto do seu mapa";
  const aspectEffect = ASPECT_ACTION[params.type];

  const retroNote = params.transitRetrograde
    ? ` Como ${params.transitBody} está retrógrado, o movimento pede revisão interna antes de decisões definitivas.`
    : "";
  const phaseNote = params.applying
    ? " Por ser aplicativo, esse aspecto ganha força nas próximas horas — aproveite para agir com consciência."
    : " Por ser separativo, a energia já atingiu seu pico e agora convida a consolidar o aprendizado.";

  return `${params.transitBody} em trânsito ativa ${tTheme} sobre ${nTarget}. O aspecto ${aspectEffect}.${retroNote}${phaseNote}`;
}
