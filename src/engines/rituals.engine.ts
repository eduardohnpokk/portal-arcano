import * as Astronomy from "astronomy-engine";
import { getCurrentMoonPhase } from "@/engines/astronomy.engine";
import {
  getLocalIsoDate,
  getPlanetaryDayForDate,
} from "@/engines/baths.engine";
import type {
  CatalogRitual,
  MoonPhaseData,
  PlanetaryHourInfo,
  PlanetaryRuler,
  RitualCategory,
  RitualRecommendation,
  ScoredRitual,
} from "@/types";

// Ordem Caldeia tradicional das horas planetárias
const CHALDEAN_ORDER: PlanetaryRuler[] = [
  "Saturno",
  "Júpiter",
  "Marte",
  "Sol",
  "Vênus",
  "Mercúrio",
  "Lua",
];

const PLANET_ALIGNMENT_SUMMARY: Record<PlanetaryRuler, string> = {
  Sol: "Janela solar de vitalidade, foco, reconhecimento e prosperidade consciente.",
  Lua: "Janela lunar favorável à introspecção, autocuidado, sono e intuição.",
  Marte: "Janela marciana de coragem, corte energético e proteção ativa.",
  Mercúrio: "Janela mercurial propícia para comunicação, acordos e clareza mental.",
  Júpiter: "Janela jupiteriana de expansão, abundância e abertura de caminhos.",
  Vênus: "Janela venusiana de autoestima, magnetismo, harmonia e acolhimento.",
  Saturno: "Janela saturnina de limites, descarrego estrutural e proteção firme.",
};

function getLocalHourMinute(
  date: Date,
  timezone: string
): { hour: number; minute: number } {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    }).formatToParts(date);
    const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "12") % 24;
    const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
    return { hour, minute };
  } catch {
    return { hour: date.getHours(), minute: date.getMinutes() };
  }
}

/**
 * Calcula a hora planetária atual usando nascer/pôr do sol reais via astronomy-engine
 * (com fallback seguro para 06:00/18:00 locais caso o observador esteja em latitude extrema).
 */
export function calculateCurrentPlanetaryHour(
  date: Date = new Date(),
  latitude: number = -23.5505,
  longitude: number = -46.6333,
  timezone: string = "America/Sao_Paulo"
): PlanetaryHourInfo {
  const dayInfo = getPlanetaryDayForDate(date, timezone);
  const startIndex = CHALDEAN_ORDER.indexOf(dayInfo.planet);

  const nowMs = date.getTime();
  let sunriseMs: number | null = null;
  let sunsetMs: number | null = null;
  let nextSunriseMs: number | null = null;

  try {
    const observer = new Astronomy.Observer(latitude, longitude, 0);
    const lookback = new Date(nowMs - 24 * 3600 * 1000);
    const rise1 = Astronomy.SearchRiseSet(
      Astronomy.Body.Sun,
      observer,
      +1,
      lookback,
      2
    );

    if (rise1) {
      // Busca o nascer do sol mais recente <= nowMs
      let currentRise = rise1;
      if (currentRise.date.getTime() > nowMs) {
        const earlier = Astronomy.SearchRiseSet(
          Astronomy.Body.Sun,
          observer,
          +1,
          new Date(nowMs - 48 * 3600 * 1000),
          2
        );
        if (earlier && earlier.date.getTime() <= nowMs) {
          currentRise = earlier;
        }
      }

      const setAfterRise = Astronomy.SearchRiseSet(
        Astronomy.Body.Sun,
        observer,
        -1,
        currentRise.date,
        2
      );
      const riseAfterSet = setAfterRise
        ? Astronomy.SearchRiseSet(
            Astronomy.Body.Sun,
            observer,
            +1,
            setAfterRise.date,
            2
          )
        : null;

      if (
        setAfterRise &&
        riseAfterSet &&
        nowMs >= currentRise.date.getTime() &&
        nowMs < riseAfterSet.date.getTime()
      ) {
        sunriseMs = currentRise.date.getTime();
        sunsetMs = setAfterRise.date.getTime();
        nextSunriseMs = riseAfterSet.date.getTime();
      }
    }
  } catch {
    // Fallback para cálculo horário local 06:00–18:00
  }

  let hourIndex = 0;
  let isDaytime = true;
  let startsAt: Date;
  let endsAt: Date;

  if (sunriseMs !== null && sunsetMs !== null && nextSunriseMs !== null) {
    if (nowMs < sunsetMs) {
      isDaytime = true;
      const dayHourLen = (sunsetMs - sunriseMs) / 12;
      hourIndex = Math.min(11, Math.max(0, Math.floor((nowMs - sunriseMs) / dayHourLen)));
      startsAt = new Date(sunriseMs + hourIndex * dayHourLen);
      endsAt = new Date(sunriseMs + (hourIndex + 1) * dayHourLen);
    } else {
      isDaytime = false;
      const nightHourLen = (nextSunriseMs - sunsetMs) / 12;
      const nightIdx = Math.min(
        11,
        Math.max(0, Math.floor((nowMs - sunsetMs) / nightHourLen))
      );
      hourIndex = 12 + nightIdx;
      startsAt = new Date(sunsetMs + nightIdx * nightHourLen);
      endsAt = new Date(sunsetMs + (nightIdx + 1) * nightHourLen);
    }
  } else {
    const { hour } = getLocalHourMinute(date, timezone);
    if (hour >= 6 && hour < 18) {
      isDaytime = true;
      hourIndex = hour - 6;
    } else {
      isDaytime = false;
      hourIndex = hour >= 18 ? 12 + (hour - 18) : 18 + hour;
    }
    startsAt = new Date(nowMs);
    startsAt.setMinutes(0, 0, 0);
    endsAt = new Date(startsAt.getTime() + 3600 * 1000);
  }

  const planet = CHALDEAN_ORDER[(startIndex + hourIndex) % CHALDEAN_ORDER.length];

  return {
    planet,
    hourIndex,
    isDaytime,
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
    dayPlanet: dayInfo.planet,
    weekdayName: dayInfo.weekdayName,
    alignmentSummary: PLANET_ALIGNMENT_SUMMARY[planet],
  };
}

function getIsoWeekNumber(date: Date): number {
  const utc = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
  );
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  return Math.ceil(((utc.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

function scoreRitual(
  ritual: CatalogRitual,
  planetaryHour: PlanetaryHourInfo,
  moonPhase: MoonPhaseData,
  weekdayIndex: number
): { score: number; matchReasons: string[] } {
  let score = 40;
  const matchReasons: string[] = [];

  if (ritual.idealPlanets.includes(planetaryHour.planet)) {
    score += 30;
    matchReasons.push(`Hora de ${planetaryHour.planet}`);
  }

  if (ritual.idealPlanets.includes(planetaryHour.dayPlanet)) {
    score += 12;
    matchReasons.push(`Dia de ${planetaryHour.dayPlanet}`);
  }

  if (ritual.moonPhases.includes(moonPhase.slug)) {
    score += 20;
    matchReasons.push(moonPhase.name);
  }

  if (ritual.idealDays.includes(weekdayIndex)) {
    score += 10;
  }

  if (matchReasons.length === 0) {
    matchReasons.push("Prática atemporal de alinhamento");
  }

  return { score: Math.min(100, score), matchReasons };
}

export interface BuildRitualRecommendationParams {
  catalog: CatalogRitual[];
  tier: "free" | "premium" | "master";
  categoryFilter?: RitualCategory;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  date?: Date;
}

export function buildRitualRecommendation({
  catalog,
  tier,
  categoryFilter,
  latitude = -23.5505,
  longitude = -46.6333,
  timezone = "America/Sao_Paulo",
  date = new Date(),
}: BuildRitualRecommendationParams): RitualRecommendation {
  const isPremium = tier === "premium" || tier === "master";
  const moonPhase = getCurrentMoonPhase(date);
  const planetaryHour = calculateCurrentPlanetaryHour(
    date,
    latitude,
    longitude,
    timezone
  );
  const dayInfo = getPlanetaryDayForDate(date, timezone);

  // Seleciona 1 ritual gratuito da semana de forma determinística
  const freeEligible = catalog.filter((r) => r.minTier === "free");
  const weeklyPool = freeEligible.length > 0 ? freeEligible : catalog;
  const weekNum = getIsoWeekNumber(date);
  const weeklyFreeRitual =
    weeklyPool[weekNum % weeklyPool.length] ?? catalog[0];

  const scoredAll: ScoredRitual[] = catalog.map((ritual) => {
    const { score, matchReasons } = scoreRitual(
      ritual,
      planetaryHour,
      moonPhase,
      dayInfo.weekdayIndex
    );
    const locked = !isPremium && ritual.id !== weeklyFreeRitual.id;

    return {
      ...ritual,
      compatibilityScore: score,
      matchReasons,
      locked,
    };
  });

  const sortByScore = (a: ScoredRitual, b: ScoredRitual) =>
    b.compatibilityScore - a.compatibilityScore;

  const ritualsByCategory: Record<RitualCategory, ScoredRitual[]> = {
    prosperidade: scoredAll
      .filter((r) => r.category === "prosperidade")
      .sort(sortByScore),
    autoestima: scoredAll
      .filter((r) => r.category === "autoestima")
      .sort(sortByScore),
    protecao: scoredAll
      .filter((r) => r.category === "protecao")
      .sort(sortByScore),
  };

  let recommendedRitual: ScoredRitual;
  if (!isPremium) {
    recommendedRitual =
      scoredAll.find((r) => r.id === weeklyFreeRitual.id) ?? scoredAll[0];
  } else if (categoryFilter && ritualsByCategory[categoryFilter].length > 0) {
    recommendedRitual = ritualsByCategory[categoryFilter][0];
  } else {
    recommendedRitual = [...scoredAll].sort(sortByScore)[0];
  }

  return {
    date: getLocalIsoDate(date, timezone),
    tier,
    planetaryHour,
    moonPhase,
    recommendedRitual,
    ritualsByCategory,
    weeklyFreeRitualId: weeklyFreeRitual.id,
    calculatedAt: date.toISOString(),
  };
}
