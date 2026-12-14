import { randomInt } from "crypto";
import type {
  BuziosCastData,
  DrawnLenormandCard,
  DrawnRune,
  IChingCastData,
  IChingHexagram,
  IChingLine,
  LenormandCastData,
  OracleCastData,
  OracleSpreadType,
  OracleSystem,
  RunesCastData,
} from "@/types";

// ============================================================================
// 1. RUNAS — 24 ELDER FUTHARK
// ============================================================================

interface RuneDefinition {
  id: number;
  name: string;
  symbol: string;
  phonetic: string;
  aett: "Freyr" | "Hagal" | "Tyr";
  element: string;
  reversible: boolean;
  keywords: string[];
  lightMeaning: string;
  shadowMeaning: string;
}

const ELDER_FUTHARK: RuneDefinition[] = [
  {
    id: 1,
    name: "Fehu",
    symbol: "ᚠ",
    phonetic: "F",
    aett: "Freyr",
    element: "Fogo / Terra",
    reversible: true,
    keywords: ["Prosperidade", "Energia Vital", "Recompensa"],
    lightMeaning: "Fluxo abundante de recursos, colheita justa de esforços e energia vital circulando.",
    shadowMeaning: "Invertida: desperdício, ganância, bloqueio financeiro ou desgaste por apego material.",
  },
  {
    id: 2,
    name: "Uruz",
    symbol: "ᚢ",
    phonetic: "U",
    aett: "Freyr",
    element: "Terra",
    reversible: true,
    keywords: ["Força Bruta", "Saúde", "Coragem"],
    lightMeaning: "Vitalidade física, coragem primal e capacidade de moldar circunstâncias adversas.",
    shadowMeaning: "Invertida: baixa energia, teimosia cega ou força mal direcionada contra si mesmo.",
  },
  {
    id: 3,
    name: "Thurisaz",
    symbol: "ᚦ",
    phonetic: "Th",
    aett: "Freyr",
    element: "Fogo",
    reversible: true,
    keywords: ["Proteção", "Limiar", "Corte"],
    lightMeaning: "Defesa ativa, clareza para impor limites e ruptura necessária antes de avançar.",
    shadowMeaning: "Invertida: impulsividade destrutiva, imprudência ou recusa em enxergar um perigo claro.",
  },
  {
    id: 4,
    name: "Ansuz",
    symbol: "ᚨ",
    phonetic: "A",
    aett: "Freyr",
    element: "Ar",
    reversible: true,
    keywords: ["Sabedoria", "Comunicação", "Sinal"],
    lightMeaning: "Inspiração lúcida, conselho verdadeiro, diálogo esclarecedor e escuta espiritual.",
    shadowMeaning: "Invertida: ruído de comunicação, engano, palavras mal interpretadas ou conselho vazio.",
  },
  {
    id: 5,
    name: "Raidho",
    symbol: "ᚱ",
    phonetic: "R",
    aett: "Freyr",
    element: "Ar",
    reversible: true,
    keywords: ["Jornada", "Ritmo", "Direção"],
    lightMeaning: "Movimento ordenado, viagem ou mudança de rumo alinhada com a lei interna.",
    shadowMeaning: "Invertida: atraso de planos, desvio de rota, impasse burocrático ou pressa sem rumo.",
  },
  {
    id: 6,
    name: "Kenaz",
    symbol: "ᚲ",
    phonetic: "K",
    aett: "Freyr",
    element: "Fogo",
    reversible: true,
    keywords: ["Tocha", "Clareza", "Criação"],
    lightMeaning: "Lucidez repentina, domínio técnico, paixão criativa e revelação do que estava oculto.",
    shadowMeaning: "Invertida: perda de entusiasmo, confusão mental ou término de um ciclo afetivo/criativo.",
  },
  {
    id: 7,
    name: "Gebo",
    symbol: "ᚷ",
    phonetic: "G",
    aett: "Freyr",
    element: "Ar",
    reversible: false,
    keywords: ["Troca", "Aliança", "Reciprocidade"],
    lightMeaning: "Parceria equilibrada, dádiva mútua e acordos justos onde ambos ganham.",
    shadowMeaning: "Sombra (Runa simétrica): desequilíbrio entre dar e receber ou dependência em acordos.",
  },
  {
    id: 8,
    name: "Wunjo",
    symbol: "ᚹ",
    phonetic: "W",
    aett: "Freyr",
    element: "Terra",
    reversible: true,
    keywords: ["Alegria", "Harmonia", "Pertencimento"],
    lightMeaning: "Contentamento genuíno, celebração compartilhada e alinhamento com o próprio clã.",
    shadowMeaning: "Invertida: tristeza passageira, desconexão afetiva ou busca de prazer superficial.",
  },
  {
    id: 9,
    name: "Hagalaz",
    symbol: "ᚺ",
    phonetic: "H",
    aett: "Hagal",
    element: "Água / Gelo",
    reversible: false,
    keywords: ["Ruptura", "Granizo", "Purificação"],
    lightMeaning: "Evento externo inevitável que limpa estruturas frágeis para abrir espaço ao novo.",
    shadowMeaning: "Sombra (Runa simétrica): resistência ao inevitável, caos emocional ou choque brusco.",
  },
  {
    id: 10,
    name: "Nauthiz",
    symbol: "ᚾ",
    phonetic: "N",
    aett: "Hagal",
    element: "Fogo",
    reversible: false,
    keywords: ["Necessidade", "Fricção", "Resiliência"],
    lightMeaning: "Autodisciplina forjada na escassez; o atrito que acende a chama da superação.",
    shadowMeaning: "Sombra (Runa simétrica): carência, autossabotagem, medo de faltar ou estagnação.",
  },
  {
    id: 11,
    name: "Isa",
    symbol: "ᛁ",
    phonetic: "I",
    aett: "Hagal",
    element: "Gelo / Água",
    reversible: false,
    keywords: ["Pausa", "Silêncio", "Consolidação"],
    lightMeaning: "Suspensão estratégica para preservar energia, observar sem agir e ganhar clareza.",
    shadowMeaning: "Sombra (Runa simétrica): frieza afetiva, paralisia por medo ou teimosia imóvel.",
  },
  {
    id: 12,
    name: "Jera",
    symbol: "ᛃ",
    phonetic: "J",
    aett: "Hagal",
    element: "Terra",
    reversible: false,
    keywords: ["Colheita", "Ciclo", "Maturação"],
    lightMeaning: "Resultado natural e justo do que foi plantado no tempo certo; recompensa merecida.",
    shadowMeaning: "Sombra (Runa simétrica): impaciência com o ritmo natural ou colheita de sementes antigas.",
  },
  {
    id: 13,
    name: "Eihwaz",
    symbol: "ᛇ",
    phonetic: "Ei",
    aett: "Hagal",
    element: "Todos / Teixo",
    reversible: false,
    keywords: ["Eixo", "Resistência", "Transição"],
    lightMeaning: "Estabilidade profunda diante de mudanças radicais; conexão entre mundo visível e sutil.",
    shadowMeaning: "Sombra (Runa simétrica): medo da transformação, rigidez excessiva ou apego ao passado.",
  },
  {
    id: 14,
    name: "Perthro",
    symbol: "ᛈ",
    phonetic: "P",
    aett: "Hagal",
    element: "Água",
    reversible: true,
    keywords: ["Mistério", "Destino", "Sincronicidade"],
    lightMeaning: "Revelação de segredos, lance favorável do destino e intuição aguçada.",
    shadowMeaning: "Invertida: ilusão, aposta arriscada, segredo desconfortável ou descrença no próprio rumo.",
  },
  {
    id: 15,
    name: "Algiz",
    symbol: "ᛉ",
    phonetic: "Z",
    aett: "Hagal",
    element: "Ar",
    reversible: true,
    keywords: ["Escudo", "Amparo", "Vigilância"],
    lightMeaning: "Proteção espiritual ativa, instinto aguçado e conexão segura com forças superiores.",
    shadowMeaning: "Invertida: vulnerabilidade, guarda baixa ou ignorar alertas evidentes do ambiente.",
  },
  {
    id: 16,
    name: "Sowilo",
    symbol: "ᛊ",
    phonetic: "S",
    aett: "Hagal",
    element: "Fogo",
    reversible: false,
    keywords: ["Sol", "Vitória", "Vitalidade"],
    lightMeaning: "Clareza absoluta, sucesso, regeneração da confiança e força realizadora.",
    shadowMeaning: "Sombra (Runa simétrica): excesso de orgulho, exposição exagerada ou exaustão por hiperatividade.",
  },
  {
    id: 17,
    name: "Tiwaz",
    symbol: "ᛏ",
    phonetic: "T",
    aett: "Tyr",
    element: "Ar",
    reversible: true,
    keywords: ["Justiça", "Honra", "Liderança"],
    lightMeaning: "Retidão moral, vitória conquistada com integridade, foco estratégico e coragem.",
    shadowMeaning: "Invertida: falta de firmeza, injustiça sofrida ou causada, abandono de princípios.",
  },
  {
    id: 18,
    name: "Berkano",
    symbol: "ᛒ",
    phonetic: "B",
    aett: "Tyr",
    element: "Terra",
    reversible: true,
    keywords: ["Gestação", "Cuidado", "Renovação"],
    lightMeaning: "Nascimento de projetos ou vínculos, nutrição emocional, cura e crescimento orgânico.",
    shadowMeaning: "Invertida: estagnação familiar, excesso de proteção ou projeto que ainda não amadureceu.",
  },
  {
    id: 19,
    name: "Ehwaz",
    symbol: "ᛖ",
    phonetic: "E",
    aett: "Tyr",
    element: "Terra / Ar",
    reversible: true,
    keywords: ["Parceria", "Progresso", "Confiança"],
    lightMeaning: "Avanço coordenado em dupla, lealdade, mudança ágil e cooperação fluida.",
    shadowMeaning: "Invertida: descompasso com parceiros, inquietação ou pressa que quebra a sintonia.",
  },
  {
    id: 20,
    name: "Mannaz",
    symbol: "ᛗ",
    phonetic: "M",
    aett: "Tyr",
    element: "Ar",
    reversible: true,
    keywords: ["Humanidade", "Autoconhecimento", "Comunidade"],
    lightMeaning: "Inteligência social, apoio coletivo e compreensão madura do próprio papel no mundo.",
    shadowMeaning: "Invertida: isolamento, egoísmo, preconceito ou dificuldade em aceitar ajuda.",
  },
  {
    id: 21,
    name: "Laguz",
    symbol: "ᛚ",
    phonetic: "L",
    aett: "Tyr",
    element: "Água",
    reversible: true,
    keywords: ["Fluxo", "Intuição", "Profundidade"],
    lightMeaning: "Fluidez emocional, sensibilidade psíquica, sonhos reveladores e adaptação natural.",
    shadowMeaning: "Invertida: confusão emocional, evasão da realidade ou medo de mergulhar no problema.",
  },
  {
    id: 22,
    name: "Ingwaz",
    symbol: "ᛜ",
    phonetic: "Ng",
    aett: "Tyr",
    element: "Terra",
    reversible: false,
    keywords: ["Semente", "Conclusão", "Potencial"],
    lightMeaning: "Fechamento fértil de uma etapa, preservando a semente intacta para o próximo ciclo.",
    shadowMeaning: "Sombra (Runa simétrica): reter energia além da conta ou adiar o início do novo ciclo.",
  },
  {
    id: 23,
    name: "Dagaz",
    symbol: "ᛞ",
    phonetic: "D",
    aett: "Tyr",
    element: "Fogo / Ar",
    reversible: false,
    keywords: ["Aurora", "Despertar", "Virada"],
    lightMeaning: "Transição luminosa, síntese de opostos e mudança definitiva de patamar.",
    shadowMeaning: "Sombra (Runa simétrica): resistência em enxergar o novo dia por hábito com a penumbra.",
  },
  {
    id: 24,
    name: "Othala",
    symbol: "ᛟ",
    phonetic: "O",
    aett: "Tyr",
    element: "Terra",
    reversible: true,
    keywords: ["Legado", "Lar", "Ancestralidade"],
    lightMeaning: "Patrimônio sólido, raízes familiares, valores duradouros e senso de pertencimento.",
    shadowMeaning: "Invertida: apego a tradições limitantes, conflito por herança ou desenraizamento.",
  },
];

function sampleWithoutReplacement<T>(items: T[], count: number): T[] {
  const pool = [...items];
  const selected: T[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = randomInt(0, pool.length);
    selected.push(pool[idx]);
    pool.splice(idx, 1);
  }
  return selected;
}

export function castRunes(spreadType: OracleSpreadType): RunesCastData {
  const count = spreadType === "complete" ? 3 : 1;
  const positions =
    spreadType === "complete"
      ? ["Raiz / Passado", "Momento / Desafio", "Tendência / Conselho"]
      : ["Conselho Único"];

  const picked = sampleWithoutReplacement(ELDER_FUTHARK, count);
  const runes: DrawnRune[] = picked.map((def, idx) => {
    const isReversed = def.reversible ? randomInt(0, 2) === 1 : false;
    return {
      ...def,
      isReversed,
      position: positions[idx] ?? `Posição ${idx + 1}`,
    };
  });

  return {
    system: "runas",
    spreadType,
    runes,
  };
}

// ============================================================================
// 2. I CHING — 64 HEXAGRAMAS (MÉTODO DAS 3 MOEDAS)
// ============================================================================

const TRIGRAM_NAMES: Record<string, string> = {
  "111": "Qian (Céu)",
  "000": "Kun (Terra)",
  "100": "Zhen (Trovão)",
  "010": "Kan (Água)",
  "001": "Gen (Montanha)",
  "011": "Xun (Vento)",
  "101": "Li (Fogo)",
  "110": "Dui (Lago)",
};

interface HexagramMeta {
  number: number;
  name: string;
  pinyin: string;
  judgment: string;
  image: string;
  keywords: string[];
}

// Chave: `${lowerTrigramKey}-${upperTrigramKey}` (linhas 1-3 e linhas 4-6, de baixo para cima)
const HEXAGRAM_MAP: Record<string, HexagramMeta> = {
  "111-111": { number: 1, name: "O Criativo", pinyin: "Qián", judgment: "Sublime sucesso, perseverança favorável.", image: "O movimento do Céu é vigoroso; o sábio fortalece a si mesmo sem cessar.", keywords: ["Iniciativa", "Força", "Propósito"] },
  "000-000": { number: 2, name: "O Receptivo", pinyin: "Kūn", judgment: "Sucesso pela firmeza receptiva e acolhimento.", image: "A Terra sustenta todas as coisas; o sábio acolhe com amplitude.", keywords: ["Receptividade", "Nutrição", "Paciência"] },
  "100-010": { number: 3, name: "Dificuldade Inicial", pinyin: "Zhūn", judgment: "Grande progresso após organizar o caos inicial.", image: "Nuvens e trovão formam o início; o sábio ordena os fios.", keywords: ["Germinação", "Ordem", "Persistência"] },
  "010-001": { number: 4, name: "Inexperiência Juvenil", pinyin: "Méng", judgment: "Aprendizado através da humildade e busca sincera.", image: "Uma nascente brota sob a montanha; nutrir o caráter com retidão.", keywords: ["Aprendizado", "Humildade", "Disciplina"] },
  "111-010": { number: 5, name: "A Espera", pinyin: "Xū", judgment: "Sinceridade traz luz; aguardar o momento certo é força.", image: "Nuvens sobem ao céu; o sábio nutre-se e confia no tempo.", keywords: ["Paciência", "Confiança", "Timing"] },
  "010-111": { number: 6, name: "O Conflito", pinyin: "Sòng", judgment: "Cautela no meio do caminho; evitar extremos e buscar acordo.", image: "Céu e água seguem direções opostas; ponderar antes de agir.", keywords: ["Negociação", "Cautela", "Equilíbrio"] },
  "010-000": { number: 7, name: "O Exército", pinyin: "Shī", judgment: "Disciplina, liderança madura e foco coletivo trazem êxito.", image: "Água sob a terra; reunir forças sob propósito claro.", keywords: ["Disciplina", "Estratégia", "Liderança"] },
  "000-010": { number: 8, name: "Solidariedade", pinyin: "Bǐ", judgment: "União sincera ao redor de um centro íntegro traz boa fortuna.", image: "Água sobre a terra; estreitar laços e alianças.", keywords: ["União", "Aliança", "Pertencimento"] },
  "111-011": { number: 9, name: "O Poder do Pequeno", pinyin: "Xiǎo Chù", judgment: "Nuvens densas ainda sem chuva; avançar com ajustes sutis.", image: "O vento sopra sobre o céu; refinar detalhes externos.", keywords: ["Sutileza", "Acúmulo", "Ajuste"] },
  "110-111": { number: 10, name: "A Conduta", pinyin: "Lǚ", judgment: "Caminhar com respeito e precisão diante de forças maiores.", image: "Céu acima e lago abaixo; distinguir papéis com serenidade.", keywords: ["Prudência", "Etiqueta", "Coragem"] },
  "111-000": { number: 11, name: "Paz", pinyin: "Tài", judgment: "O pequeno parte, o grande chega; harmonia fértil.", image: "Céu e terra se comunicam; prosperidade e fluidez.", keywords: ["Harmonia", "Prosperidade", "Fluxo"] },
  "000-111": { number: 12, name: "Estagnação", pinyin: "Pǐ", judgment: "Momento fechado; preservar valores internos sem forçar.", image: "Céu e terra não se unem; recolher-se com integridade.", keywords: ["Recolhimento", "Integridade", "Pausa"] },
  "101-111": { number: 13, name: "Comunidade", pinyin: "Tóng Rén", judgment: "Cooperação ampla e transparente sob propósito comum.", image: "Fogo sob o céu; unir diferenças com clareza.", keywords: ["Fraternidade", "Propósito", "Abertura"] },
  "111-101": { number: 14, name: "Grande Posse", pinyin: "Dà Yǒu", judgment: "Abundância sustentada por generosidade e lucidez.", image: "Fogo no alto do céu; irradiar mérito e conter o mal.", keywords: ["Abundância", "Clareza", "Generosidade"] },
  "001-000": { number: 15, name: "Modéstia", pinyin: "Qiān", judgment: "A humildade abre todas as portas e leva ao término feliz.", image: "Montanha dentro da terra; nivelar excessos com simplicidade.", keywords: ["Humildade", "Equilíbrio", "Honra"] },
  "000-100": { number: 16, name: "Entusiasmo", pinyin: "Yù", judgment: "Inspiração mobiliza esforços quando há preparo concreto.", image: "Trovão irrompe da terra; celebrar com ritmo e medida.", keywords: ["Inspiração", "Movimento", "Preparo"] },
  "100-110": { number: 17, name: "O Seguir", pinyin: "Suí", judgment: "Adaptar-se ao tempo certo sem perder a retidão.", image: "Trovão no meio do lago; descansar quando o ciclo pede.", keywords: ["Adaptação", "Fluidez", "Discernimento"] },
  "011-001": { number: 18, name: "Trabalho no Deteriorado", pinyin: "Gǔ", judgment: "Reparar erros antigos exige firmeza e visão de três dias.", image: "Vento sob a montanha; renovar o que estagnou.", keywords: ["Reparo", "Renovação", "Coragem"] },
  "110-000": { number: 19, name: "Aproximação", pinyin: "Lín", judgment: "Avanço auspicioso; manter atenção aos ciclos de declínio.", image: "Terra acima do lago; ensinar e sustentar com constância.", keywords: ["Avanço", "Cuidado", "Oportunidade"] },
  "000-011": { number: 20, name: "Contemplação", pinyin: "Guān", judgment: "Observar com profundidade antes de julgar ou agir.", image: "Vento sopra sobre a terra; enxergar o panorama completo.", keywords: ["Visão", "Observação", "Exemplo"] },
  "100-101": { number: 21, name: "Morder Através", pinyin: "Shì Hé", judgment: "Superar obstáculos cortando o nó com justiça clara.", image: "Trovão e relâmpago; estabelecer clareza nas leis e acordos.", keywords: ["Decisão", "Justiça", "Desbloqueio"] },
  "101-001": { number: 22, name: "Graça", pinyin: "Bì", judgment: "Forma elegante ajuda assuntos menores; essência vem primeiro.", image: "Fogo ao pé da montanha; clareza estética sem vaidade.", keywords: ["Beleza", "Forma", "Harmonia"] },
  "000-001": { number: 23, name: "Desintegração", pinyin: "Bō", judgment: "Não é hora de avançar; deixar cair o que não se sustenta.", image: "Montanha sobre a terra; fortalecer as bases.", keywords: ["Desapego", "Prudência", "Base"] },
  "100-000": { number: 24, name: "O Retorno", pinyin: "Fù", judgment: "A luz retorna gradualmente após o ponto mais escuro.", image: "Trovão dentro da terra; proteger o impulso nascente.", keywords: ["Renascimento", "Ciclo", "Esperança"] },
  "100-111": { number: 25, name: "Inocência", pinyin: "Wú Wàng", judgment: "Agir sem segundas intenções e alinhado à natureza.", image: "Trovão sob o céu; espontaneidade guiada pela ética.", keywords: ["Autenticidade", "Retidão", "Presença"] },
  "111-001": { number: 26, name: "O Poder do Grande", pinyin: "Dà Chù", judgment: "Acumular sabedoria e força antes de grande realização.", image: "Céu dentro da montanha; estudar o passado para inovar.", keywords: ["Reserva", "Maestria", "Firmeza"] },
  "100-001": { number: 27, name: "Nutrição", pinyin: "Yí", judgment: "Cuidar do que entra pela boca e do que sai em palavras.", image: "Trovão sob a montanha; moderação no falar e no nutrir.", keywords: ["Cuidado", "Alimento", "Palavra"] },
  "011-110": { number: 28, name: "Preponderância do Grande", pinyin: "Dà Guò", judgment: "A viga está sobrecarregada; mover-se para aliviar a tensão.", image: "Lago acima das árvores; manter independência sem medo.", keywords: ["Pressão", "Coragem", "Transição"] },
  "010-010": { number: 29, name: "O Abismal", pinyin: "Kǎn", judgment: "Repetir o perigo com coração sincero leva à travessia.", image: "Água após água; fluir com constância e aprendizado.", keywords: ["Profundidade", "Coragem", "Fluidez"] },
  "101-101": { number: 30, name: "O Aderir (Fogo)", pinyin: "Lí", judgment: "Luminosidade depende de algo firme a que se apoiar.", image: "Brilho duplicado; iluminar o mundo com lucidez.", keywords: ["Lucidez", "Foco", "Consciência"] },
  "001-110": { number: 31, name: "Influência", pinyin: "Xián", judgment: "Atração mútua e receptividade silenciosa geram união.", image: "Lago sobre a montanha; acolher os outros sem preconceito.", keywords: ["Atração", "Sintonia", "Afeto"] },
  "011-100": { number: 32, name: "Duração", pinyin: "Héng", judgment: "Constância no essencial permite atravessar mudanças.", image: "Trovão e vento em sintonia; firmeza de propósito.", keywords: ["Constância", "Compromisso", "Raiz"] },
  "001-111": { number: 33, name: "Retirada", pinyin: "Dùn", judgment: "Recuar estrategicamente no momento certo é sabedoria.", image: "Montanha sob o céu; manter distância digna do desgaste.", keywords: ["Estratégia", "Recuo", "Dignidade"] },
  "111-100": { number: 34, name: "O Poder do Grande Impulso", pinyin: "Dà Zhuàng", judgment: "Força abundante exige ética para não virar excesso.", image: "Trovão no alto do céu; agir apenas no que é justo.", keywords: ["Vigor", "Autodomínio", "Ética"] },
  "000-101": { number: 35, name: "Progresso", pinyin: "Jìn", judgment: "Reconhecimento e avanço claro como o sol nascendo.", image: "Sol nasce sobre a terra; expressar virtude com clareza.", keywords: ["Reconhecimento", "Ascensão", "Clareza"] },
  "101-000": { number: 36, name: "Escurecimento da Luz", pinyin: "Míng Yí", judgment: "Em ambiente adverso, ocultar o brilho sem perder a verdade.", image: "Luz dentro da terra; perseverar com discrição.", keywords: ["Discrição", "Resiliência", "Proteção"] },
  "101-011": { number: 37, name: "A Família", pinyin: "Jiā Rén", judgment: "Ordem interna e responsabilidade afetiva sustentam o lar.", image: "Vento sai do fogo; palavras verdadeiras e atos coerentes.", keywords: ["Lar", "Responsabilidade", "Coerência"] },
  "110-101": { number: 38, name: "Oposição", pinyin: "Kuí", judgment: "Em meio às diferenças, cuidar de pequenas tarefas com êxito.", image: "Fogo acima, lago abaixo; preservar individualidade na união.", keywords: ["Diferença", "Diplomacia", "Foco"] },
  "001-010": { number: 39, name: "Obstrução", pinyin: "Jiǎn", judgment: "Diante do obstáculo, voltar-se para dentro e buscar aliados.", image: "Água sobre a montanha; cultivar o próprio caráter.", keywords: ["Reflexão", "Apoio", "Superação"] },
  "010-100": { number: 40, name: "Liberação", pinyin: "Xiè", judgment: "A tensão se dissolve; perdoar e agir com rapidez no essencial.", image: "Trovão e chuva purificam o ar; liberar mágoas.", keywords: ["Alívio", "Perdão", "Agilidade"] },
  "110-001": { number: 41, name: "Diminuição", pinyin: "Sǔn", judgment: "Simplificar excessos com sinceridade traz confiança e ganho.", image: "Lago ao pé da montanha; conter impulsos e simplificar.", keywords: ["Simplicidade", "Desapego", "Sinceridade"] },
  "100-011": { number: 42, name: "Aumento", pinyin: "Yì", judgment: "Ventos favoráveis; agir com generosidade para multiplicar.", image: "Vento e trovão se reforçam; adotar o bem e corrigir falhas.", keywords: ["Expansão", "Generosidade", "Coragem"] },
  "111-110": { number: 43, name: "Irrupção", pinyin: "Guài", judgment: "Anunciar a verdade com firmeza, evitando força bruta.", image: "Lago sobe ao céu; distribuir recursos e falar claro.", keywords: ["Resolução", "Verdade", "Firmeza"] },
  "011-111": { number: 44, name: "Vir ao Encontro", pinyin: "Gòu", judgment: "Cautela com influências sedutoras que desviam do centro.", image: "Vento sob o céu; discernir encontros e manter limites.", keywords: ["Encontro", "Discernimento", "Limites"] },
  "000-110": { number: 45, name: "Reunião", pinyin: "Cuì", judgment: "Congregar pessoas e recursos com liderança clara e preparo.", image: "Lago sobre a terra; prevenir imprevistos em grupo.", keywords: ["Comunidade", "Convergência", "Preparo"] },
  "011-000": { number: 46, name: "Ascensão", pinyin: "Shēng", judgment: "Crescimento constante, passo a passo, com apoio sábio.", image: "Madeira cresce na terra; acumular pequenas vitórias.", keywords: ["Crescimento", "Constância", "Esforço"] },
  "010-110": { number: 47, name: "Opressão / Exaustão", pinyin: "Kùn", judgment: "Palavras não bastam; manter a dignidade silenciosa na prova.", image: "Lago sem água; preservar a fé interior até a saída.", keywords: ["Prova", "Firmeza", "Silêncio"] },
  "011-010": { number: 48, name: "O Poço", pinyin: "Jǐng", judgment: "A fonte é inesgotável, mas exige cuidado com a corda e o balde.", image: "Água sobre madeira; nutrir a base comunitária e vital.", keywords: ["Fonte", "Profundidade", "Manutenção"] },
  "101-110": { number: 49, name: "Revolução", pinyin: "Gé", judgment: "Mudança profunda apenas quando o tempo estiver maduro.", image: "Fogo no lago; transformar ciclos com clareza e método.", keywords: ["Transformação", "Renovação", "Timing"] },
  "011-101": { number: 50, name: "O Caldeirão", pinyin: "Dǐng", judgment: "Alquimia que refina o novo e nutre o que tem valor.", image: "Fogo sobre madeira; alinhar destino e propósito.", keywords: ["Alquimia", "Consolidação", "Nobreza"] },
  "100-100": { number: 51, name: "O Incitar (Trovão)", pinyin: "Zhèn", judgment: "O susto inicial desperta atenção; manter a calma no centro.", image: "Trovão repetido; rever atitudes com lucidez.", keywords: ["Despertar", "Coragem", "Presença"] },
  "001-001": { number: 52, name: "Manter-se Quieto", pinyin: "Gèn", judgment: "Aquietar a mente e o corpo no momento presente.", image: "Montanhas unidas; parar onde é devido sem apego.", keywords: ["Quietude", "Meditação", "Foco"] },
  "001-011": { number: 53, name: "Desenvolvimento Gradual", pinyin: "Jiàn", judgment: "Progresso orgânico, sólido e duradouro como árvore na montanha.", image: "Árvore sobre a montanha; cultivar virtude com calma.", keywords: ["Maturação", "Ritmo", "Estabilidade"] },
  "110-100": { number: 54, name: "A Jovem que Casa", pinyin: "Guī Mèi", judgment: "Reconhecer os limites da posição atual antes de agir.", image: "Trovão sobre o lago; olhar o longo prazo além do impulso.", keywords: ["Limites", "Consciência", "Paciência"] },
  "101-100": { number: 55, name: "Abundância", pinyin: "Fēng", judgment: "Plenitude luminosa; aproveitar o auge sem temer o declínio.", image: "Trovão e relâmpago juntos; decidir com clareza e justiça.", keywords: ["Plenitude", "Brilho", "Decisão"] },
  "001-101": { number: 56, name: "O Viajante", pinyin: "Lǚ", judgment: "Em território novo, humildade e cautela garantem passagem.", image: "Fogo sobre a montanha; não criar raízes onde é passagem.", keywords: ["Jornada", "Desapego", "Prudência"] },
  "011-011": { number: 57, name: "O Suave (Vento)", pinyin: "Xùn", judgment: "Influência persistente e gentil penetra onde a força falha.", image: "Ventos sucessivos; reiterar propósitos com clareza.", keywords: ["Persistência", "Sutileza", "Diálogo"] },
  "110-110": { number: 58, name: "O Alegre (Lago)", pinyin: "Duì", judgment: "Troca franca e alegria compartilhada fortalecem o caminho.", image: "Lagos ligados; aprender e dialogar com amigos.", keywords: ["Alegria", "Troca", "Clareza"] },
  "010-011": { number: 59, name: "Dispersão", pinyin: "Huàn", judgment: "Dissolver bloqueios rígidos e egoísmos para reunir forças.", image: "Vento sobre a água; abrir espaço para reconciliação.", keywords: ["Dissolução", "Fluxo", "Reconciliação"] },
  "110-010": { number: 60, name: "Limitação", pinyin: "Jié", judgment: "Medidas claras trazem liberdade; limites amargos não duram.", image: "Água sobre o lago; definir regras justas e sustentáveis.", keywords: ["Medida", "Ordem", "Sustentabilidade"] },
  "110-011": { number: 61, name: "Verdade Interior", pinyin: "Zhōng Fú", judgment: "Sinceridade profunda atravessa barreiras e gera confiança.", image: "Vento sobre o lago; coração aberto e livre de preconceitos.", keywords: ["Sinceridade", "Confiança", "Verdade"] },
  "001-100": { number: 62, name: "Preponderância do Pequeno", pinyin: "Xiǎo Guò", judgment: "Voar baixo e cuidar dos detalhes; evitar grandes ambições agora.", image: "Trovão sobre a montanha; humildade e atenção minuciosa.", keywords: ["Detalhes", "Prudência", "Moderação"] },
  "101-010": { number: 63, name: "Após a Conclusão", pinyin: "Jì Jì", judgment: "Ordem alcançada; manter vigilância para não relaxar demais.", image: "Água sobre o fogo; prevenir desordens futuras.", keywords: ["Conclusão", "Vigilância", "Equilíbrio"] },
  "010-101": { number: 64, name: "Antes da Conclusão", pinyin: "Wèi Jì", judgment: "Quase lá; atravessar o último trecho com cuidado redobrado.", image: "Fogo sobre a água; organizar cada etapa até o fim.", keywords: ["Transição", "Cuidado", "Potencial"] },
};

function buildHexagramFromBits(bits: (0 | 1)[]): IChingHexagram {
  const lowerKey = `${bits[0]}${bits[1]}${bits[2]}`;
  const upperKey = `${bits[3]}${bits[4]}${bits[5]}`;
  const meta = HEXAGRAM_MAP[`${lowerKey}-${upperKey}`];

  if (!meta) {
    throw new Error(`Hexagrama inválido para trigramas ${lowerKey}-${upperKey}`);
  }

  return {
    number: meta.number,
    name: meta.name,
    pinyin: meta.pinyin,
    unicode: String.fromCodePoint(0x4dc0 + meta.number - 1),
    lowerTrigram: TRIGRAM_NAMES[lowerKey] ?? lowerKey,
    upperTrigram: TRIGRAM_NAMES[upperKey] ?? upperKey,
    judgment: meta.judgment,
    image: meta.image,
    keywords: meta.keywords,
  };
}

export function castIChing(spreadType: OracleSpreadType): IChingCastData {
  // Método das 3 moedas lançadas 6 vezes (de baixo para cima: linha 1 .. linha 6)
  // Cada moeda: 0 = Coroa (valor 2, Yin), 1 = Cara (valor 3, Yang)
  // Soma: 6 (1/8 Yin mutante), 7 (3/8 Yang fixa), 8 (3/8 Yin fixa), 9 (1/8 Yang mutante)
  const lines: IChingLine[] = [];

  for (let pos = 1; pos <= 6; pos++) {
    const c1 = randomInt(0, 2) as 0 | 1;
    const c2 = randomInt(0, 2) as 0 | 1;
    const c3 = randomInt(0, 2) as 0 | 1;
    const value = (c1 + 2 + (c2 + 2) + (c3 + 2)) as 6 | 7 | 8 | 9;
    const isYang = value === 7 || value === 9;
    const isChanging = value === 6 || value === 9;

    lines.push({
      position: pos,
      coins: [c1, c2, c3],
      value,
      isYang,
      isChanging,
    });
  }

  const primaryBits = lines.map((l) => (l.isYang ? 1 : 0)) as (0 | 1)[];
  const primaryHexagram = buildHexagramFromBits(primaryBits);

  const changingLines = lines
    .filter((l) => l.isChanging)
    .map((l) => l.position);

  let derivedHexagram: IChingHexagram | null = null;
  if (spreadType === "complete" && changingLines.length > 0) {
    const derivedBits = lines.map((l) => {
      if (l.value === 6) return 1; // Yin mutante vira Yang
      if (l.value === 9) return 0; // Yang mutante vira Yin
      return l.isYang ? 1 : 0;
    }) as (0 | 1)[];
    derivedHexagram = buildHexagramFromBits(derivedBits);
  }

  return {
    system: "iching",
    spreadType,
    lines,
    changingLines: spreadType === "complete" ? changingLines : [],
    primaryHexagram,
    derivedHexagram,
  };
}

// ============================================================================
// 3. BARALHO CIGANO — 36 LENORMAND
// ============================================================================

interface LenormandDefinition {
  number: number;
  name: string;
  suit: string;
  polarity: "Positiva" | "Neutra" | "Desafiadora";
  keywords: string[];
  meaning: string;
}

const LENORMAND_CARDS: LenormandDefinition[] = [
  { number: 1, name: "O Cavaleiro", suit: "9 de Copas", polarity: "Positiva", keywords: ["Notícias", "Movimento", "Chegada"], meaning: "Mensagens rápidas, visitas, novidades em trânsito e impulso imediato." },
  { number: 2, name: "O Trevo", suit: "6 de Ouros", polarity: "Positiva", keywords: ["Sorte Breve", "Leveza", "Oportunidade"], meaning: "Pequena sorte oportuna, alívio rápido de tensões e janela favorável." },
  { number: 3, name: "O Navio", suit: "10 de Espadas", polarity: "Neutra", keywords: ["Viagem", "Distância", "Comércio"], meaning: "Deslocamentos, expansão de horizontes, saudade ou negócios à distância." },
  { number: 4, name: "A Casa", suit: "Rei de Copas", polarity: "Positiva", keywords: ["Lar", "Estabilidade", "Família"], meaning: "Segurança doméstica, raízes, estrutura sólida e acolhimento." },
  { number: 5, name: "A Árvore", suit: "7 de Copas", polarity: "Positiva", keywords: ["Saúde", "Raízes", "Crescimento Lento"], meaning: "Vitalidade, processos orgânicos de longo prazo e ancestralidade." },
  { number: 6, name: "As Nuvens", suit: "Rei de Paus", polarity: "Desafiadora", keywords: ["Confusão", "Dúvida", "Neblina"], meaning: "Incerteza temporária, pensamentos turvos e necessidade de clareza." },
  { number: 7, name: "A Serpente", suit: "Dama de Paus", polarity: "Desafiadora", keywords: ["Astúcia", "Desvio", "Sedução"], meaning: "Caminhos tortuosos, inveja, inteligência estratégica ou alerta de engano." },
  { number: 8, name: "O Caixão", suit: "9 de Ouros", polarity: "Desafiadora", keywords: ["Fim de Ciclo", "Luto", "Transformação"], meaning: "Encerramento definitivo necessário para que algo novo possa nascer." },
  { number: 9, name: "O Buquê", suit: "Dama de Espadas", polarity: "Positiva", keywords: ["Presente", "Beleza", "Gratidão"], meaning: "Convites agradáveis, reconhecimento, harmonia social e encanto." },
  { number: 10, name: "A Foice", suit: "Valete de Ouros", polarity: "Desafiadora", keywords: ["Corte", "Decisão Súbita", "Colheita"], meaning: "Ruptura rápida, decisão cirúrgica ou separação imediata do que não serve." },
  { number: 11, name: "O Chicote", suit: "Valete de Paus", polarity: "Desafiadora", keywords: ["Repetição", "Conflito", "Disciplina"], meaning: "Discussões recorrentes, autocrítica ou energia intensa mal canalizada." },
  { number: 12, name: "Os Pássaros", suit: "7 de Ouros", polarity: "Neutra", keywords: ["Conversas", "Agitação", "Dupla"], meaning: "Telefonemas, troca de ideias, ansiedade leve ou parceria cotidiana." },
  { number: 13, name: "A Criança", suit: "Valete de Espadas", polarity: "Positiva", keywords: ["Início", "Pureza", "Novidade"], meaning: "Começo fresco, ingenuidade, projeto pequeno em fase inicial." },
  { number: 14, name: "A Raposa", suit: "9 de Paus", polarity: "Desafiadora", keywords: ["Cautela", "Trabalho", "Estratégia"], meaning: "Desconfiança saudável, inteligência prática no trabalho ou armadilha sutil." },
  { number: 15, name: "O Urso", suit: "10 de Paus", polarity: "Neutra", keywords: ["Força", "Autoridade", "Posse"], meaning: "Poder protetor, chefe ou figura forte, finanças ou ciúmes possessivos." },
  { number: 16, name: "A Estrela", suit: "6 de Copas", polarity: "Positiva", keywords: ["Guia", "Inspiração", "Esperança"], meaning: "Proteção espiritual, clareza de propósito, sonhos alinhados e êxito." },
  { number: 17, name: "A Cegonha", suit: "Dama de Copas", polarity: "Positiva", keywords: ["Mudança", "Renovação", "Progresso"], meaning: "Transição positiva de fase, mudança de casa/rotina ou melhoria." },
  { number: 18, name: "O Cachorro", suit: "10 de Copas", polarity: "Positiva", keywords: ["Lealdade", "Amizade", "Confiança"], meaning: "Apoio fiel, companheirismo verdadeiro e proteção de aliados." },
  { number: 19, name: "A Torre", suit: "6 de Espadas", polarity: "Neutra", keywords: ["Isolamento", "Instituição", "Visão Alta"], meaning: "Solidão reflexiva, órgãos públicos, carreira ou necessidade de limites." },
  { number: 20, name: "O Jardim", suit: "8 de Espadas", polarity: "Positiva", keywords: ["Público", "Rede Social", "Encontro"], meaning: "Vida social ativa, eventos, visibilidade pública e contatos." },
  { number: 21, name: "A Montanha", suit: "8 de Paus", polarity: "Desafiadora", keywords: ["Obstáculo", "Atraso", "Firmeza"], meaning: "Bloqueio sólido que exige paciência, contorno estratégico ou esforço extra." },
  { number: 22, name: "Os Caminhos", suit: "Dama de Ouros", polarity: "Neutra", keywords: ["Escolha", "Bifurcação", "Livre-Arbítrio"], meaning: "Decisão entre duas ou mais opções; autonomia para escolher a rota." },
  { number: 23, name: "Os Ratos", suit: "7 de Paus", polarity: "Desafiadora", keywords: ["Desgaste", "Perda", "Estresse"], meaning: "Dreno de energia, pequenos prejuízos, ansiedade ou roubo de tempo." },
  { number: 24, name: "O Coração", suit: "Valete de Copas", polarity: "Positiva", keywords: ["Amor", "Afeto", "Paixão"], meaning: "Sentimentos genuínos, entrega afetiva, generosidade e entusiasmo." },
  { number: 25, name: "O Anel", suit: "Ás de Paus", polarity: "Positiva", keywords: ["Contrato", "Compromisso", "Ciclo"], meaning: "Acordo firmado, aliança duradoura, sociedade ou vínculo formal." },
  { number: 26, name: "Os Livros", suit: "10 de Ouros", polarity: "Neutra", keywords: ["Segredo", "Estudo", "Conhecimento"], meaning: "Algo ainda oculto, pesquisa aprofundada, documentos ou sabedoria." },
  { number: 27, name: "A Carta", suit: "7 de Espadas", polarity: "Neutra", keywords: ["Documento", "Mensagem", "Registro"], meaning: "E-mail, contrato escrito, notícia oficial ou comunicação formal." },
  { number: 28, name: "O Homem", suit: "Ás de Copas", polarity: "Neutra", keywords: ["Princípio Ativo", "Consulente", "Ação"], meaning: "Representa figura masculina central ou energia de iniciativa direta." },
  { number: 29, name: "A Mulher", suit: "Ás de Espadas", polarity: "Neutra", keywords: ["Princípio Receptivo", "Consulente", "Intuição"], meaning: "Representa figura feminina central ou energia de percepção e síntese." },
  { number: 30, name: "Os Lírios", suit: "Rei de Espadas", polarity: "Positiva", keywords: ["Paz", "Maturidade", "Virtude"], meaning: "Serenidade, sabedoria de vida, ética e harmonia duradoura." },
  { number: 31, name: "O Sol", suit: "Ás de Ouros", polarity: "Positiva", keywords: ["Sucesso", "Verdade", "Vitalidade"], meaning: "Triunfo claro, energia radiante, clareza total e realização." },
  { number: 32, name: "A Lua", suit: "8 de Copas", polarity: "Neutra", keywords: ["Intuição", "Reconhecimento", "Emoção"], meaning: "Ciclos emocionais, imaginação criativa, honra ou reflexo inconsciente." },
  { number: 33, name: "A Chave", suit: "8 de Ouros", polarity: "Positiva", keywords: ["Solução", "Abertura", "Certeza"], meaning: "Resposta exata, destravamento de impasse e acesso garantido." },
  { number: 34, name: "Os Peixes", suit: "Rei de Ouros", polarity: "Positiva", keywords: ["Finanças", "Fluxo", "Abundância"], meaning: "Dinheiro em circulação, independência material e multiplicação." },
  { number: 35, name: "A Âncora", suit: "9 de Espadas", polarity: "Positiva", keywords: ["Segurança", "Trabalho", "Estabilidade"], meaning: "Firmeza no porto seguro, constância profissional e perseverança." },
  { number: 36, name: "A Cruz", suit: "6 de Paus", polarity: "Desafiadora", keywords: ["Provação", "Destino", "Fé"], meaning: "Responsabilidade cármica, peso que amadurece e vitória após prova." },
];

function reduceLenormandSum(sum: number): number {
  let current = sum;
  while (current > 36) {
    current = String(current)
      .split("")
      .reduce((acc, d) => acc + Number(d), 0);
  }
  return current === 0 ? 36 : current;
}

export function castLenormand(spreadType: OracleSpreadType): LenormandCastData {
  const count = spreadType === "complete" ? 3 : 1;
  const roles =
    spreadType === "complete"
      ? ["Sujeito / Tema", "Verbo / Ação", "Adjetivo / Resultado"]
      : ["Mensagem Central"];

  const picked = sampleWithoutReplacement(LENORMAND_CARDS, count);
  const cards: DrawnLenormandCard[] = picked.map((def, idx) => ({
    ...def,
    role: roles[idx] ?? `Posição ${idx + 1}`,
  }));

  let hiddenCard: DrawnLenormandCard | null = null;
  let hiddenSumRaw: number | null = null;

  if (spreadType === "complete") {
    hiddenSumRaw = cards.reduce((acc, c) => acc + c.number, 0);
    const hiddenNumber = reduceLenormandSum(hiddenSumRaw);
    const found =
      LENORMAND_CARDS.find((c) => c.number === hiddenNumber) ?? LENORMAND_CARDS[0];
    hiddenCard = {
      ...found,
      role: "Carta Oculta (Síntese Matemática)",
    };
  }

  return {
    system: "baralho_cigano",
    spreadType,
    cards,
    hiddenCard,
    hiddenSumRaw,
  };
}

// ============================================================================
// 4. JOGO DE BÚZIOS — 16 MERINDILOGUN
// ============================================================================

interface OduDefinition {
  oduNumber: number;
  oduName: string;
  orixa: string;
  polarity: "Iré" | "Ibi";
  polarityLabel: string;
  traditionalAdvice: string;
  keywords: string[];
}

const BUZIOS_ODUS: Record<number, OduDefinition> = {
  0: {
    oduNumber: 0,
    oduName: "Opira",
    orixa: "Egun / Silêncio Ancestral",
    polarity: "Ibi",
    polarityLabel: "Ibi — Recolhimento e Limpeza",
    traditionalAdvice: "Nenhum búzio abriu: silenciar movimentos externos, cuidar da proteção espiritual e não tomar decisões precipitadas hoje.",
    keywords: ["Silêncio", "Proteção", "Limpeza"],
  },
  1: {
    oduNumber: 1,
    oduName: "Okaran",
    orixa: "Exu",
    polarity: "Ibi",
    polarityLabel: "Ibi — Alerta e Comunicação",
    traditionalAdvice: "Exu pede atenção à palavra, aos impulsos e a possíveis contrariedades. Revise acordos antes de agir.",
    keywords: ["Alerta", "Impulso", "Comunicação"],
  },
  2: {
    oduNumber: 2,
    oduName: "Ejioko",
    orixa: "Ibeji / Ogum",
    polarity: "Iré",
    polarityLabel: "Iré — Caminho Aberto com Parceria",
    traditionalAdvice: "Sinal de boas novas, alianças sinceras e vitória quando há equilíbrio entre razão e alegria.",
    keywords: ["Parceria", "Vitória", "Boas Novas"],
  },
  3: {
    oduNumber: 3,
    oduName: "Etaogundá",
    orixa: "Ogum",
    polarity: "Ibi",
    polarityLabel: "Ibi — Obstáculo a Cortar",
    traditionalAdvice: "Ogum aponta disputas ou travas que exigem coragem, retidão e corte firme do que atrasa.",
    keywords: ["Corte", "Coragem", "Superação"],
  },
  4: {
    oduNumber: 4,
    oduName: "Irosun",
    orixa: "Iemanjá / Oxóssi",
    polarity: "Ibi",
    polarityLabel: "Ibi — Cautela com Aparências",
    traditionalAdvice: "Não se deixe iludir por promessas fáceis; observe o que está oculto e confie na intuição.",
    keywords: ["Vigilância", "Intuição", "Discernimento"],
  },
  5: {
    oduNumber: 5,
    oduName: "Oxé",
    orixa: "Oxum",
    polarity: "Iré",
    polarityLabel: "Iré — Prosperidade e Doçura",
    traditionalAdvice: "Oxum abençoa com fluxo financeiro, harmonia afetiva e diplomacia; evite apenas vaidade excessiva.",
    keywords: ["Prosperidade", "Afeto", "Diplomacia"],
  },
  6: {
    oduNumber: 6,
    oduName: "Obará",
    orixa: "Xangô / Oxóssi",
    polarity: "Iré",
    polarityLabel: "Iré — Expansão e Reconhecimento",
    traditionalAdvice: "Crescimento material e destaque merecido estão próximos; mantenha a palavra firme e honesta.",
    keywords: ["Riqueza", "Justiça", "Expansão"],
  },
  7: {
    oduNumber: 7,
    oduName: "Odi",
    orixa: "Obaluaiê / Exu",
    polarity: "Ibi",
    polarityLabel: "Ibi — Fechamento e Cura",
    traditionalAdvice: "Alerta para estagnação ou desgaste físico/emocional; cuide da saúde e feche brechas energéticas.",
    keywords: ["Cura", "Limites", "Renovação"],
  },
  8: {
    oduNumber: 8,
    oduName: "Ejionilê",
    orixa: "Oxalá / Oxaguian",
    polarity: "Iré",
    polarityLabel: "Iré — Clareza e Proteção Maior",
    traditionalAdvice: "Caminho iluminado pela verdade, paz de espírito e amparo superior. Aja com integridade.",
    keywords: ["Luz", "Verdade", "Amparo"],
  },
  9: {
    oduNumber: 9,
    oduName: "Ossá",
    orixa: "Iansã / Iemanjá",
    polarity: "Ibi",
    polarityLabel: "Ibi — Ventos de Mudança",
    traditionalAdvice: "Movimentos bruscos e reviravoltas pedem desapego, agilidade emocional e firmeza de cabeça.",
    keywords: ["Mudança", "Desapego", "Agilidade"],
  },
  10: {
    oduNumber: 10,
    oduName: "Ofun",
    orixa: "Oxalufã",
    polarity: "Iré",
    polarityLabel: "Iré — Serenidade e Longevidade",
    traditionalAdvice: "Sabedoria madura e calma desfazem conflitos; evite pressa, barulho e ambientes pesados.",
    keywords: ["Paz", "Sabedoria", "Paciência"],
  },
  11: {
    oduNumber: 11,
    oduName: "Owarin",
    orixa: "Iansã / Exu",
    polarity: "Ibi",
    polarityLabel: "Ibi — Inquietude e Encruzilhada",
    traditionalAdvice: "Muitas direções ao mesmo tempo geram ansiedade; escolha uma prioridade e evite dispersão.",
    keywords: ["Encruzilhada", "Foco", "Transformação"],
  },
  12: {
    oduNumber: 12,
    oduName: "Ejilaxeborá",
    orixa: "Xangô",
    polarity: "Iré",
    polarityLabel: "Iré — Vitória pela Justiça",
    traditionalAdvice: "Xangô confirma triunfo em causas justas, liderança respeitada e equilíbrio de forças.",
    keywords: ["Justiça", "Triunfo", "Autoridade"],
  },
  13: {
    oduNumber: 13,
    oduName: "Ejiologbon",
    orixa: "Nanã / Obaluaiê",
    polarity: "Ibi",
    polarityLabel: "Ibi — Maturidade Ancestral",
    traditionalAdvice: "Exige paciência profunda com processos lentos e respeito ao tempo da terra e dos mais velhos.",
    keywords: ["Ancestralidade", "Paciência", "Transformação"],
  },
  14: {
    oduNumber: 14,
    oduName: "Iká",
    orixa: "Oxumarê / Ossain",
    polarity: "Iré",
    polarityLabel: "Iré — Renovação e Sabedoria Sutil",
    traditionalAdvice: "Ciclo de renovação contínua e cura pelas ervas/conhecimento; adapte-se sem perder o eixo.",
    keywords: ["Ciclos", "Cura", "Adaptabilidade"],
  },
  15: {
    oduNumber: 15,
    oduName: "Obeogundá",
    orixa: "Ewá / Obá / Ogum",
    polarity: "Ibi",
    polarityLabel: "Ibi — Discernimento na Luta",
    traditionalAdvice: "Cuidado com disputas ocultas e autossacrifício; defenda seus limites com lucidez.",
    keywords: ["Discernimento", "Firmeza", "Autoproteção"],
  },
  16: {
    oduNumber: 16,
    oduName: "Aláfia",
    orixa: "Oxalá",
    polarity: "Iré",
    polarityLabel: "Iré — Paz Plena e Confirmação Total",
    traditionalAdvice: "Todos os 16 búzios abriram: bênção absoluta, caminho livre, paz e confirmação positiva.",
    keywords: ["Aláfia", "Paz Plena", "Confirmação"],
  },
};

export function castBuzios(spreadType: OracleSpreadType): BuziosCastData {
  const shells: (0 | 1)[] = [];
  for (let i = 0; i < 16; i++) {
    shells.push(randomInt(0, 2) as 0 | 1);
  }

  const openCount = shells.reduce<number>((acc, s) => acc + s, 0);
  const closedCount = 16 - openCount;
  const odu = BUZIOS_ODUS[openCount] ?? BUZIOS_ODUS[0];

  return {
    system: "buzios",
    spreadType,
    shells,
    openCount,
    closedCount,
    oduNumber: odu.oduNumber,
    oduName: odu.oduName,
    orixa: odu.orixa,
    polarity: odu.polarity,
    polarityLabel: odu.polarityLabel,
    traditionalAdvice: odu.traditionalAdvice,
    keywords: odu.keywords,
  };
}

// ============================================================================
// 5. ORQUESTRADOR UNIFICADO
// ============================================================================

export function castOracle(
  system: OracleSystem,
  spreadType: OracleSpreadType
): { castData: OracleCastData; drawnSymbols: string[] } {
  switch (system) {
    case "runas": {
      const castData = castRunes(spreadType);
      const drawnSymbols = castData.runes.map(
        (r) => `${r.symbol} ${r.name}${r.isReversed ? " (Invertida)" : ""}`
      );
      return { castData, drawnSymbols };
    }
    case "iching": {
      const castData = castIChing(spreadType);
      const drawnSymbols = [
        `${castData.primaryHexagram.unicode} ${castData.primaryHexagram.number}. ${castData.primaryHexagram.name}`,
      ];
      if (castData.derivedHexagram) {
        drawnSymbols.push(
          `→ ${castData.derivedHexagram.unicode} ${castData.derivedHexagram.number}. ${castData.derivedHexagram.name}`
        );
      }
      return { castData, drawnSymbols };
    }
    case "baralho_cigano": {
      const castData = castLenormand(spreadType);
      const drawnSymbols = castData.cards.map(
        (c) => `${c.number}. ${c.name}`
      );
      if (castData.hiddenCard) {
        drawnSymbols.push(
          `Oculta: ${castData.hiddenCard.number}. ${castData.hiddenCard.name}`
        );
      }
      return { castData, drawnSymbols };
    }
    case "buzios": {
      const castData = castBuzios(spreadType);
      const drawnSymbols = [
        `Odu ${castData.oduNumber} — ${castData.oduName} (${castData.orixa}) [${castData.polarity}]`,
      ];
      return { castData, drawnSymbols };
    }
    default:
      throw new Error(`Sistema oracular não suportado nesta fase: ${system}`);
  }
}
