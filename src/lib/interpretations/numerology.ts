import type { NumerologySystemResult } from "@/types";

export interface NumberDeepProfile {
  theme: string;
  personality: string;
  vocation: string;
  relationships: string;
  cycleAction: string;
}

export const NUMBER_DEEP_PROFILE: Record<number, NumberDeepProfile> = {
  1: {
    theme: "iniciativa, autonomia e liderança criadora",
    personality: "impulsiona você a confiar na própria voz, abrir caminhos inéditos e assumir responsabilidade pelas decisões sem esperar permissão externa",
    vocation: "favorece empreendedorismo, gestão autônoma, inovação e papéis em que você possa iniciar projetos do zero com liberdade",
    relationships: "pede vínculos onde haja respeito à individualidade de ambos, evitando tanto a disputa de ego quanto a submissão silenciosa",
    cycleAction: "iniciar frentes novas, tomar decisões adiadas e afirmar seus limites com clareza",
  },
  2: {
    theme: "diplomacia, sensibilidade e cooperação",
    personality: "desenvolve uma percepção fina dos ambientes e das pessoas, operando melhor pela escuta, pelo tato e pela construção paciente de pontes",
    vocation: "brilha em mediação, parcerias estratégicas, atendimento humano, terapias, consultoria e trabalhos em equipe",
    relationships: "valoriza reciprocidade afetiva, diálogo gentil e segurança emocional, pedindo cuidado para não se anular para manter a paz",
    cycleAction: "cultivar paciência, fortalecer parcerias e ouvir os detalhes antes de agir",
  },
  3: {
    theme: "expressão, criatividade e magnetismo comunicativo",
    personality: "traz leveza, imaginação fértil e necessidade vital de traduzir sentimentos e ideias em palavra, arte, humor ou presença social",
    vocation: "prospera na comunicação, ensino, criação artística, marketing, vendas consultivas e projetos que inspiram grupos",
    relationships: "nutre-se de troca intelectual, alegria compartilhada e espontaneidade, evitando que a rotina apague o diálogo",
    cycleAction: "comunicar o que sente, apresentar ideias e usar a criatividade para destravar impasses",
  },
  4: {
    theme: "estrutura, método e realização concreta",
    personality: "ancora sua mente na realidade prática, valorizando coerência, disciplina, palavra cumprida e construção passo a passo",
    vocation: "destaca-se em engenharia, finanças, operações, direito, arquitetura, tecnologia e gestão de processos de longo prazo",
    relationships: "demonstra afeto por meio de lealdade, cuidado material e presença confiável, precisando apenas flexibilizar cobranças rígidas",
    cycleAction: "organizar rotinas, revisar finanças e consolidar bases sólidas sem pressa",
  },
  5: {
    theme: "liberdade, versatilidade e movimento evolutivo",
    personality: "desperta curiosidade constante, adaptabilidade rápida e necessidade de experimentar a vida fora de roteiros engessados",
    vocation: "rende melhor em ambientes dinâmicos, viagens, comércio, tecnologia, comunicação, consultoria e projetos com variedade",
    relationships: "floresce com espaço, confiança mútua e renovação constante, evitando vínculos baseados em controle ou rotina sufocante",
    cycleAction: "aceitar mudanças necessárias, testar abordagens novas e sair da estagnação",
  },
  6: {
    theme: "harmonia, responsabilidade afetiva e cuidado",
    personality: "desperta senso estético, vocação protetora e compromisso profundo com o bem-estar da família e da comunidade",
    vocation: "encontra propósito em saúde, educação, design, direito de família, hospitalidade, RH e liderança humanizada",
    relationships: "busca laços estáveis e leais, com atenção especial para não assumir responsabilidades que pertencem ao outro",
    cycleAction: "cuidar do lar, harmonizar pendências afetivas e equilibrar dar e receber",
  },
  7: {
    theme: "sabedoria analítica, introspecção e busca de verdade",
    personality: "orienta sua mente para o aprofundamento, a pesquisa silenciosa e a espiritualidade lúcida, filtrando o superficial",
    vocation: "destaca-se em ciência, análise de dados, tecnologia, filosofia, escrita, espiritualidade e especializações técnicas",
    relationships: "precisa de respeito ao tempo de recolhimento e de conversas com profundidade real, evitando o isolamento defensivo",
    cycleAction: "estudar, revisar estratégias em silêncio e confiar no próprio discernimento",
  },
  8: {
    theme: "maestria material, autoridade ética e colheita",
    personality: "imprime visão estratégica, ambição realizadora e capacidade de lidar com poder, recursos e metas de grande porte",
    vocation: "favorece liderança executiva, finanças, negócios próprios, investimentos e cargos de alta responsabilidade",
    relationships: "pede parcerias maduras baseadas em admiração mútua e transparência, sem transformar o afeto em negociação",
    cycleAction: "negociar com firmeza, estruturar metas financeiras e assumir autoridade",
  },
  9: {
    theme: "compaixão, visão ampla e encerramento de ciclos",
    personality: "concede maturidade emocional, generosidade e capacidade de enxergar o todo além dos interesses imediatos",
    vocation: "brilha em impacto social, artes, docência, filantropia, medicina, direito humanitário e projetos de alcance amplo",
    relationships: "ama com amplitude e perdão, aprendendo a estabelecer limites para não carregar dores alheias como obrigação",
    cycleAction: "encerrar pendências antigas, perdoar e abrir espaço para o próximo ciclo",
  },
  11: {
    theme: "intuição elevada, inspiração e visão espiritual",
    personality: "amplifica a sensibilidade do 2 em um canal de percepção sutil, idealismo elevado e forte magnetismo inspirador",
    vocation: "prospera em mentoria, artes visionárias, psicologia, liderança inspiradora e comunicação de propósito",
    relationships: "exige sintonia anímica e calma emocional, evitando absorver ansiedades do ambiente sem filtro",
    cycleAction: "ouvir a intuição com ancoragem prática e inspirar sem se sobrecarregar",
  },
  22: {
    theme: "construção em grande escala e materialização de ideais",
    personality: "une a visão do 11 com a disciplina do 4, conferindo capacidade rara de transformar sonhos ambiciosos em legado concreto",
    vocation: "destaca-se em grandes empreendimentos, arquitetura social, liderança institucional e projetos de longo alcance",
    relationships: "valoriza parceria sólida que compreenda sua missão ampla, cuidando para não sacrificar a vida íntima pelo trabalho",
    cycleAction: "planejar em escala maior e dar forma concreta a uma visão duradoura",
  },
  33: {
    theme: "serviço compassivo, cura e liderança pelo exemplo",
    personality: "eleva a expressão do 3 e o cuidado do 6 em uma frequência de acolhimento, ensino e responsabilidade ética",
    vocation: "encontra realização em cura integral, educação transformadora, artes e liderança comunitária",
    relationships: "irradia generosidade genuína, lembrando que cuidar de si é condição para sustentar o cuidado ao outro",
    cycleAction: "servir com presença amorosa mantendo limites saudáveis",
  },
};

function getProfile(num: number): NumberDeepProfile {
  return (
    NUMBER_DEEP_PROFILE[num] ?? {
      theme: "equilíbrio e evolução consciente",
      personality: "convida você a integrar suas experiências com lucidez e autenticidade",
      vocation: "favorece caminhos onde seus talentos naturais possam servir com coerência",
      relationships: "pede diálogo honesto e respeito mútuo",
      cycleAction: "agir com presença e clareza",
    }
  );
}

export function buildCyclesReasoningParagraphs(params: {
  personalYear: number;
  personalMonth: number;
  personalDay: number;
}): [string, string, string] {
  const y = getProfile(params.personalYear);
  const m = getProfile(params.personalMonth);
  const d = getProfile(params.personalDay);

  const p1 = `O Ano Pessoal ${params.personalYear} define o clima estratégico de fundo para todo este período, orientando suas grandes escolhas em direção a ${y.theme}. É a maré longa que mostra o que a vida está pedindo que você amadureça ao longo dos meses.`;
  const p2 = `Dentro desse cenário anual, o Mês Pessoal ${params.personalMonth} atua como um ajuste de foco intermediário, trazendo para a pauta imediata os temas de ${m.theme}. Ele funciona como uma lente que seleciona quais projetos e conversas pedem prioridade nestas semanas.`;
  const p3 = `Hoje, o Dia Pessoal ${params.personalDay} funciona como o gatilho prático de curto prazo (${d.theme}). Combinando as três engrenagens, a postura mais inteligente para hoje é ${d.cycleAction}, mantendo seus passos alinhados ao propósito maior de ${y.cycleAction}.`;

  return [p1, p2, p3];
}

export function buildStructuralReasoningParagraphs(params: {
  systemLabel: string;
  system: NumerologySystemResult;
  otherSystemLabel: string;
  otherSystem: NumerologySystemResult;
}): [string, string, string] {
  const dest = getProfile(params.system.destiny);
  const expr = getProfile(params.system.expression);
  const mot = getProfile(params.system.motivation);
  const imp = getProfile(params.system.impression);

  const p1 = `No sistema ${params.systemLabel}, o seu Destino ${params.system.destiny} representa a trilha principal da jornada (${dest.theme}), enquanto a Expressão ${params.system.expression} descreve as ferramentas naturais que você usa para atuar no mundo: ${expr.vocation}. Juntos, eles mostram não apenas para onde você caminha, mas como você tende a construir seus resultados.`;
  const p2 = `Na camada interna, a Motivação ${params.system.motivation} revela o combustível silencioso da sua alma — o que realmente gera satisfação íntima (${mot.personality}). Já a Impressão ${params.system.impression} funciona como o seu cartão de visitas energético nas relações e primeiras impressões (${imp.relationships}).`;

  const diffs: string[] = [];
  if (params.system.destiny !== params.otherSystem.destiny) {
    diffs.push(`Destino (${params.system.destiny} vs ${params.otherSystem.destiny})`);
  }
  if (params.system.expression !== params.otherSystem.expression) {
    diffs.push(`Expressão (${params.system.expression} vs ${params.otherSystem.expression})`);
  }
  if (params.system.motivation !== params.otherSystem.motivation) {
    diffs.push(`Motivação (${params.system.motivation} vs ${params.otherSystem.motivation})`);
  }
  if (params.system.impression !== params.otherSystem.impression) {
    diffs.push(`Impressão (${params.system.impression} vs ${params.otherSystem.impression})`);
  }

  const p3 =
    diffs.length === 0
      ? `Há convergência total entre os sistemas Cabalístico e Pitagórico nos seus quatro números estruturais, indicando que a vibração do seu nome de batismo ressoa de forma unificada tanto na leitura clássica quanto na leitura cabalística com acentuação PT-BR.`
      : `Ao comparar os dois sistemas, surgem nuances em ${diffs.join(", ")}. Isso ocorre porque a tabela Cabalística considera o peso vibracional dos acentos e da cedilha da língua portuguesa (atuando em camada mais sutil e anímica), enquanto a tabela Pitagórica analisa as letras puras de 1 a 9 (refletindo a expressão objetiva no mundo prático).`;

  return [p1, p2, p3];
}

export const KARMIC_LESSON_DEEP: Record<number, { why: string; practice: string }> = {
  1: {
    why: "A ausência do dígito 1 no nome indica que, em padrões anteriores, você pode ter evitado assumir protagonismo ou delegado decisões importantes para não enfrentar conflitos.",
    practice: "Pratique tomar pequenas decisões diárias de forma independente e defender sua opinião com calma antes de buscar consenso.",
  },
  2: {
    why: "A falta do 2 aponta tendência a resolver tudo na força individual, com impaciência diante do ritmo alheio ou dificuldade para negociar em parceria.",
    practice: "Cultive a escuta ativa, respire antes de responder sob pressão e valorize o trabalho colaborativo.",
  },
  3: {
    why: "Sem o 3 no nome, pode haver autocensura ao expressar sentimentos ou medo de se expor criativamente por receio de julgamento.",
    practice: "Dê vazão à sua voz por meio da escrita, de conversas francas ou de atividades artísticas sem exigir perfeição imediata.",
  },
  4: {
    why: "A ausência do 4 sugere resistência a rotinas estruturadas, prazos rígidos ou planejamento detalhado de longo prazo.",
    practice: "Crie micro-hábitos consistentes, organize finanças e finalize uma tarefa por vez antes de abrir novas frentes.",
  },
  5: {
    why: "A falta do 5 revela certo apego ao previsível ou receio de mudanças bruscas, preferindo zonas conhecidas mesmo quando já não trazem crescimento.",
    practice: "Permita-se experimentar novidades seguras na rotina, viajar ou atualizar habilidades para ganhar flexibilidade.",
  },
  6: {
    why: "Sem o 6 no nome, o aprendizado envolve equilibrar liberdade pessoal com responsabilidade afetiva e compromissos familiares.",
    practice: "Assuma combinados domésticos e afetivos com presença genuína, cuidando sem enxergar o vínculo como fardo.",
  },
  7: {
    why: "A ausência do 7 indica tendência a buscar respostas apenas no agito externo, evitando o silêncio reflexivo ou o aprofundamento técnico/espiritual.",
    practice: "Reserve momentos semanais de silêncio, leitura profunda ou meditação para fortalecer sua intuição analítica.",
  },
  8: {
    why: "A falta do 8 aponta desconforto ao lidar com dinheiro, negociação ou exercício direto de autoridade.",
    practice: "Estude gestão financeira, precifique seu trabalho com justiça e assuma liderança com transparência ética.",
  },
  9: {
    why: "Sem o 9 no nome, pode haver dificuldade para encerrar ciclos, perdoar ou ampliar o olhar além do círculo imediato.",
    practice: "Pratique o desapego material e emocional e envolva-se em ações que beneficiem outras pessoas além do seu núcleo.",
  },
};

export const KARMIC_DEBT_DEEP: Record<number, { why: string; practice: string }> = {
  13: {
    why: "A Dívida Cármica 13 sinaliza tendência histórica à busca de atalhos ou à dispersão diante de tarefas que exigem esforço contínuo, gerando a sensação de ter que refazer caminhos.",
    practice: "A transmutação acontece pela disciplina gentil e pela constância: construir passo a passo, honrando cada etapa do processo sem desistir no meio.",
  },
  14: {
    why: "A Dívida Cármica 14 aponta aprendizados ligados ao uso excessivo ou desordenado da liberdade, seja por impulsividade, instabilidade ou fuga de compromissos.",
    practice: "Transmuta-se praticando moderação consciente, cumprindo a palavra empenhada e direcionando sua versatilidade para metas claras.",
  },
  16: {
    why: "A Dívida Cármica 16 indica que estruturas sustentadas apenas pelo ego, orgulho ou aparência tendem a passar por quebras súbitas para despertar humildade e verdade.",
    practice: "A transmutação pede autenticidade radical, abertura para aprender com quedas e construção de vínculos baseados em verdade, não em imagem.",
  },
  19: {
    why: "A Dívida Cármica 19 reflete um padrão de autossuficiência rígida ou uso do poder de forma isolada, dificultando pedir ajuda ou considerar o impacto nos outros.",
    practice: "Transmuta-se unindo autonomia com interdependência: liderar ouvindo, aceitar apoio e colocar sua força a serviço do bem comum.",
  },
};

export const TRIANGLE_SEQUENCE_DEEP: Record<number, { why: string; practice: string }> = {
  1: {
    why: "A repetição do 1 no Triângulo Invertido gera acúmulo de energia mental e hesitação na hora de dar o primeiro passo, oscilando entre querer controlar tudo e travar na dúvida.",
    practice: "Para transmutar no dia a dia, transforme planos em microações com prazo definido e evite adiar decisões simples.",
  },
  2: {
    why: "A sequência do 2 amplifica a sensibilidade às opiniões alheias, podendo gerar insegurança afetiva, medo de rejeição ou oscilação de humor.",
    practice: "Transmuta-se validando seus próprios sentimentos antes de buscar aprovação externa e estabelecendo limites claros com gentileza.",
  },
  3: {
    why: "A repetição do 3 indica excesso de estímulos verbais ou criativos sem canal único, levando à dispersão de projetos ou ruídos de comunicação.",
    practice: "Canalize uma ideia por vez até a entrega final e pratique falar de forma direta e objetiva.",
  },
  4: {
    why: "A sequência do 4 cria sensação de peso, rigidez ou lentidão burocrática, como se tudo exigisse esforço dobrado para sair do lugar.",
    practice: "Organize prioridades sem perfeccionismo excessivo e introduza pausas restauradoras para manter o fluxo criativo vivo.",
  },
  5: {
    why: "A repetição do 5 gera inquietação constante, impulsividade ou dificuldade de permanecer firme quando um projeto entra na fase rotineira.",
    practice: "Comprometa-se com ciclos curtos de execução e direcione sua necessidade de novidade para aprendizados construtivos.",
  },
  6: {
    why: "A sequência do 6 concentra excesso de cobrança familiar ou afetiva, fazendo você assumir problemas dos outros ou exigir perfeição nos vínculos.",
    practice: "Devolva a cada pessoa a responsabilidade por suas próprias escolhas e pratique o cuidado sem controle.",
  },
  7: {
    why: "A repetição do 7 acentua a ruminação mental, a desconfiança excessiva ou o recolhimento que dificulta parcerias.",
    practice: "Compartilhe suas reflexões com pessoas de confiança e teste suas hipóteses na prática em vez de ficar apenas analisando.",
  },
  8: {
    why: "A sequência do 8 sinaliza tensão recorrente com dinheiro, autoridade ou medo de assumir o próprio poder de realização.",
    practice: "Mantenha clareza absoluta em acordos financeiros e exerça sua autoridade com ética e serenidade.",
  },
  9: {
    why: "A repetição do 9 indica apego prolongado a situações, mágoas ou papéis que já cumpriram seu tempo, atrasando novos começos.",
    practice: "Pratique encerramentos conscientes, limpeza de pendências e abertura generosa para o novo ciclo que se aproxima.",
  },
};
