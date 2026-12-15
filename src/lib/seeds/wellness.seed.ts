import { getAdminDb } from "@/lib/firebase/admin";
import type { CatalogHerb, CatalogRitual } from "@/types";

export const CATALOG_HERBS_SEED: CatalogHerb[] = [
  // =========================================================================
  // ERVAS QUENTES (7) — Limpeza profunda, corte de densidade e ativação
  // =========================================================================
  {
    id: "arruda",
    name: "Arruda",
    scientificName: "Ruta graveolens",
    temperature: "quente",
    extractionMethod: "maceracao",
    rulingPlanet: "Marte",
    element: "Fogo",
    compatibleMoonPhases: [
      "lua_minguante",
      "quarto_minguante",
      "gibosa_minguante",
      "lua_nova",
    ],
    intentions: ["descarrego", "equilibrio"],
    partsUsed: "Ramos e folhas frescas",
    properties: [
      "Quebra de miasmas e inveja",
      "Corte de estagnação energética",
      "Proteção áurica imediata",
    ],
    preparationNote:
      "Macerar os ramos frescos em água fria ou morna até liberar o aroma intenso; não ferver para não volatilizar os óleos.",
    contraindications: {
      pregnant: true,
      hypertensive: false,
      photosensitive: true,
      toxicIfIngested: true,
      allergens: ["arruda", "rutaceae"],
    },
  },
  {
    id: "guine",
    name: "Guiné",
    scientificName: "Petiveria alliacea",
    temperature: "quente",
    extractionMethod: "maceracao",
    rulingPlanet: "Saturno",
    element: "Terra",
    compatibleMoonPhases: [
      "lua_minguante",
      "quarto_minguante",
      "lua_nova",
    ],
    intentions: ["descarrego"],
    partsUsed: "Folhas frescas",
    properties: [
      "Descarrego de cargas densas",
      "Aterramento e blindagem psíquica",
      "Dissolução de larvas astrais",
    ],
    preparationNote:
      "Quinar (macerar) as folhas frescas com as mãos em água em temperatura ambiente, coando antes de misturar à água do banho.",
    contraindications: {
      pregnant: true,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: true,
      allergens: ["guine"],
    },
  },
  {
    id: "espada_sao_jorge",
    name: "Espada-de-São-Jorge",
    scientificName: "Dracaena trifasciata",
    temperature: "quente",
    extractionMethod: "maceracao",
    rulingPlanet: "Marte",
    element: "Fogo",
    compatibleMoonPhases: [
      "lua_minguante",
      "quarto_minguante",
      "lua_nova",
      "quarto_crescente",
    ],
    intentions: ["descarrego"],
    partsUsed: "Folha fatiada fresca",
    properties: [
      "Escudo defensivo contra demandas",
      "Corte de vínculos parasitários",
      "Firmeza de propósito",
    ],
    preparationNote:
      "Cortar 1 folha em 7 pedaços e macerar em água fria por 20 minutos; coar bem as fibras antes do uso.",
    contraindications: {
      pregnant: true,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: true,
      allergens: ["espada-de-sao-jorge", "sansevieria"],
    },
  },
  {
    id: "aroeira",
    name: "Aroeira",
    scientificName: "Schinus terebinthifolia",
    temperature: "quente",
    extractionMethod: "decoccao",
    rulingPlanet: "Saturno",
    element: "Terra",
    compatibleMoonPhases: [
      "lua_minguante",
      "quarto_minguante",
      "gibosa_minguante",
    ],
    intentions: ["descarrego", "equilibrio"],
    partsUsed: "Cascas ou folhas fibrosas",
    properties: [
      "Limpeza profunda do campo áurico",
      "Adstringente físico e energético",
      "Ancoragem em momentos de crise",
    ],
    preparationNote:
      "Ferver as cascas ou folhas em água por 10 minutos (decocção) e deixar amornar antes de coar.",
    contraindications: {
      pregnant: true,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["aroeira", "pimenta-rosa", "anacardiaceae"],
    },
  },
  {
    id: "canela",
    name: "Canela em Pau",
    scientificName: "Cinnamomum verum",
    temperature: "quente",
    extractionMethod: "decoccao",
    rulingPlanet: "Sol",
    element: "Fogo",
    compatibleMoonPhases: [
      "lua_crescente",
      "quarto_crescente",
      "gibosa_crescente",
      "lua_cheia",
    ],
    intentions: ["prosperidade", "amor"],
    partsUsed: "Casca seca (paus)",
    properties: [
      "Aceleração de prosperidade e magnetismo",
      "Aquecimento do plexo solar",
      "Abertura de caminhos materiais",
    ],
    preparationNote:
      "Ferver 2 paus de canela por 8 a 10 minutos em fogo baixo para extrair os compostos aromáticos da casca.",
    contraindications: {
      pregnant: true,
      hypertensive: true,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["canela", "cinamaldeido"],
    },
  },
  {
    id: "cravo_da_india",
    name: "Cravo-da-Índia",
    scientificName: "Syzygium aromaticum",
    temperature: "quente",
    extractionMethod: "decoccao",
    rulingPlanet: "Júpiter",
    element: "Fogo",
    compatibleMoonPhases: [
      "lua_crescente",
      "quarto_crescente",
      "lua_cheia",
    ],
    intentions: ["prosperidade", "clareza"],
    partsUsed: "Botões florais secos",
    properties: [
      "Atração de abundância e foco",
      "Estímulo vital e coragem",
      "Transmutação de apatia",
    ],
    preparationNote:
      "Ferver 7 a 9 cravos por 5 a 7 minutos em fogo brando com a panela semi-tampada.",
    contraindications: {
      pregnant: true,
      hypertensive: true,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["cravo", "eugenol"],
    },
  },
  {
    id: "gengibre",
    name: "Gengibre",
    scientificName: "Zingiber officinale",
    temperature: "quente",
    extractionMethod: "decoccao",
    rulingPlanet: "Marte",
    element: "Fogo",
    compatibleMoonPhases: [
      "lua_nova",
      "lua_crescente",
      "quarto_crescente",
    ],
    intentions: ["prosperidade", "descarrego"],
    partsUsed: "Rizoma fresco fatiado",
    properties: [
      "Ignição de iniciativa e vigor",
      "Queima de letargia energética",
      "Impulso para novos ciclos",
    ],
    preparationNote:
      "Ferver 4 rodelas finas do rizoma por 10 minutos; utilizar sempre do pescoço para baixo.",
    contraindications: {
      pregnant: false,
      hypertensive: true,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["gengibre"],
    },
  },

  // =========================================================================
  // ERVAS MORNAS (7) — Equilíbrio, reestruturação, clareza e vitalidade
  // =========================================================================
  {
    id: "alecrim",
    name: "Alecrim",
    scientificName: "Salvia rosmarinus",
    temperature: "morna",
    extractionMethod: "infusao",
    rulingPlanet: "Sol",
    element: "Fogo",
    compatibleMoonPhases: [
      "lua_nova",
      "lua_crescente",
      "quarto_crescente",
      "gibosa_crescente",
      "lua_cheia",
      "gibosa_minguante",
      "quarto_minguante",
      "lua_minguante",
    ],
    intentions: ["equilibrio", "clareza", "prosperidade"],
    partsUsed: "Ramos e folhas",
    properties: [
      "Equilibrador universal de campo",
      "Clareza mental e alegria vital",
      "Reconstrução após descarregos",
    ],
    preparationNote:
      "Despejar água recém-fervida sobre os ramos e abafar por 10 minutos (infusão).",
    contraindications: {
      pregnant: true,
      hypertensive: true,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["alecrim", "lamiaceae"],
    },
  },
  {
    id: "manjericao",
    name: "Manjericão",
    scientificName: "Ocimum basilicum",
    temperature: "morna",
    extractionMethod: "infusao",
    rulingPlanet: "Júpiter",
    element: "Ar",
    compatibleMoonPhases: [
      "lua_nova",
      "lua_crescente",
      "quarto_crescente",
      "gibosa_crescente",
      "lua_cheia",
      "lua_minguante",
    ],
    intentions: ["equilibrio", "prosperidade", "clareza", "amor"],
    partsUsed: "Folhas frescas ou secas",
    properties: [
      "Harmonização áurica suave",
      "Abertura de caminhos prósperos",
      "Serenidade com vitalidade",
    ],
    preparationNote:
      "Infusão de 10 minutos em recipiente tampado; também pode ser macerado se estiver fresco.",
    contraindications: {
      pregnant: false,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["manjericao", "lamiaceae"],
    },
  },
  {
    id: "salvia",
    name: "Sálvia",
    scientificName: "Salvia officinalis",
    temperature: "morna",
    extractionMethod: "infusao",
    rulingPlanet: "Mercúrio",
    element: "Ar",
    compatibleMoonPhases: [
      "lua_minguante",
      "quarto_minguante",
      "gibosa_minguante",
      "lua_nova",
    ],
    intentions: ["clareza", "descarrego", "equilibrio"],
    partsUsed: "Folhas secas",
    properties: [
      "Purificação mental e discernimento",
      "Limpeza de pensamentos obsessivos",
      "Sabedoria e proteção sutil",
    ],
    preparationNote:
      "Infusão em água quente (não fervente) abafada por 10 minutos para preservar os terpenos.",
    contraindications: {
      pregnant: true,
      hypertensive: true,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["salvia", "lamiaceae"],
    },
  },
  {
    id: "louro",
    name: "Folha de Louro",
    scientificName: "Laurus nobilis",
    temperature: "morna",
    extractionMethod: "decoccao",
    rulingPlanet: "Sol",
    element: "Fogo",
    compatibleMoonPhases: [
      "lua_crescente",
      "quarto_crescente",
      "gibosa_crescente",
      "lua_cheia",
    ],
    intentions: ["prosperidade", "clareza"],
    partsUsed: "Folhas coriáceas secas",
    properties: [
      "Soberania, vitória e reconhecimento",
      "Foco em metas financeiras",
      "Lucidez nas decisões",
    ],
    preparationNote:
      "Ferver 5 a 7 folhas de louro por 5 minutos (decocção leve) e abafar mais 10 minutos.",
    contraindications: {
      pregnant: true,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["louro"],
    },
  },
  {
    id: "anis_estrelado",
    name: "Anis-Estrelado",
    scientificName: "Illicium verum",
    temperature: "morna",
    extractionMethod: "decoccao",
    rulingPlanet: "Mercúrio",
    element: "Ar",
    compatibleMoonPhases: [
      "lua_cheia",
      "gibosa_crescente",
      "lua_nova",
    ],
    intentions: ["clareza", "prosperidade", "amor"],
    partsUsed: "Frutos estrelados secos",
    properties: [
      "Despertar da intuição lúcida",
      "Atração de boas oportunidades",
      "Alinhamento espiritual",
    ],
    preparationNote:
      "Ferver 3 estrelas em água por 5 minutos com tampa e deixar repousar até amornar.",
    contraindications: {
      pregnant: true,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["anis", "anis-estrelado"],
    },
  },
  {
    id: "hibisco",
    name: "Hibisco",
    scientificName: "Hibiscus sabdariffa",
    temperature: "morna",
    extractionMethod: "infusao",
    rulingPlanet: "Vênus",
    element: "Água",
    compatibleMoonPhases: [
      "lua_cheia",
      "lua_crescente",
      "gibosa_crescente",
    ],
    intentions: ["amor", "prosperidade"],
    partsUsed: "Cálices florais secos",
    properties: [
      "Magnetismo afetivo e sensualidade",
      "Abertura do chakra cardíaco",
      "Vitalidade criativa",
    ],
    preparationNote:
      "Infusão em água quente por 10 minutos até liberar o tom rubi profundo.",
    contraindications: {
      pregnant: true,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["hibisco"],
    },
  },
  {
    id: "calendula",
    name: "Calêndula",
    scientificName: "Calendula officinalis",
    temperature: "morna",
    extractionMethod: "infusao",
    rulingPlanet: "Sol",
    element: "Fogo",
    compatibleMoonPhases: [
      "lua_nova",
      "lua_crescente",
      "lua_cheia",
      "quarto_crescente",
    ],
    intentions: ["equilibrio", "amor", "clareza"],
    partsUsed: "Flores secas",
    properties: [
      "Restauração suave do brilho pessoal",
      "Acolhimento emocional e autoestima",
      "Ação calmante para a pele",
    ],
    preparationNote:
      "Infusão delicada de 8 a 10 minutos em água quente; excelente para peles sensíveis.",
    contraindications: {
      pregnant: false,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["calendula", "asteraceae"],
    },
  },

  // =========================================================================
  // ERVAS FRIAS (6) — Acalmar, selar o campo, sono, amor e reconciliação
  // =========================================================================
  {
    id: "lavanda",
    name: "Lavanda (Alfazema)",
    scientificName: "Lavandula angustifolia",
    temperature: "fria",
    extractionMethod: "infusao",
    rulingPlanet: "Mercúrio",
    element: "Ar",
    compatibleMoonPhases: [
      "lua_nova",
      "lua_crescente",
      "quarto_crescente",
      "gibosa_crescente",
      "lua_cheia",
      "gibosa_minguante",
      "quarto_minguante",
      "lua_minguante",
    ],
    intentions: ["equilibrio", "sono", "clareza", "amor"],
    partsUsed: "Botões florais secos",
    properties: [
      "Selagem energética pós-limpeza",
      "Alívio de ansiedade e insônia",
      "Paz mental e harmonia",
    ],
    preparationNote:
      "Infusão em água quente (sem ferver as flores) tampada por 10 minutos.",
    contraindications: {
      pregnant: false,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["lavanda", "alfazema", "linalol"],
    },
  },
  {
    id: "camomila",
    name: "Camomila",
    scientificName: "Matricaria chamomilla",
    temperature: "fria",
    extractionMethod: "infusao",
    rulingPlanet: "Lua",
    element: "Água",
    compatibleMoonPhases: [
      "lua_cheia",
      "gibosa_minguante",
      "quarto_minguante",
      "lua_minguante",
      "lua_nova",
    ],
    intentions: ["sono", "equilibrio", "amor"],
    partsUsed: "Capítulos florais secos",
    properties: [
      "Descompressão do sistema nervoso",
      "Indução ao sono reparador",
      "Suavização de mágoas e irritabilidade",
    ],
    preparationNote:
      "Infusão abafada por 10 minutos em água quente, coando suavemente.",
    contraindications: {
      pregnant: false,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["camomila", "asteraceae"],
    },
  },
  {
    id: "rosa_branca",
    name: "Rosa Branca",
    scientificName: "Rosa × alba",
    temperature: "fria",
    extractionMethod: "infusao",
    rulingPlanet: "Vênus",
    element: "Água",
    compatibleMoonPhases: [
      "lua_cheia",
      "lua_crescente",
      "gibosa_crescente",
      "lua_nova",
    ],
    intentions: ["amor", "equilibrio", "sono"],
    partsUsed: "Pétalas frescas ou secas",
    properties: [
      "Amor próprio e perdão profundo",
      "Paz espiritual elevada",
      "Pode ser usada como fechamento suave",
    ],
    preparationNote:
      "Despejar água morna/quente (não fervente) sobre as pétalas e abafar por 10 minutos.",
    contraindications: {
      pregnant: false,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["rosa"],
    },
  },
  {
    id: "melissa",
    name: "Melissa (Erva-Cidreira)",
    scientificName: "Melissa officinalis",
    temperature: "fria",
    extractionMethod: "infusao",
    rulingPlanet: "Lua",
    element: "Água",
    compatibleMoonPhases: [
      "lua_minguante",
      "quarto_minguante",
      "lua_cheia",
      "lua_nova",
    ],
    intentions: ["sono", "equilibrio", "clareza"],
    partsUsed: "Folhas",
    properties: [
      "Silenciamento de ruído mental",
      "Acolhimento do coração cansado",
      "Sono profundo e sonhos lúcidos",
    ],
    preparationNote:
      "Infusão de 8 a 10 minutos em recipiente tampado para manter o aroma cítrico suave.",
    contraindications: {
      pregnant: false,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["melissa", "erva-cidreira", "lamiaceae"],
    },
  },
  {
    id: "hortela",
    name: "Hortelã",
    scientificName: "Mentha spicata",
    temperature: "fria",
    extractionMethod: "infusao",
    rulingPlanet: "Mercúrio",
    element: "Ar",
    compatibleMoonPhases: [
      "lua_crescente",
      "quarto_crescente",
      "lua_cheia",
      "lua_nova",
    ],
    intentions: ["clareza", "prosperidade", "equilibrio"],
    partsUsed: "Folhas frescas ou secas",
    properties: [
      "Refrescância mental imediata",
      "Desbloqueio de comunicação",
      "Alívio de peso nos ombros",
    ],
    preparationNote:
      "Infusão rápida de 7 minutos em água quente; não ferver para não perder o mentol.",
    contraindications: {
      pregnant: false,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["hortela", "menta", "lamiaceae"],
    },
  },
  {
    id: "boldo_oxala",
    name: "Tapete-de-Oxalá (Boldo)",
    scientificName: "Plectranthus barbatus",
    temperature: "fria",
    extractionMethod: "maceracao",
    rulingPlanet: "Lua",
    element: "Água",
    compatibleMoonPhases: [
      "lua_nova",
      "lua_cheia",
      "lua_minguante",
      "quarto_minguante",
    ],
    intentions: ["equilibrio", "sono", "descarrego"],
    partsUsed: "Folhas aveludadas frescas",
    properties: [
      "Pacificação do ori (cabeça) e aura",
      "Limpeza suave sem choque térmico",
      "Restauração após dias exaustivos",
    ],
    preparationNote:
      "Macerar 3 a 5 folhas frescas em água fria/morna com as mãos até a água esverdear.",
    contraindications: {
      pregnant: true,
      hypertensive: false,
      photosensitive: false,
      toxicIfIngested: false,
      allergens: ["boldo", "tapete-de-oxala"],
    },
  },
];

export const CATALOG_RITUALS_SEED: CatalogRitual[] = [
  // =========================================================================
  // PROSPERIDADE (5)
  // =========================================================================
  {
    id: "ritual_prosp_louro_solar",
    title: "Selo do Louro Solar",
    category: "prosperidade",
    durationMinutes: 7,
    moonPhases: ["lua_crescente", "quarto_crescente", "gibosa_crescente", "lua_cheia"],
    idealDays: [0, 4], // Domingo (Sol), Quinta (Júpiter)
    idealPlanets: ["Sol", "Júpiter"],
    materials: [
      "1 folha de louro seca",
      "1 caneta de tinta escura ou dourada",
      "1 moeda ou nota dobrada",
    ],
    summary:
      "Ancora uma meta financeira concreta com clareza solar e foco prático.",
    affirmation:
      "Minha ação é precisa, meu valor é reconhecido e a abundância circula com ordem.",
    minTier: "free",
    steps: [
      {
        order: 1,
        title: "Respiração de Aterramento",
        instruction:
          "Sente-se com a coluna ereta, inspire em 4 tempos e expire em 6 tempos, soltando a urgência.",
        durationSeconds: 90,
      },
      {
        order: 2,
        title: "Inscrição da Meta",
        instruction:
          "Escreva na folha de louro uma palavra-chave da sua meta material atual (ex: Contrato, Fluxo, Colheita).",
        durationSeconds: 120,
      },
      {
        order: 3,
        title: "Visualização Construtiva",
        instruction:
          "Segure a folha junto à moeda entre as mãos e visualize o próximo passo prático que você executará hoje.",
        durationSeconds: 120,
      },
      {
        order: 4,
        title: "Selagem na Carteira",
        instruction:
          "Guarde a folha de louro dentro da carteira ou agenda de trabalho e pronuncie a afirmação em voz firme.",
        durationSeconds: 90,
      },
    ],
  },
  {
    id: "ritual_prosp_canela_limiar",
    title: "Limiar da Canela e Abertura",
    category: "prosperidade",
    durationMinutes: 6,
    moonPhases: ["lua_nova", "lua_crescente", "quarto_crescente"],
    idealDays: [0, 3, 4],
    idealPlanets: ["Sol", "Mercúrio", "Júpiter"],
    materials: ["1 pitada de canela em pó", "Porta de entrada limpa"],
    summary:
      "Renova o fluxo de oportunidades no limiar da casa ou escritório.",
    affirmation:
      "Abro minhas portas para trocas justas, clareza nos negócios e prosperidade contínua.",
    minTier: "premium",
    steps: [
      {
        order: 1,
        title: "Limpeza do Limiar",
        instruction:
          "Fique diante da porta de entrada principal e respire profundamente três vezes, alinhando sua intenção.",
        durationSeconds: 90,
      },
      {
        order: 2,
        title: "Imantação da Canela",
        instruction:
          "Coloque uma pequena pitada de canela na palma da mão direita e aqueça-a friccionando suavemente.",
        durationSeconds: 90,
      },
      {
        order: 3,
        title: "Sopro de Entrada",
        instruction:
          "Sopre a canela de fora para dentro da casa, mentalizando portas abertas e circulação de recursos.",
        durationSeconds: 90,
      },
      {
        order: 4,
        title: "Compromisso de Ação",
        instruction:
          "Anote uma ação objetiva de trabalho ou estudo para concluir nas próximas 24 horas.",
        durationSeconds: 90,
      },
    ],
  },
  {
    id: "ritual_prosp_jupiter_mesa",
    title: "Alinhamento da Mesa Próspera",
    category: "prosperidade",
    durationMinutes: 10,
    moonPhases: ["lua_crescente", "gibosa_crescente", "lua_cheia"],
    idealDays: [4, 0],
    idealPlanets: ["Júpiter", "Sol"],
    materials: [
      "1 copo com água filtrada",
      "1 papel e caneta",
      "Espaço de trabalho organizado",
    ],
    summary:
      "Organiza a mente e o ambiente de trabalho sob a regência expansiva de Júpiter.",
    affirmation:
      "Organizo meu espaço com sabedoria e colho frutos proporcionais à minha dedicação.",
    minTier: "premium",
    steps: [
      {
        order: 1,
        title: "Desobstrução Física",
        instruction:
          "Retire papéis soltos e objetos desnecessários da sua mesa de trabalho.",
        durationSeconds: 180,
      },
      {
        order: 2,
        title: "Lista de Prioridades",
        instruction:
          "Escreva as 3 tarefas de maior retorno real para a sua semana.",
        durationSeconds: 180,
      },
      {
        order: 3,
        title: "Consagração da Água",
        instruction:
          "Coloque o copo d'água à direita da lista, mantendo foco silencioso na clareza das decisões.",
        durationSeconds: 120,
      },
      {
        order: 4,
        title: "Fechamento Ativo",
        instruction:
          "Beba um gole da água ao finalizar e declare em voz baixa a afirmação do ritual.",
        durationSeconds: 120,
      },
    ],
  },
  {
    id: "ritual_prosp_mercurio_fluxo",
    title: "Chave de Mercúrio para Negócios",
    category: "prosperidade",
    durationMinutes: 8,
    moonPhases: ["lua_nova", "lua_crescente", "quarto_crescente"],
    idealDays: [3, 4],
    idealPlanets: ["Mercúrio", "Júpiter"],
    materials: [
      "1 ramo de alecrim ou folha de hortelã",
      "Caderno de anotações",
    ],
    summary:
      "Destrava comunicação, vendas, propostas e acordos profissionais.",
    affirmation:
      "Minha palavra é clara, minhas propostas são justas e meus caminhos comerciais fluem.",
    minTier: "premium",
    steps: [
      {
        order: 1,
        title: "Estímulo Olfativo",
        instruction:
          "Macere levemente a folha entre os dedos e inspire o aroma por 6 ciclos respiratórios.",
        durationSeconds: 120,
      },
      {
        order: 2,
        title: "Roteiro de Comunicação",
        instruction:
          "Escreva em 3 frases curtas a proposta, conversa ou contato que você precisa destravar.",
        durationSeconds: 180,
      },
      {
        order: 3,
        title: "Ensaio Mental",
        instruction:
          "Leia em voz alta com postura calma e segura, ajustando o tom até soar natural.",
        durationSeconds: 120,
      },
      {
        order: 4,
        title: "Selo de Execução",
        instruction:
          "Feche o caderno com a folha dentro e defina o horário exato do envio ou contato.",
        durationSeconds: 60,
      },
    ],
  },
  {
    id: "ritual_prosp_graos_colheita",
    title: "Pote dos Três Grãos",
    category: "prosperidade",
    durationMinutes: 12,
    moonPhases: ["lua_cheia", "gibosa_crescente"],
    idealDays: [4, 5, 0],
    idealPlanets: ["Júpiter", "Vênus", "Sol"],
    materials: [
      "1 pequeno pote de vidro limpo",
      "1 colher de arroz cru, 1 de lentilha e 1 de milho ou feijão",
      "3 cravos-da-índia",
    ],
    summary:
      "Cria um ponto focal de gratidão e continuidade material para o lar.",
    affirmation:
      "O que semeio com constância se multiplica em sustento, paz e fartura.",
    minTier: "premium",
    steps: [
      {
        order: 1,
        title: "Silêncio e Gratidão",
        instruction:
          "Respire fundo e reconheça três recursos concretos que já sustentam sua vida hoje.",
        durationSeconds: 150,
      },
      {
        order: 2,
        title: "Camadas dos Grãos",
        instruction:
          "Disponha os grãos em camadas no vidro, dedicando cada camada ao sustento, trabalho e reserva.",
        durationSeconds: 240,
      },
      {
        order: 3,
        title: "Coroamento com Cravos",
        instruction:
          "Posicione os 3 cravos-da-índia no topo como selo de proteção dos ganhos.",
        durationSeconds: 150,
      },
      {
        order: 4,
        title: "Posição no Lar",
        instruction:
          "Coloque o pote na cozinha ou escritório e recite a afirmação com serenidade.",
        durationSeconds: 180,
      },
    ],
  },

  // =========================================================================
  // AUTOESTIMA (5)
  // =========================================================================
  {
    id: "ritual_auto_espelho_venus",
    title: "Espelho da Presença Venusiana",
    category: "autoestima",
    durationMinutes: 6,
    moonPhases: ["lua_cheia", "lua_crescente", "gibosa_crescente"],
    idealDays: [5, 0], // Sexta (Vênus), Domingo (Sol)
    idealPlanets: ["Vênus", "Sol"],
    materials: ["1 espelho", "1 copo com água", "Ambiente tranquilo"],
    summary:
      "Dissolve a autocrítica severa e restaura o reconhecimento da própria dignidade.",
    affirmation:
      "Eu me olho com verdade, respeito minha história e habito meu corpo com dignidade.",
    minTier: "free",
    steps: [
      {
        order: 1,
        title: "Postura de Presença",
        instruction:
          "Posicione-se diante do espelho, relaxe os ombros e destrave o maxilar respirando fundo.",
        durationSeconds: 90,
      },
      {
        order: 2,
        title: "Contato Visual sem Julgamento",
        instruction:
          "Olhe nos próprios olhos em silêncio por um minuto, observando sem criticar.",
        durationSeconds: 90,
      },
      {
        order: 3,
        title: "Reconhecimento em Voz Alta",
        instruction:
          "Nomeie três qualidades ou superações reais suas, falando de forma clara e pausada.",
        durationSeconds: 120,
      },
      {
        order: 4,
        title: "Selo da Água",
        instruction:
          "Pronuncie a afirmação final e beba a água devagar, integrando a sensação de calma.",
        durationSeconds: 60,
      },
    ],
  },
  {
    id: "ritual_auto_coroa_solar",
    title: "Respiração do Plexo Solar",
    category: "autoestima",
    durationMinutes: 8,
    moonPhases: ["lua_nova", "lua_crescente", "quarto_crescente", "lua_cheia"],
    idealDays: [0, 2],
    idealPlanets: ["Sol", "Marte"],
    materials: ["1 vela amarela ou branca (opcional)", "Tapete ou cadeira confortável"],
    summary:
      "Reacende a autoconfiança e a vitalidade pessoal antes de decisões importantes.",
    affirmation:
      "Minha luz interna é estável; ocupo meu lugar com coragem e serenidade.",
    minTier: "premium",
    steps: [
      {
        order: 1,
        title: "Mãos no Plexo",
        instruction:
          "Coloque as duas mãos sobre a região do estômago (plexo solar) e perceba o calor das palmas.",
        durationSeconds: 120,
      },
      {
        order: 2,
        title: "Respiração Dourada",
        instruction:
          "Inspire imaginando um ponto de luz dourada se expandindo no centro do peito e abdômen.",
        durationSeconds: 180,
      },
      {
        order: 3,
        title: "Ancoragem Corporal",
        instruction:
          "Fique de pé com os pés paralelos firmes no chão, sentindo a estabilidade da coluna.",
        durationSeconds: 120,
      },
      {
        order: 4,
        title: "Declaração de Valor",
        instruction:
          "Repita a afirmação três vezes com voz firme e respiração completa.",
        durationSeconds: 60,
      },
    ],
  },
  {
    id: "ritual_auto_agua_rosas",
    title: "Lavagem Suave de Pétalas",
    category: "autoestima",
    durationMinutes: 10,
    moonPhases: ["lua_cheia", "gibosa_crescente", "lua_minguante"],
    idealDays: [5, 1],
    idealPlanets: ["Vênus", "Lua"],
    materials: [
      "1 tigela com água morna",
      "Pétalas de rosa branca ou cor-de-rosa",
      "1 toalha macia",
    ],
    summary:
      "Acalma feridas emocionais e cultiva autocuidado gentil para mãos e rosto.",
    affirmation:
      "Trato a mim mesmo(a) com a mesma ternura que ofereço a quem amo.",
    minTier: "premium",
    steps: [
      {
        order: 1,
        title: "Preparo da Tigela",
        instruction:
          "Deposite as pétalas na água morna, observando a textura e o perfume suave.",
        durationSeconds: 120,
      },
      {
        order: 2,
        title: "Imersão das Mãos",
        instruction:
          "Mergulhe as mãos na água morna por dois minutos, soltando tensões acumuladas.",
        durationSeconds: 180,
      },
      {
        order: 3,
        title: "Toque no Rosto e Nuca",
        instruction:
          "Umedeça levemente as têmporas e a nuca com a água perfumada, respirando devagar.",
        durationSeconds: 180,
      },
      {
        order: 4,
        title: "Secagem Consciente",
        instruction:
          "Seque-se sem pressa com a toalha macia e pronuncie a afirmação.",
        durationSeconds: 120,
      },
    ],
  },
  {
    id: "ritual_auto_carta_perdao",
    title: "Carta de Liberação Lunar",
    category: "autoestima",
    durationMinutes: 12,
    moonPhases: ["lua_minguante", "quarto_minguante", "gibosa_minguante", "lua_nova"],
    idealDays: [1, 6],
    idealPlanets: ["Lua", "Saturno"],
    materials: ["2 folhas de papel", "Caneta", "1 recipiente refratário seguro (ou lixeira)"],
    summary:
      "Liberta culpas antigas e comparações para abrir espaço ao amor próprio.",
    affirmation:
      "Devolvo ao passado o que não me pertence mais e sigo leve no presente.",
    minTier: "premium",
    steps: [
      {
        order: 1,
        title: "Silêncio Preparatório",
        instruction:
          "Desligue notificações do celular e respire profundamente por um minuto.",
        durationSeconds: 120,
      },
      {
        order: 2,
        title: "Escrita de Desabafo",
        instruction:
          "Na primeira folha, escreva sem censura as cobranças ou culpas que deseja encerrar hoje.",
        durationSeconds: 300,
      },
      {
        order: 3,
        title: "Rasgar ou Transmutar",
        instruction:
          "Rasgue a primeira folha em pedaços pequenos (ou descarte com consciência de fim de ciclo).",
        durationSeconds: 120,
      },
      {
        order: 4,
        title: "Nova Promessa",
        instruction:
          "Na segunda folha, escreva um único cuidado concreto que terá consigo nesta semana.",
        durationSeconds: 180,
      },
    ],
  },
  {
    id: "ritual_auto_mel_lavanda",
    title: "Óleo de Pulso e Serenidade",
    category: "autoestima",
    durationMinutes: 5,
    moonPhases: ["lua_crescente", "lua_cheia", "lua_nova"],
    idealDays: [5, 3],
    idealPlanets: ["Vênus", "Mercúrio"],
    materials: [
      "1 gota de óleo essencial de lavanda diluído em óleo vegetal (ou hidratante neutro)",
    ],
    summary:
      "Prática rápida de 5 minutos para ancorar presença e calma olfativa.",
    affirmation:
      "Minha energia é doce, firme e centrada no meu próprio ritmo.",
    minTier: "premium",
    steps: [
      {
        order: 1,
        title: "Aplicação nos Pulsos",
        instruction:
          "Aplique uma gota da mistura nos punhos e atrás das orelhas sem esfregar com força.",
        durationSeconds: 60,
      },
      {
        order: 2,
        title: "Inalação Profunda",
        instruction:
          "Aproxime os punhos do rosto e faça 5 respirações lentas, sentindo o aroma.",
        durationSeconds: 120,
      },
      {
        order: 3,
        title: "Selo de Intenção",
        instruction:
          "Feche os olhos, repita a afirmação mentalmente e retome suas atividades com calma.",
        durationSeconds: 120,
      },
    ],
  },

  // =========================================================================
  // PROTEÇÃO ENERGÉTICA (5)
  // =========================================================================
  {
    id: "ritual_prot_copo_sal",
    title: "Sentinela de Água e Sal",
    category: "protecao",
    durationMinutes: 5,
    moonPhases: [
      "lua_minguante",
      "quarto_minguante",
      "gibosa_minguante",
      "lua_nova",
    ],
    idealDays: [6, 2], // Sábado (Saturno), Terça (Marte)
    idealPlanets: ["Saturno", "Marte"],
    materials: [
      "1 copo de vidro transparente",
      "Água filtrada",
      "1 colher de chá de sal grosso ou marinho",
    ],
    summary:
      "Absorve densidade ambiental próxima à porta de entrada ou mesa de trabalho.",
    affirmation:
      "Tudo o que entra no meu espaço passa pelo filtro da paz e da clareza.",
    minTier: "free",
    steps: [
      {
        order: 1,
        title: "Preparo do Filtro",
        instruction:
          "Encha o copo até três quartos com água e adicione o sal sem mexer excessivamente.",
        durationSeconds: 90,
      },
      {
        order: 2,
        title: "Consagração Silenciosa",
        instruction:
          "Segure as laterais do copo por um minuto, definindo que ele retém apenas o que for denso.",
        durationSeconds: 120,
      },
      {
        order: 3,
        title: "Posicionamento",
        instruction:
          "Posicione atrás da porta de entrada ou em um canto discreto do ambiente (descartar em água corrente após 7 dias).",
        durationSeconds: 90,
      },
    ],
  },
  {
    id: "ritual_prot_circulo_saturno",
    title: "Escudo dos Quatro Cantos",
    category: "protecao",
    durationMinutes: 10,
    moonPhases: ["lua_minguante", "quarto_minguante", "lua_nova"],
    idealDays: [6, 2],
    idealPlanets: ["Saturno", "Marte"],
    materials: ["Apenas presença e respiração (opcional: ramo de alecrim ou incenso suave)"],
    summary:
      "Fecha frestas energéticas do cômodo antes de dormir ou após visitas intensas.",
    affirmation:
      "Meus limites são claros; somente o que é íntegro e luminoso permanece aqui.",
    minTier: "premium",
    steps: [
      {
        order: 1,
        title: "Centro do Cômodo",
        instruction:
          "Fique de pé no centro do espaço, com os pés firmes e respiração lenta.",
        durationSeconds: 120,
      },
      {
        order: 2,
        title: "Caminhada pelos Cantos",
        instruction:
          "Visite cada um dos 4 cantos no sentido horário, tocando levemente a parede ou apontando com calma.",
        durationSeconds: 240,
      },
      {
        order: 3,
        title: "Fechamento da Porta",
        instruction:
          "Termine diante da porta principal do ambiente, visualizando uma linha dourada selando o limiar.",
        durationSeconds: 120,
      },
      {
        order: 4,
        title: "Selo Verbal",
        instruction:
          "Pronuncie a afirmação em voz calma e abra brevemente uma janela para ventilar, se possível.",
        durationSeconds: 120,
      },
    ],
  },
  {
    id: "ritual_prot_corte_marte",
    title: "Corte de Vínculos do Dia",
    category: "protecao",
    durationMinutes: 8,
    moonPhases: ["lua_minguante", "quarto_minguante", "gibosa_minguante"],
    idealDays: [2, 6],
    idealPlanets: ["Marte", "Saturno"],
    materials: ["1 copo com água", "Espaço silencioso ao final do dia"],
    summary:
      "Desconecta preocupações alheias e tensões absorvidas no trabalho ou transporte.",
    affirmation:
      "Devolvo a cada pessoa o que é seu e recolho minha própria energia com paz.",
    minTier: "premium",
    steps: [
      {
        order: 1,
        title: "Escaneamento Corporal",
        instruction:
          "Feche os olhos e observe onde há peso (ombros, nuca, peito), sem tentar forçar nada.",
        durationSeconds: 120,
      },
      {
        order: 2,
        title: "Gesto de Corte Limpo",
        instruction:
          "Com a mão direita aberta em lâmina vertical, faça três movimentos firmes diante do plexo solar.",
        durationSeconds: 120,
      },
      {
        order: 3,
        title: "Lavar as Mãos",
        instruction:
          "Lave as mãos e antebraços em água corrente fria por um minuto, visualizando o excesso indo embora.",
        durationSeconds: 120,
      },
      {
        order: 4,
        title: "Recolhimento",
        instruction:
          "Respire fundo, beba a água do copo e pronuncie a afirmação de encerramento.",
        durationSeconds: 120,
      },
    ],
  },
  {
    id: "ritual_prot_umbigo_firmeza",
    title: "Selo do Centro Vital",
    category: "protecao",
    durationMinutes: 5,
    moonPhases: [
      "lua_nova",
      "lua_crescente",
      "quarto_crescente",
      "lua_cheia",
      "lua_minguante",
    ],
    idealDays: [2, 0, 6],
    idealPlanets: ["Marte", "Sol", "Saturno"],
    materials: ["Apenas suas mãos (opcional: 1 esparadrapo ou cinto discreto)"],
    summary:
      "Proteção rápida antes de reuniões difíceis, hospitais ou lugares muito cheios.",
    affirmation:
      "Meu centro está guardado; permaneço lúcido(a), sereno(a) e protegido(a).",
    minTier: "premium",
    steps: [
      {
        order: 1,
        title: "Mão sobre o Umbigo",
        instruction:
          "Cubra o umbigo com a palma da mão esquerda e sobreponha a mão direita.",
        durationSeconds: 90,
      },
      {
        order: 2,
        title: "Respiração Blindada",
        instruction:
          "Faça 6 respirações profundas imaginando uma esfera azul-índigo envolvendo todo o tronco.",
        durationSeconds: 120,
      },
      {
        order: 3,
        title: "Prontidão",
        instruction:
          "Pronuncie a afirmação mentalmente e siga para o compromisso com postura tranquila.",
        durationSeconds: 90,
      },
    ],
  },
  {
    id: "ritual_prot_turmalina_sono",
    title: "Vela de Vigília e Descanso",
    category: "protecao",
    durationMinutes: 15,
    moonPhases: ["lua_minguante", "lua_nova", "lua_cheia"],
    idealDays: [1, 6],
    idealPlanets: ["Lua", "Saturno"],
    materials: [
      "1 vela branca ou lilás em suporte seguro",
      "1 copo d'água ao lado",
    ],
    summary:
      "Acalma o quarto antes de dormir e protege o campo onírico contra pesadelos.",
    affirmation:
      "Meu descanso é sagrado; durmo em segurança e acordo com a mente renovada.",
    minTier: "premium",
    steps: [
      {
        order: 1,
        title: "Preparação do Quarto",
        instruction:
          "Reduza as luzes artificiais, deixe o celular longe da cama e acenda a vela em local seguro.",
        durationSeconds: 180,
      },
      {
        order: 2,
        title: "Contemplação Silenciosa",
        instruction:
          "Observe a chama por três minutos sem pressa, soltando pendências do dia.",
        durationSeconds: 240,
      },
      {
        order: 3,
        title: "Entrega do Sono",
        instruction:
          "Recite a afirmação diante do copo d'água, confiando o descanso à serenidade noturna.",
        durationSeconds: 240,
      },
      {
        order: 4,
        title: "Apagar com Segurança",
        instruction:
          "Apague a vela com um abafador ou colher (sem soprar bruscamente) antes de se deitar.",
        durationSeconds: 240,
      },
    ],
  },
];

let seedPromise: Promise<void> | null = null;

/**
 * Verifica se as coleções `catalog_herbs` e `catalog_rituals` estão vazias no Firestore
 * e as popula automaticamente em batch na primeira chamada.
 */
export async function ensureWellnessCatalogsSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = (async () => {
    try {
      const adminDb = await getAdminDb();
      const [herbsSnap, ritualsSnap] = await Promise.all([
        adminDb.collection("catalog_herbs").limit(1).get(),
        adminDb.collection("catalog_rituals").limit(1).get(),
      ]);

      const needsHerbs = herbsSnap.empty;
      const needsRituals = ritualsSnap.empty;

      if (!needsHerbs && !needsRituals) {
        return;
      }

      const batch = adminDb.batch();

      if (needsHerbs) {
        for (const herb of CATALOG_HERBS_SEED) {
          const ref = adminDb.collection("catalog_herbs").doc(herb.id);
          batch.set(ref, herb);
        }
      }

      if (needsRituals) {
        for (const ritual of CATALOG_RITUALS_SEED) {
          const ref = adminDb.collection("catalog_rituals").doc(ritual.id);
          batch.set(ref, ritual);
        }
      }

      await batch.commit();
    } catch (error) {
      // Reseta a promise em caso de falha transitória para permitir nova tentativa
      seedPromise = null;
      throw error;
    }
  })();

  return seedPromise;
}
