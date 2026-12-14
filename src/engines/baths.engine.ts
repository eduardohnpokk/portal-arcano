import {
  getCurrentMoonPhase,
  getSeasonForDate,
} from "@/engines/astronomy.engine";
import type {
  BathCycleDay,
  BathHerbInstruction,
  BathIntention,
  BathPreparationGroup,
  BathPrescription,
  CatalogHerb,
  HealthFlags,
  HerbExtractionMethod,
  MoonPhaseData,
  PlanetaryRuler,
  SeasonData,
} from "@/types";

export interface PlanetaryDayInfo {
  weekdayIndex: number;
  weekdayName: string;
  planet: PlanetaryRuler;
  element: "Fogo" | "Terra" | "Ar" | "Água";
  theme: string;
}

export const PLANETARY_DAYS: Record<number, PlanetaryDayInfo> = {
  0: {
    weekdayIndex: 0,
    weekdayName: "Domingo",
    planet: "Sol",
    element: "Fogo",
    theme: "Vitalidade, clareza e soberania pessoal",
  },
  1: {
    weekdayIndex: 1,
    weekdayName: "Segunda-feira",
    planet: "Lua",
    element: "Água",
    theme: "Intuição, acolhimento emocional e limpeza sutil",
  },
  2: {
    weekdayIndex: 2,
    weekdayName: "Terça-feira",
    planet: "Marte",
    element: "Fogo",
    theme: "Corte de estagnação, coragem e proteção ativa",
  },
  3: {
    weekdayIndex: 3,
    weekdayName: "Quarta-feira",
    planet: "Mercúrio",
    element: "Ar",
    theme: "Lucidez mental, comunicação e destravamento",
  },
  4: {
    weekdayIndex: 4,
    weekdayName: "Quinta-feira",
    planet: "Júpiter",
    element: "Fogo",
    theme: "Expansão, prosperidade e abertura de caminhos",
  },
  5: {
    weekdayIndex: 5,
    weekdayName: "Sexta-feira",
    planet: "Vênus",
    element: "Água",
    theme: "Magnetismo, amor próprio e reconciliação",
  },
  6: {
    weekdayIndex: 6,
    weekdayName: "Sábado",
    planet: "Saturno",
    element: "Terra",
    theme: "Descarrego profundo, limites e aterramento",
  },
};

export const BATH_INTENT_LABELS: Record<BathIntention, string> = {
  equilibrio: "Equilíbrio & Limpeza Leve",
  descarrego: "Descarrego & Proteção",
  prosperidade: "Prosperidade & Caminhos",
  amor: "Amor Próprio & Magnetismo",
  clareza: "Clareza Mental & Foco",
  sono: "Sono Reparador & Paz",
};

const EXTRACTION_DETAILS: Record<
  HerbExtractionMethod,
  { label: string; waterTemp: string; steepTime: string; baseInstruction: string }
> = {
  decoccao: {
    label: "Decocção (Fervura Branda)",
    waterTemp: "100 °C em fogo baixo",
    steepTime: "5 a 10 min de fervura + 10 min abafado",
    baseInstruction:
      "Leve estas partes mais rígidas (cascas, raízes, botões ou folhas coriáceas) ao fogo em 1 litro de água. Ferva em fogo brando com tampa por 5 a 10 minutos, desligue e aguarde amornar antes de coar.",
  },
  infusao: {
    label: "Infusão (Abafamento)",
    waterTemp: "85 °C a 95 °C (sem ferver a erva)",
    steepTime: "10 min tampado",
    baseInstruction:
      "Ferva 1 litro de água, desligue o fogo e só então adicione estas folhas/flores aromáticas. Tampe imediatamente por 10 minutos para preservar os óleos essenciais voláteis antes de coar.",
  },
  maceracao: {
    label: "Maceração (Quina a Frio)",
    waterTemp: "Temperatura ambiente (20 °C a 25 °C)",
    steepTime: "15 a 20 min após quinar",
    baseInstruction:
      "Não aqueça estas folhas frescas: macere-as (quine) suavemente com as mãos em 500 ml de água em temperatura ambiente até a água tingir e liberar o sumo vegetal. Coe e junte ao restante do banho apenas quando tudo estiver morno.",
  },
};

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function getPlanetaryDayForDate(
  date: Date = new Date(),
  timezone: string = "America/Sao_Paulo"
): PlanetaryDayInfo {
  try {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "short",
    });
    const short = formatter.format(date).toLowerCase();
    const map: Record<string, number> = {
      sun: 0,
      mon: 1,
      tue: 2,
      wed: 3,
      thu: 4,
      fri: 5,
      sat: 6,
    };
    const idx = map[short] ?? date.getDay();
    return PLANETARY_DAYS[idx] ?? PLANETARY_DAYS[0];
  } catch {
    return PLANETARY_DAYS[date.getDay()] ?? PLANETARY_DAYS[0];
  }
}

export function getLocalIsoDate(
  date: Date = new Date(),
  timezone: string = "America/Sao_Paulo"
): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const y = parts.find((p) => p.type === "year")?.value ?? "2026";
    const m = parts.find((p) => p.type === "month")?.value ?? "01";
    const d = parts.find((p) => p.type === "day")?.value ?? "01";
    return `${y}-${m}-${d}`;
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/**
 * Filtra o catálogo de ervas removendo qualquer erva contraindicada pelas healthFlags do usuário.
 */
export function filterSafeHerbs(
  catalog: CatalogHerb[],
  healthFlags?: HealthFlags | null
): {
  safeHerbs: CatalogHerb[];
  filteredOutReasons: string[];
} {
  const pregnant = Boolean(healthFlags?.pregnant);
  const hypertensive = Boolean(healthFlags?.hypertensive);
  const allergies = (healthFlags?.allergies ?? [])
    .map(normalizeText)
    .filter((a) => a.length >= 2);

  const safeHerbs: CatalogHerb[] = [];
  const filteredOutReasons: string[] = [];

  for (const herb of catalog) {
    const reasons: string[] = [];

    if (pregnant && herb.contraindications.pregnant) {
      reasons.push("contraindicada na gestação");
    }
    if (hypertensive && herb.contraindications.hypertensive) {
      reasons.push("contraindicada para hipertensos");
    }

    if (allergies.length > 0) {
      const herbTokens = [
        herb.id,
        herb.name,
        herb.scientificName,
        ...(herb.contraindications.allergens ?? []),
      ].map(normalizeText);

      const matchedAllergy = allergies.find((allergy) =>
        herbTokens.some(
          (token) => token.includes(allergy) || allergy.includes(token)
        )
      );
      if (matchedAllergy) {
        reasons.push(`alergia informada (${matchedAllergy})`);
      }
    }

    if (reasons.length > 0) {
      filteredOutReasons.push(`${herb.name}: ${reasons.join(", ")}`);
    } else {
      safeHerbs.push(herb);
    }
  }

  return { safeHerbs, filteredOutReasons };
}

function scoreHerbForContext(
  herb: CatalogHerb,
  intent: BathIntention,
  moonPhase: MoonPhaseData,
  planetaryDay: PlanetaryDayInfo,
  season: SeasonData
): number {
  let score = 0;

  if (herb.intentions.includes(intent)) {
    score += 45;
  } else if (herb.intentions.includes("equilibrio")) {
    score += 12;
  }

  if (herb.compatibleMoonPhases.includes(moonPhase.slug)) {
    score += 22;
  }

  if (herb.rulingPlanet === planetaryDay.planet) {
    score += 18;
  }

  // Ressonância sazonal sutil
  if (season.slug === "inverno" && herb.temperature === "morna") score += 6;
  if (season.slug === "verao" && herb.temperature === "fria") score += 6;
  if (season.slug === "primavera" && herb.element === "Ar") score += 5;
  if (season.slug === "outono" && herb.element === "Terra") score += 5;

  return score;
}

function pickBestByTemperature(
  pool: CatalogHerb[],
  temp: CatalogHerb["temperature"],
  excludeIds: Set<string>,
  intent: BathIntention,
  moonPhase: MoonPhaseData,
  planetaryDay: PlanetaryDayInfo,
  season: SeasonData
): CatalogHerb | null {
  const candidates = pool
    .filter((h) => h.temperature === temp && !excludeIds.has(h.id))
    .sort(
      (a, b) =>
        scoreHerbForContext(b, intent, moonPhase, planetaryDay, season) -
        scoreHerbForContext(a, intent, moonPhase, planetaryDay, season)
    );

  return candidates[0] ?? null;
}

function selectBalancedSynergy(
  pool: CatalogHerb[],
  intent: BathIntention,
  moonPhase: MoonPhaseData,
  planetaryDay: PlanetaryDayInfo,
  season: SeasonData,
  pantryMode: boolean
): CatalogHerb[] {
  const chosen: CatalogHerb[] = [];
  const usedIds = new Set<string>();

  // Padrão térmico por intenção:
  // - descarrego / prosperidade: quente + morna + fria (equilíbrio completo: corta/ativa + estrutura + sela)
  // - equilibrio / clareza / amor / sono: morna + fria + (morna ou fria extra; ou quente apenas se pantryMode exigir)
  const desiredSequence: CatalogHerb["temperature"][] =
    intent === "descarrego" || intent === "prosperidade"
      ? ["quente", "morna", "fria"]
      : intent === "sono"
        ? ["fria", "morna", "fria"]
        : ["morna", "fria", "morna"];

  for (const targetTemp of desiredSequence) {
    const picked = pickBestByTemperature(
      pool,
      targetTemp,
      usedIds,
      intent,
      moonPhase,
      planetaryDay,
      season
    );
    if (picked) {
      chosen.push(picked);
      usedIds.add(picked.id);
    }
  }

  // Fallback caso o usuário tenha restrições severas ou poucas ervas na despensa
  if (chosen.length < 3) {
    const remaining = pool
      .filter((h) => !usedIds.has(h.id))
      .sort(
        (a, b) =>
          scoreHerbForContext(b, intent, moonPhase, planetaryDay, season) -
          scoreHerbForContext(a, intent, moonPhase, planetaryDay, season)
      );

    const maxTarget = pantryMode ? Math.min(3, pool.length) : 3;
    for (const herb of remaining) {
      if (chosen.length >= maxTarget) break;
      chosen.push(herb);
      usedIds.add(herb.id);
    }
  }

  return chosen;
}

function roleLabelForHerb(
  herb: CatalogHerb,
  intent: BathIntention
): string {
  if (herb.temperature === "quente") {
    return intent === "prosperidade"
      ? "Ignição e abertura de fluxo (uso do pescoço para baixo)"
      : "Corte de densidade e descarrego (uso do pescoço para baixo)";
  }
  if (herb.temperature === "morna") {
    return "Eixo equilibrador e reorganização do campo áurico";
  }
  return "Selagem energética, serenidade e proteção suave";
}

function buildPreparationGroups(herbs: CatalogHerb[]): BathPreparationGroup[] {
  const order: HerbExtractionMethod[] = ["decoccao", "infusao", "maceracao"];
  const groups: BathPreparationGroup[] = [];

  for (const method of order) {
    const matching = herbs.filter((h) => h.extractionMethod === method);
    if (matching.length === 0) continue;
    const meta = EXTRACTION_DETAILS[method];
    groups.push({
      method,
      methodLabel: meta.label,
      herbs: matching.map((h) => h.name),
      waterTemp: meta.waterTemp,
      steepTime: meta.steepTime,
      instructions: meta.baseInstruction,
    });
  }

  return groups;
}

function buildThreeDayCycle(
  safePool: CatalogHerb[],
  intent: BathIntention,
  moonPhase: MoonPhaseData,
  planetaryDay: PlanetaryDayInfo,
  season: SeasonData
): BathCycleDay[] {
  const usedDay1 = new Set<string>();
  const day1Herbs: CatalogHerb[] = [];

  // Dia 1: Limpeza e abertura de campo
  for (const temp of ["quente", "morna", "fria"] as const) {
    const h = pickBestByTemperature(
      safePool,
      temp,
      usedDay1,
      "descarrego",
      moonPhase,
      planetaryDay,
      season
    );
    if (h) {
      day1Herbs.push(h);
      usedDay1.add(h.id);
    }
  }
  const day1Salt = intent === "descarrego";
  const day1Hot = day1Herbs.some((h) => h.temperature === "quente");

  // Dia 2: Direcionamento da intenção principal
  const usedDay2 = new Set<string>();
  const day2Sequence: CatalogHerb["temperature"][] =
    intent === "prosperidade" ? ["quente", "morna", "fria"] : ["morna", "morna", "fria"];
  const day2Herbs: CatalogHerb[] = [];
  for (const temp of day2Sequence) {
    const h = pickBestByTemperature(
      safePool,
      temp,
      usedDay2,
      intent,
      moonPhase,
      planetaryDay,
      season
    );
    if (h) {
      day2Herbs.push(h);
      usedDay2.add(h.id);
    }
  }
  const day2Hot = day2Herbs.some((h) => h.temperature === "quente");

  // Dia 3: Selagem e fixação com ervas frias/mornas
  const usedDay3 = new Set<string>();
  const day3Herbs: CatalogHerb[] = [];
  for (const temp of ["fria", "morna", "fria"] as const) {
    const h = pickBestByTemperature(
      safePool,
      temp,
      usedDay3,
      "equilibrio",
      moonPhase,
      planetaryDay,
      season
    );
    if (h) {
      day3Herbs.push(h);
      usedDay3.add(h.id);
    }
  }
  const day3Hot = day3Herbs.some((h) => h.temperature === "quente");

  return [
    {
      day: 1,
      title: "Dia 1 — Descarrego & Preparação",
      focus: "Remover excessos e abrir espaço no campo antes de magnetizar.",
      herbs: day1Herbs.map((h) => h.name),
      includeCoarseSalt: day1Salt,
      applicationRule: day1Hot || day1Salt ? "neck_down" : "head_allowed",
      guidance:
        day1Hot || day1Salt
          ? "Aplique obrigatoriamente do pescoço para baixo após o banho higiênico."
          : "Banho suave de abertura; faça à noite mantendo respiração tranquila.",
    },
    {
      day: 2,
      title: `Dia 2 — Ativação (${BATH_INTENT_LABELS[intent]})`,
      focus: "Direcionar a sinergia botânica para a intenção central do ciclo.",
      herbs: day2Herbs.map((h) => h.name),
      includeCoarseSalt: false,
      applicationRule: day2Hot ? "neck_down" : "head_allowed",
      guidance:
        day2Hot
          ? "Presença de erva quente: aplique do pescoço para baixo, mentalizando o objetivo."
          : "Aplique lentamente sobre os ombros (ou da cabeça para baixo se preferir), mantendo foco na intenção.",
    },
    {
      day: 3,
      title: "Dia 3 — Selagem & Fixação",
      focus: "Acalmar o sistema nervoso e selar o equilíbrio conquistado nos dois primeiros dias.",
      herbs: day3Herbs.map((h) => h.name),
      includeCoarseSalt: false,
      applicationRule: day3Hot ? "neck_down" : "head_allowed",
      guidance:
        "Banho de fechamento com ervas equilibradoras. Vista roupas claras após o banho e evite discussões.",
    },
  ];
}

export interface BuildBathPrescriptionParams {
  catalog: CatalogHerb[];
  healthFlags?: HealthFlags | null;
  tier: "free" | "premium" | "master";
  requestedIntent?: BathIntention;
  pantryHerbIds?: string[];
  includeThreeDayCycle?: boolean;
  latitude?: number;
  timezone?: string;
  date?: Date;
}

export function buildBathPrescription({
  catalog,
  healthFlags,
  tier,
  requestedIntent,
  pantryHerbIds,
  includeThreeDayCycle = false,
  latitude = -23.5505,
  timezone = "America/Sao_Paulo",
  date = new Date(),
}: BuildBathPrescriptionParams): BathPrescription {
  const isPremium = tier === "premium" || tier === "master";
  const effectiveIntent: BathIntention =
    isPremium && requestedIntent ? requestedIntent : "equilibrio";

  const moonPhase = getCurrentMoonPhase(date);
  const season = getSeasonForDate(date, latitude);
  const planetaryDay = getPlanetaryDayForDate(date, timezone);

  // 1. Filtro clínico rigoroso por healthFlags
  const { safeHerbs, filteredOutReasons } = filterSafeHerbs(catalog, healthFlags);

  // 2. Modo "O que tenho em casa" (Premium/Master)
  const usePantry =
    isPremium && Array.isArray(pantryHerbIds) && pantryHerbIds.length > 0;

  let workingPool = safeHerbs;
  if (usePantry) {
    const idSet = new Set(pantryHerbIds);
    const pantrySafe = safeHerbs.filter((h) => idSet.has(h.id));
    if (pantrySafe.length > 0) {
      workingPool = pantrySafe;
    }
  }

  // 3. Sinergia térmica equilibrada
  const selectedHerbs = selectBalancedSynergy(
    workingPool,
    effectiveIntent,
    moonPhase,
    planetaryDay,
    season,
    usePantry
  );

  // Sal grosso entra apenas em descarrego intenso (Premium) e nunca quando há restrição severa sem necessidade
  const includeCoarseSalt =
    effectiveIntent === "descarrego" &&
    !usePantry &&
    !healthFlags?.hypertensive;

  const hasHotHerb = selectedHerbs.some((h) => h.temperature === "quente");
  const applicationRule: "neck_down" | "head_allowed" =
    hasHotHerb || includeCoarseSalt ? "neck_down" : "head_allowed";

  const neckDownWarning =
    applicationRule === "neck_down"
      ? includeCoarseSalt && hasHotHerb
        ? "TRAVA DE SEGURANÇA: Este banho contém erva(s) quente(s) e sal grosso. Aplique OBRIGATORIAMENTE do pescoço para baixo — nunca despeje sobre o topo da cabeça (ori/coronário)."
        : includeCoarseSalt
          ? "TRAVA DE SEGURANÇA: Este banho contém sal grosso. Aplique OBRIGATORIAMENTE do pescoço para baixo."
          : "TRAVA DE SEGURANÇA: Este banho contém erva(s) de natureza térmica quente. Aplique OBRIGATORIAMENTE do pescoço para baixo."
      : null;

  const thermalCounts = {
    quente: selectedHerbs.filter((h) => h.temperature === "quente").length,
    morna: selectedHerbs.filter((h) => h.temperature === "morna").length,
    fria: selectedHerbs.filter((h) => h.temperature === "fria").length,
  };

  const thermalSummary =
    thermalCounts.quente > 0 && thermalCounts.fria > 0
      ? "Sinergia térmica compensada: erva quente para movimentar/cortar, equilibrada por erva morna e selada por erva fria."
      : thermalCounts.quente > 0
        ? "Predomínio térmico quente: ação incisiva. Respeite o uso estrito do pescoço para baixo."
        : "Sinergia suave (morna + fria): segura para harmonização e selagem sem choque térmico.";

  const safetyAlerts: string[] = [];
  if (filteredOutReasons.length > 0) {
    safetyAlerts.push(
      `${filteredOutReasons.length} erva(s) removida(s) automaticamente pelo seu perfil de saúde.`
    );
  }
  const photosensitiveHerbs = selectedHerbs
    .filter((h) => h.contraindications.photosensitive)
    .map((h) => h.name);
  if (photosensitiveHerbs.length > 0) {
    safetyAlerts.push(
      `Fotossensibilidade (${photosensitiveHerbs.join(", ")}): evite exposição solar direta por 12 horas após o banho e enxágue bem a pele.`
    );
  }
  const toxicHerbs = selectedHerbs
    .filter((h) => h.contraindications.toxicIfIngested)
    .map((h) => h.name);
  if (toxicHerbs.length > 0) {
    safetyAlerts.push(
      `Uso exclusivamente externo (${toxicHerbs.join(", ")}): nunca ingerir este preparo; mantenha fora do alcance de crianças e pets.`
    );
  }
  if (healthFlags?.hypertensive && effectiveIntent === "descarrego") {
    safetyAlerts.push(
      "Sal grosso omitido automaticamente devido ao indicador de hipertensão no seu perfil."
    );
  }

  const herbInstructions: BathHerbInstruction[] = selectedHerbs.map((h) => ({
    id: h.id,
    name: h.name,
    scientificName: h.scientificName,
    temperature: h.temperature,
    extractionMethod: h.extractionMethod,
    rulingPlanet: h.rulingPlanet,
    element: h.element,
    partsUsed: h.partsUsed,
    roleInSynergy: roleLabelForHerb(h, effectiveIntent),
    preparationNote: h.preparationNote,
    photosensitive: h.contraindications.photosensitive,
    toxicIfIngested: h.contraindications.toxicIfIngested,
  }));

  const threeDayCycle =
    isPremium && includeThreeDayCycle
      ? buildThreeDayCycle(
          safeHerbs,
          effectiveIntent,
          moonPhase,
          planetaryDay,
          season
        )
      : null;

  return {
    date: getLocalIsoDate(date, timezone),
    tier,
    intent: effectiveIntent,
    intentLabel: BATH_INTENT_LABELS[effectiveIntent],
    planetaryDay,
    moonPhase,
    season,
    pantryMode: usePantry,
    herbs: herbInstructions,
    includeCoarseSalt,
    thermalBalance: {
      ...thermalCounts,
      summary: thermalSummary,
    },
    preparationSteps: buildPreparationGroups(selectedHerbs),
    applicationRule,
    neckDownWarning,
    safetyAlerts,
    filteredOutCount: filteredOutReasons.length,
    filteredOutReasons,
    threeDayCycle,
    calculatedAt: date.toISOString(),
  };
}
