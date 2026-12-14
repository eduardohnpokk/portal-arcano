import { calculateIndividualArcana, getArcanaInfo } from "@/engines/arcanos.engine";
import type {
  AspectType,
  PlanetPosition,
  SynastryBreakdown,
  SynastryResult,
  UserDocument,
} from "@/types";

const PERSONAL_PLANETS = ["Sol", "Lua", "Vênus", "Marte"] as const;

const SIGN_ELEMENTS: Record<string, "Fogo" | "Terra" | "Ar" | "Água"> = {
  Áries: "Fogo",
  Leão: "Fogo",
  Sagitário: "Fogo",
  Touro: "Terra",
  Virgem: "Terra",
  Capricórnio: "Terra",
  Gêmeos: "Ar",
  Libra: "Ar",
  Aquário: "Ar",
  Câncer: "Água",
  Escorpião: "Água",
  Peixes: "Água",
};

const ASPECT_RULES: Array<{
  type: AspectType;
  label: string;
  angle: number;
  orb: number;
  points: number;
}> = [
  { type: "conjuncao", label: "Conjunção", angle: 0, orb: 8, points: 18 },
  { type: "trigono", label: "Trígono", angle: 120, orb: 7, points: 16 },
  { type: "sextil", label: "Sextil", angle: 60, orb: 6, points: 12 },
  { type: "oposicao", label: "Oposição", angle: 180, orb: 7, points: 9 },
  { type: "quadratura", label: "Quadratura", angle: 90, orb: 6, points: 6 },
];

function normalizeBodyName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function findPlanet(
  planets: PlanetPosition[] | undefined,
  target: string
): PlanetPosition | null {
  if (!planets || planets.length === 0) return null;
  const normalizedTarget = normalizeBodyName(target);
  return (
    planets.find((p) => normalizeBodyName(p.body) === normalizedTarget) ?? null
  );
}

function shortestAngularDistance(lonA: number, lonB: number): number {
  const diff = Math.abs(lonA - lonB) % 360;
  return diff > 180 ? 360 - diff : diff;
}

function areElementsHarmonious(signA?: string | null, signB?: string | null): boolean {
  if (!signA || !signB) return false;
  const elA = SIGN_ELEMENTS[signA];
  const elB = SIGN_ELEMENTS[signB];
  if (!elA || !elB) return false;
  if (elA === elB) return true;
  return (
    (elA === "Fogo" && elB === "Ar") ||
    (elA === "Ar" && elB === "Fogo") ||
    (elA === "Terra" && elB === "Água") ||
    (elA === "Água" && elB === "Terra")
  );
}

function calculateAstralCompatibility(
  userA: UserDocument,
  userB: UserDocument
): { score: number; highlights: string[] } {
  const chartA = userA.computed_core?.natalChart;
  const chartB = userB.computed_core?.natalChart;

  const planetsA = chartA?.planets ?? [];
  const planetsB = chartB?.planets ?? [];

  let rawPoints = 42;
  const highlights: string[] = [];

  if (areElementsHarmonious(chartA?.sunSign, chartB?.sunSign)) {
    rawPoints += 12;
    if (chartA?.sunSign && chartB?.sunSign) {
      highlights.push(`Sintonia solar ${chartA.sunSign} & ${chartB.sunSign}`);
    }
  }

  if (areElementsHarmonious(chartA?.moonSign, chartB?.moonSign)) {
    rawPoints += 10;
    if (chartA?.moonSign && chartB?.moonSign) {
      highlights.push(`Afinidade lunar ${chartA.moonSign} & ${chartB.moonSign}`);
    }
  }

  for (const bodyA of PERSONAL_PLANETS) {
    const pA = findPlanet(planetsA, bodyA);
    if (!pA) continue;

    for (const bodyB of PERSONAL_PLANETS) {
      const pB = findPlanet(planetsB, bodyB);
      if (!pB) continue;

      const angle = shortestAngularDistance(pA.longitude, pB.longitude);
      for (const rule of ASPECT_RULES) {
        const orb = Math.abs(angle - rule.angle);
        if (orb <= rule.orb) {
          const isPrimePair =
            (bodyA === "Sol" && bodyB === "Lua") ||
            (bodyA === "Lua" && bodyB === "Sol") ||
            (bodyA === "Vênus" && bodyB === "Marte") ||
            (bodyA === "Marte" && bodyB === "Vênus") ||
            (bodyA === "Vênus" && bodyB === "Vênus");

          const pairMultiplier = isPrimePair ? 1.25 : 0.85;
          const orbTightness = 1 - orb / (rule.orb + 1);
          rawPoints += rule.points * pairMultiplier * (0.65 + 0.35 * orbTightness);

          if (highlights.length < 4) {
            highlights.push(`${rule.label} ${bodyA}–${bodyB}`);
          }
          break;
        }
      }
    }
  }

  const score = Math.max(25, Math.min(99, Math.round(rawPoints)));
  return {
    score,
    highlights:
      highlights.length > 0
        ? highlights
        : ["Troca complementar entre os mapas natais"],
  };
}

function reduceSingleDigitPreserveMaster(n: number): number {
  let current = Math.abs(Math.trunc(n));
  if (current === 0) return 1;
  while (current > 9 && current !== 11 && current !== 22) {
    let sum = 0;
    while (current > 0) {
      sum += current % 10;
      current = Math.floor(current / 10);
    }
    current = sum;
  }
  return current;
}

function scoreNumberPair(a: number, b: number): number {
  if (a === b) return 96;

  const triads = [
    new Set([1, 5, 7]),
    new Set([2, 4, 8]),
    new Set([3, 6, 9]),
  ];
  for (const triad of triads) {
    if (triad.has(a) && triad.has(b)) return 88;
  }

  const masters = new Set([11, 22]);
  if (masters.has(a) || masters.has(b)) {
    const baseA = reduceSingleDigitPreserveMaster(a > 9 ? Math.floor(a / 10) + (a % 10) : a);
    const baseB = reduceSingleDigitPreserveMaster(b > 9 ? Math.floor(b / 10) + (b % 10) : b);
    if (baseA === baseB) return 90;
    return 78;
  }

  const harmoniousPairs = new Set([
    "1-3",
    "1-9",
    "2-6",
    "3-5",
    "4-6",
    "5-9",
    "7-9",
  ]);
  const key = a < b ? `${a}-${b}` : `${b}-${a}`;
  if (harmoniousPairs.has(key)) return 79;

  return 64;
}

function calculateNumerologyCompatibility(
  userA: UserDocument,
  userB: UserDocument
): {
  score: number;
  highlights: string[];
  destinyA: number;
  destinyB: number;
} {
  const numA = userA.computed_core?.numerology;
  const numB = userB.computed_core?.numerology;

  const destinyA =
    numA?.cabalistic?.destiny ??
    numA?.lifePath ??
    calculateIndividualArcana(userA.profile.birthDate).number;
  const destinyB =
    numB?.cabalistic?.destiny ??
    numB?.lifePath ??
    calculateIndividualArcana(userB.profile.birthDate).number;

  const exprA = numA?.cabalistic?.expression ?? numA?.destinyNumber ?? destinyA;
  const exprB = numB?.cabalistic?.expression ?? numB?.destinyNumber ?? destinyB;

  const destinyScore = scoreNumberPair(destinyA, destinyB);
  const expressionScore = scoreNumberPair(exprA, exprB);
  const score = Math.max(
    35,
    Math.min(99, Math.round(destinyScore * 0.6 + expressionScore * 0.4))
  );

  const highlights: string[] = [
    `Destino ${destinyA} + Destino ${destinyB}`,
    `Expressão ${exprA} & ${exprB}`,
  ];

  return { score, highlights, destinyA, destinyB };
}

function getArcanaResonanceScore(coupleArcanaNumber: number): number {
  const highHarmony = new Set([3, 6, 10, 14, 17, 19, 21]);
  const growthArcanas = new Set([1, 2, 4, 5, 7, 8, 11, 22]);
  if (highHarmony.has(coupleArcanaNumber)) return 94;
  if (growthArcanas.has(coupleArcanaNumber)) return 82;
  return 74;
}

function buildIcebreakers(params: {
  coupleArcanaNumber: number;
  coupleArcanaName: string;
  coupleKeywords: string[];
  astralHighlights: string[];
  sunA?: string | null;
  sunB?: string | null;
  destinyA: number;
  destinyB: number;
}): string[] {
  const {
    coupleArcanaNumber,
    coupleArcanaName,
    coupleKeywords,
    astralHighlights,
    sunA,
    sunB,
    destinyA,
    destinyB,
  } = params;

  const mainKeyword = coupleKeywords[0] ?? "transformação";
  const secondKeyword = coupleKeywords[1] ?? "propósito";
  const topAstral = astralHighlights[0] ?? "nosso alinhamento planetário";

  const icebreaker1 = `Nosso Arcano da Relação é ${coupleArcanaNumber} (${coupleArcanaName}), ligado a ${mainKeyword}. O que mais tem despertado ${secondKeyword} na sua jornada hoje?`;

  const icebreaker2 =
    sunA && sunB
      ? `Vi que temos ${topAstral} (${sunA} & ${sunB}). Você costuma sentir essa energia mais na intuição ou na prática do dia a dia?`
      : `Nossa sinastria destacou ${topAstral}. Qual trânsito ou fase lunar mais tem mexido com você ultimamente?`;

  const icebreaker3 = `Nossos caminhos numerológicos (${destinyA} e ${destinyB}) se cruzaram aqui. Qual oráculo ou ritual tem sido seu favorito nesta semana?`;

  return [icebreaker1, icebreaker2, icebreaker3];
}

/**
 * Calcula a sinastria determinística entre dois usuários:
 * - Aspectos entre planetas pessoais (Sol, Lua, Vênus, Marte)
 * - Compatibilidade numerológica (Destino e Expressão)
 * - Arcano da Relação ((arcanoA + arcanoB) reduzido até 22)
 */
export function calculateSynastryScore(
  userA: UserDocument,
  userB: UserDocument
): SynastryResult {
  const astral = calculateAstralCompatibility(userA, userB);
  const numerology = calculateNumerologyCompatibility(userA, userB);

  const personalArcanaA =
    userA.computed_core?.personalArcana?.birthArcana ??
    calculateIndividualArcana(userA.profile.birthDate).number;
  const personalArcanaB =
    userB.computed_core?.personalArcana?.birthArcana ??
    calculateIndividualArcana(userB.profile.birthDate).number;

  const coupleArcana = getArcanaInfo(personalArcanaA + personalArcanaB);
  const arcanaScore = getArcanaResonanceScore(coupleArcana.number);

  const compatibilityScore = Math.max(
    15,
    Math.min(
      99,
      Math.round(astral.score * 0.45 + numerology.score * 0.35 + arcanaScore * 0.2)
    )
  );

  const breakdown: SynastryBreakdown = {
    astral: astral.score,
    numerology: numerology.score,
    coupleArcanaNumber: coupleArcana.number,
    coupleArcanaName: coupleArcana.name,
    coupleArcanaKeywords: coupleArcana.keywords,
    astralHighlights: astral.highlights,
    numerologyHighlights: numerology.highlights,
  };

  const sharedThemes = [
    `Arcano ${coupleArcana.number}: ${coupleArcana.name}`,
    ...coupleArcana.keywords.slice(0, 2),
    astral.highlights[0],
  ].filter((item): item is string => Boolean(item));

  const icebreakers = buildIcebreakers({
    coupleArcanaNumber: coupleArcana.number,
    coupleArcanaName: coupleArcana.name,
    coupleKeywords: coupleArcana.keywords,
    astralHighlights: astral.highlights,
    sunA: userA.computed_core?.natalChart?.sunSign,
    sunB: userB.computed_core?.natalChart?.sunSign,
    destinyA: numerology.destinyA,
    destinyB: numerology.destinyB,
  });

  return {
    compatibilityScore,
    breakdown,
    sharedThemes,
    icebreakers,
  };
}

// ---------------------------------------------------------------------------
// DLP (Data Loss Prevention) — Bloqueio de contatos externos para plano Free
// ---------------------------------------------------------------------------

const PT_NUMBER_WORDS = new Set([
  "zero",
  "um",
  "uma",
  "dois",
  "duas",
  "tres",
  "quatro",
  "cinco",
  "seis",
  "meia",
  "sete",
  "oito",
  "nove",
  "dez",
  "onze",
  "doze",
  "treze",
  "quatorze",
  "catorze",
  "quinze",
  "dezesseis",
  "dezessete",
  "dezoito",
  "dezenove",
  "vinte",
  "trinta",
  "quarenta",
  "cinquenta",
  "sessenta",
  "setenta",
  "oitenta",
  "noventa",
  "cem",
  "cento",
]);

const CONNECTOR_WORDS = new Set([
  "e",
  "com",
  "ou",
  "traco",
  "tracinho",
  "hifen",
  "espaco",
  "ddd",
  "mais",
  "ponto",
]);

function normalizeForDlp(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export interface DlpInspectionResult {
  blocked: boolean;
  category?: "phone" | "email" | "social" | "url";
  reason?: string;
}

function hasLongWrittenOrDigitPhoneSequence(normalized: string): boolean {
  // 1. Sequência contínua de 8+ dígitos ignorando separadores comuns
  const collapsedSeparators = normalized.replace(/[\s().\-_/\\|+]/g, "");
  if (/\d{8,}/.test(collapsedSeparators)) {
    return true;
  }

  // 2. Sequência de palavras numéricas por extenso (ex: "nove oito sete seis cinco quatro")
  // ou mistura de dígitos e palavras numéricas ("9 oito 7 seis 5 4 3 2")
  const tokens = normalized
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  let consecutiveNumericTokens = 0;
  let totalNumericTokens = 0;

  for (const token of tokens) {
    const isDigitToken = /^\d+$/.test(token);
    const isNumberWord = PT_NUMBER_WORDS.has(token);

    if (isDigitToken || isNumberWord) {
      const weight = isDigitToken ? token.length : 1;
      consecutiveNumericTokens += weight;
      totalNumericTokens += weight;
      if (consecutiveNumericTokens >= 6) {
        return true;
      }
    } else if (!CONNECTOR_WORDS.has(token)) {
      consecutiveNumericTokens = 0;
    }
  }

  // Caso espaçado com palavras curtas entre números em mensagem curta
  if (totalNumericTokens >= 8 && tokens.length <= 20) {
    return true;
  }

  return false;
}

/**
 * Inspeciona uma mensagem em busca de informações de contato externas.
 */
export function inspectRestrictedContactInfo(text: string): DlpInspectionResult {
  if (!text || !text.trim()) {
    return { blocked: false };
  }

  const normalized = normalizeForDlp(text);

  // 1. URLs e links externos
  const urlPatterns = [
    /https?:\/\//i,
    /\bwww\./i,
    /\b(t\.me|wa\.me|bit\.ly|tinyurl\.com|linktr\.ee|instagram\.com|instagr\.am|tiktok\.com|facebook\.com|fb\.com|x\.com|twitter\.com)\b/i,
    /\b[a-z0-9-]{2,}\.(com|com\.br|net|org|io|me|app|xyz|co)\b/i,
  ];
  if (urlPatterns.some((pattern) => pattern.test(normalized))) {
    return {
      blocked: true,
      category: "url",
      reason: "Links externos e URLs não são permitidos no plano gratuito.",
    };
  }

  // 2. E-mails (padrão ou ofuscado com "arroba" / provedor)
  const emailRegex = /[a-z0-9._%+-]+\s*@\s*[a-z0-9.-]+\.[a-z]{2,}/i;
  const obfuscatedEmailRegex =
    /\b[a-z0-9._%+-]+\s*(arroba|\(at\)|\[at\])\s*[a-z0-9.-]+/i;
  const providerWithHandleRegex =
    /\b(gmail|hotmail|outlook|yahoo|icloud|protonmail)\s*(\.|ponto)\s*(com|br)\b/i;

  if (
    emailRegex.test(normalized) ||
    obfuscatedEmailRegex.test(normalized) ||
    providerWithHandleRegex.test(normalized)
  ) {
    return {
      blocked: true,
      category: "email",
      reason: "Compartilhamento de e-mails é exclusivo para membros Premium.",
    };
  }

  // 3. @ de redes sociais e termos de apps de contato
  const socialHandleRegex = /(?:^|[\s(])@[a-z0-9._]{2,}/i;
  const directMessagingAppRegex = /\b(whatsapp|whatssap|whatsap|wpp|zapzap)\b/i;
  const socialTermWithContactCue =
    /\b(zap|insta|instagram|telegram|tele|tiktok|tik\s*tok|facebook|discord|snapchat|signal)\b/i;
  const contactCueRegex =
    /\b(meu|minha|me\s+chama|chama|manda|passa|adiciona|add|segue|arroba|contato|numero|perfil|la\s+no|no\s+meu|pro\s+meu)\b|[:@]/i;

  if (
    socialHandleRegex.test(normalized) ||
    directMessagingAppRegex.test(normalized) ||
    (socialTermWithContactCue.test(normalized) && contactCueRegex.test(normalized))
  ) {
    return {
      blocked: true,
      category: "social",
      reason:
        "Redes sociais e mensageiros externos são liberados apenas no plano Premium.",
    };
  }

  // 4. Números de telefone (dígitos, separadores ou por extenso)
  if (hasLongWrittenOrDigitPhoneSequence(normalized)) {
    return {
      blocked: true,
      category: "phone",
      reason:
        "Envio de números de telefone (mesmo por extenso) é exclusivo do plano Premium.",
    };
  }

  return { blocked: false };
}

/**
 * Validador DLP rigoroso: retorna `true` se a mensagem contiver
 * telefone (inclusive por extenso), e-mail, @ de rede social, termos
 * de contato ("whatsapp"/"zap"/"insta") ou URLs/links.
 */
export function containsRestrictedContactInfo(text: string): boolean {
  return inspectRestrictedContactInfo(text).blocked;
}
