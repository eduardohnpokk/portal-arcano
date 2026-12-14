import * as Astronomy from "astronomy-engine";
import { find as findTimezone } from "geo-tz";
import cityTimezones from "city-timezones";
import type {
  AspectType,
  AstroAspect,
  DailyTransitsData,
  HouseCusp,
  MoonPhaseData,
  NatalChartData,
  PlanetPosition,
  SeasonData,
  TransitAspect,
} from "@/types";

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export const ZODIAC_SIGNS = [
  "Áries",
  "Touro",
  "Gêmeos",
  "Câncer",
  "Leão",
  "Virgem",
  "Libra",
  "Escorpião",
  "Sagitário",
  "Capricórnio",
  "Aquário",
  "Peixes",
] as const;

interface TrackedBody {
  key: string;
  label: string;
  body: Astronomy.Body;
}

const TRACKED_BODIES: TrackedBody[] = [
  { key: "Sun", label: "Sol", body: Astronomy.Body.Sun },
  { key: "Moon", label: "Lua", body: Astronomy.Body.Moon },
  { key: "Mercury", label: "Mercúrio", body: Astronomy.Body.Mercury },
  { key: "Venus", label: "Vênus", body: Astronomy.Body.Venus },
  { key: "Mars", label: "Marte", body: Astronomy.Body.Mars },
  { key: "Jupiter", label: "Júpiter", body: Astronomy.Body.Jupiter },
  { key: "Saturn", label: "Saturno", body: Astronomy.Body.Saturn },
  { key: "Uranus", label: "Urano", body: Astronomy.Body.Uranus },
  { key: "Neptune", label: "Netuno", body: Astronomy.Body.Neptune },
  { key: "Pluto", label: "Plutão", body: Astronomy.Body.Pluto },
];

interface AspectDefinition {
  type: AspectType;
  label: string;
  exactAngle: number;
  natalOrb: number;
  transitOrb: number;
}

const ASPECT_DEFINITIONS: AspectDefinition[] = [
  { type: "conjuncao", label: "Conjunção", exactAngle: 0, natalOrb: 8, transitOrb: 3 },
  { type: "sextil", label: "Sextil", exactAngle: 60, natalOrb: 6, transitOrb: 2 },
  { type: "quadratura", label: "Quadratura", exactAngle: 90, natalOrb: 7, transitOrb: 3 },
  { type: "trigono", label: "Trígono", exactAngle: 120, natalOrb: 8, transitOrb: 3 },
  { type: "oposicao", label: "Oposição", exactAngle: 180, natalOrb: 8, transitOrb: 3 },
];

// Fallback offline para capitais/estados brasileiros caso uma cidade pequena não conste em city-timezones
const BRAZIL_STATE_COORDS: Record<string, { lat: number; lng: number }> = {
  ac: { lat: -9.97499, lng: -67.8243 },
  acre: { lat: -9.97499, lng: -67.8243 },
  al: { lat: -9.66599, lng: -35.735 },
  alagoas: { lat: -9.66599, lng: -35.735 },
  ap: { lat: 0.034934, lng: -51.0694 },
  amapa: { lat: 0.034934, lng: -51.0694 },
  am: { lat: -3.11903, lng: -60.0217 },
  amazonas: { lat: -3.11903, lng: -60.0217 },
  ba: { lat: -12.9714, lng: -38.5014 },
  bahia: { lat: -12.9714, lng: -38.5014 },
  ce: { lat: -3.71722, lng: -38.5433 },
  ceara: { lat: -3.71722, lng: -38.5433 },
  df: { lat: -15.7939, lng: -47.8828 },
  "distrito federal": { lat: -15.7939, lng: -47.8828 },
  es: { lat: -20.3155, lng: -40.3128 },
  "espirito santo": { lat: -20.3155, lng: -40.3128 },
  go: { lat: -16.6869, lng: -49.2648 },
  goias: { lat: -16.6869, lng: -49.2648 },
  ma: { lat: -2.53073, lng: -44.3068 },
  maranhao: { lat: -2.53073, lng: -44.3068 },
  mt: { lat: -15.601, lng: -56.0974 },
  "mato grosso": { lat: -15.601, lng: -56.0974 },
  ms: { lat: -20.4697, lng: -54.6201 },
  "mato grosso do sul": { lat: -20.4697, lng: -54.6201 },
  mg: { lat: -19.9167, lng: -43.9345 },
  "minas gerais": { lat: -19.9167, lng: -43.9345 },
  pa: { lat: -1.45583, lng: -48.5044 },
  para: { lat: -1.45583, lng: -48.5044 },
  pb: { lat: -7.1195, lng: -34.845 },
  paraiba: { lat: -7.1195, lng: -34.845 },
  pr: { lat: -25.4284, lng: -49.2733 },
  parana: { lat: -25.4284, lng: -49.2733 },
  pe: { lat: -8.04756, lng: -34.877 },
  pernambuco: { lat: -8.04756, lng: -34.877 },
  pi: { lat: -5.08921, lng: -42.8016 },
  piaui: { lat: -5.08921, lng: -42.8016 },
  rj: { lat: -22.9068, lng: -43.1729 },
  "rio de janeiro": { lat: -22.9068, lng: -43.1729 },
  rn: { lat: -5.79448, lng: -35.211 },
  "rio grande do norte": { lat: -5.79448, lng: -35.211 },
  rs: { lat: -30.0346, lng: -51.2177 },
  "rio grande do sul": { lat: -30.0346, lng: -51.2177 },
  ro: { lat: -8.76116, lng: -63.9004 },
  rondonia: { lat: -8.76116, lng: -63.9004 },
  rr: { lat: 2.82351, lng: -60.6758 },
  roraima: { lat: 2.82351, lng: -60.6758 },
  sc: { lat: -27.5954, lng: -48.548 },
  "santa catarina": { lat: -27.5954, lng: -48.548 },
  sp: { lat: -23.5505, lng: -46.6333 },
  "sao paulo": { lat: -23.5505, lng: -46.6333 },
  se: { lat: -10.9472, lng: -37.0731 },
  sergipe: { lat: -10.9472, lng: -37.0731 },
  to: { lat: -10.1689, lng: -48.3317 },
  tocantins: { lat: -10.1689, lng: -48.3317 },
};

function normalize360(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function signedAngleDiff(a: number, b: number): number {
  let diff = normalize360(a - b);
  if (diff > 180) diff -= 360;
  return diff;
}

function angularSeparation(lonA: number, lonB: number): number {
  const diff = Math.abs(normalize360(lonA - lonB));
  return diff > 180 ? 360 - diff : diff;
}

function roundTo(val: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(val * factor) / factor;
}

function normalizeLookupText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function longitudeToSign(longitude: number): {
  sign: string;
  signIndex: number;
  degree: number;
  minute: number;
} {
  const lon = normalize360(longitude);
  const signIndex = Math.floor(lon / 30) % 12;
  const degInSign = lon - signIndex * 30;
  const degree = Math.floor(degInSign);
  const minute = Math.floor((degInSign - degree) * 60);
  return {
    sign: ZODIAC_SIGNS[signIndex],
    signIndex,
    degree: roundTo(degInSign, 2),
    minute,
  };
}

export interface ResolvedLocation {
  latitude: number;
  longitude: number;
  timezone: string;
}

/**
 * Resolve offline coordenadas (latitude/longitude) e fuso horário IANA via city-timezones + geo-tz.
 */
export function resolveBirthLocation(input: {
  birthCity: string;
  birthState: string;
  birthCountry: string;
  latitude?: number | null;
  longitude?: number | null;
  timezone?: string | null;
}): ResolvedLocation {
  let lat = typeof input.latitude === "number" && Number.isFinite(input.latitude)
    ? input.latitude
    : null;
  let lng = typeof input.longitude === "number" && Number.isFinite(input.longitude)
    ? input.longitude
    : null;

  if (lat === null || lng === null) {
    const cityNorm = normalizeLookupText(input.birthCity);
    const stateNorm = normalizeLookupText(input.birthState);
    const countryNorm = normalizeLookupText(input.birthCountry);

    const countryAliases: Record<string, string[]> = {
      brasil: ["brazil", "br"],
      brazil: ["brazil", "br"],
      portugal: ["portugal", "pt"],
      "estados unidos": ["united states of america", "us", "usa"],
      eua: ["united states of america", "us", "usa"],
      argentina: ["argentina", "ar"],
    };
    const acceptedCountries = countryAliases[countryNorm] ?? [countryNorm];

    // 1. Busca exata na tabela offline city-timezones
    const matches = cityTimezones.cityMapping.filter((entry) => {
      const entryCity = normalizeLookupText(entry.city_ascii || entry.city || "");
      return entryCity === cityNorm;
    });

    let bestMatch =
      matches.find((entry) => {
        const entryCountry = normalizeLookupText(entry.country || "");
        const entryIso2 = normalizeLookupText(entry.iso2 || "");
        const entryProvince = normalizeLookupText(entry.province || "");
        const countryOk =
          acceptedCountries.includes(entryCountry) ||
          acceptedCountries.includes(entryIso2);
        const stateOk =
          !stateNorm ||
          entryProvince === stateNorm ||
          entryProvince.includes(stateNorm) ||
          stateNorm.includes(entryProvince);
        return countryOk && stateOk;
      }) ??
      matches.find((entry) => {
        const entryCountry = normalizeLookupText(entry.country || "");
        const entryIso2 = normalizeLookupText(entry.iso2 || "");
        return (
          acceptedCountries.includes(entryCountry) ||
          acceptedCountries.includes(entryIso2)
        );
      }) ??
      matches[0];

    // 2. Fallback por findFromCityStateProvince
    if (!bestMatch) {
      const query = `${input.birthCity} ${input.birthState}`.trim();
      const fuzzy = cityTimezones.findFromCityStateProvince(query);
      if (fuzzy.length > 0) {
        bestMatch = fuzzy[0];
      }
    }

    if (bestMatch && Number.isFinite(bestMatch.lat) && Number.isFinite(bestMatch.lng)) {
      lat = bestMatch.lat;
      lng = bestMatch.lng;
    } else if (
      acceptedCountries.includes("brazil") ||
      acceptedCountries.includes("br")
    ) {
      const stateFallback = BRAZIL_STATE_COORDS[stateNorm] ?? BRAZIL_STATE_COORDS.sp;
      lat = stateFallback.lat;
      lng = stateFallback.lng;
    } else {
      // Fallback neutro (São Paulo) se cidade/país não existir na base offline
      lat = -23.5505;
      lng = -46.6333;
    }
  }

  let tz = input.timezone?.trim() || null;
  if (!tz) {
    try {
      const tzList = findTimezone(lat, lng);
      tz = tzList[0] ?? "America/Sao_Paulo";
    } catch {
      tz = "America/Sao_Paulo";
    }
  }

  return {
    latitude: roundTo(lat, 6),
    longitude: roundTo(lng, 6),
    timezone: tz,
  };
}

/**
 * Converte data/hora civil local (YYYY-MM-DD + HH:mm) em um fuso IANA para Date UTC exato.
 */
export function localDateTimeToUtcDate(
  birthDate: string,
  birthTime: string | null,
  timezone: string
): Date {
  const [yearStr, monthStr, dayStr] = birthDate.split("-");
  const year = Number.parseInt(yearStr, 10);
  const month = Number.parseInt(monthStr, 10);
  const day = Number.parseInt(dayStr, 10);

  let hour = 12;
  let minute = 0;
  if (birthTime && /^\d{1,2}:\d{2}/.test(birthTime.trim())) {
    const [hStr, mStr] = birthTime.trim().split(":");
    hour = Number.parseInt(hStr, 10);
    minute = Number.parseInt(mStr, 10);
  }

  const targetUtcAsWall = Date.UTC(year, month - 1, day, hour, minute, 0);

  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
  } catch {
    return new Date(targetUtcAsWall);
  }

  const getWallMs = (utcMs: number): number => {
    const parts = formatter.formatToParts(new Date(utcMs));
    const map: Record<string, number> = {};
    for (const p of parts) {
      if (p.type !== "literal") {
        map[p.type] = Number.parseInt(p.value, 10);
      }
    }
    const h = map.hour === 24 ? 0 : map.hour;
    return Date.UTC(map.year, map.month - 1, map.day, h, map.minute, map.second);
  };

  // Duas iterações garantem convergência mesmo em fronteiras de horário de verão
  let guess = targetUtcAsWall;
  for (let i = 0; i < 2; i++) {
    const wall = getWallMs(guess);
    const diff = targetUtcAsWall - wall;
    guess += diff;
  }

  return new Date(guess);
}

/**
 * Calcula longitude eclíptica tropical aparente (equinócio verdadeiro da data) para qualquer astro.
 */
function getTropicalLongitude(body: Astronomy.Body, time: Astronomy.AstroTime): number {
  if (body === Astronomy.Body.Sun) {
    return normalize360(Astronomy.SunPosition(time).elon);
  }

  if (body === Astronomy.Body.Moon) {
    return normalize360(Astronomy.EclipticGeoMoon(time).lon);
  }

  // Planetas: vetor geocêntrico J2000 com aberração -> rotaciona para equador/equinócio verdadeiro da data -> eclíptica da data
  const vecEqj = Astronomy.GeoVector(body, time, true);
  const rotEqjToEqd = Astronomy.Rotation_EQJ_EQD(time);
  const vecEqd = Astronomy.RotateVector(rotEqjToEqd, vecEqj);
  const eps = Astronomy.e_tilt(time).tobl * DEG2RAD;

  const xEcl = vecEqd.x;
  const yEcl = vecEqd.y * Math.cos(eps) + vecEqd.z * Math.sin(eps);
  return normalize360(Math.atan2(yEcl, xEcl) * RAD2DEG);
}

/**
 * Calcula posições planetárias reais e velocidade/retrogradação para um instante UTC.
 */
export function calculatePlanetPositions(dateUtc: Date): PlanetPosition[] {
  const time = Astronomy.MakeTime(dateUtc);
  const dtHours = 1;
  const timePrev = Astronomy.MakeTime(new Date(dateUtc.getTime() - dtHours * 3600_000));
  const timeNext = Astronomy.MakeTime(new Date(dateUtc.getTime() + dtHours * 3600_000));

  return TRACKED_BODIES.map(({ label, body }) => {
    const lon = getTropicalLongitude(body, time);
    const lonPrev = getTropicalLongitude(body, timePrev);
    const lonNext = getTropicalLongitude(body, timeNext);

    const deltaDeg = signedAngleDiff(lonNext, lonPrev);
    const speedDegPerDay = (deltaDeg / (2 * dtHours)) * 24;
    const retrograde =
      body !== Astronomy.Body.Sun &&
      body !== Astronomy.Body.Moon &&
      speedDegPerDay < 0;

    const signInfo = longitudeToSign(lon);

    return {
      body: label,
      longitude: roundTo(lon, 4),
      sign: signInfo.sign,
      degree: signInfo.degree,
      minute: signInfo.minute,
      retrograde,
      speedDegPerDay: roundTo(speedDegPerDay, 4),
    };
  });
}

/**
 * Calcula Ascendente (ASC), Meio do Céu (MC) e cúspides das 12 casas (Placidus com fallback Equal acima de ±66°).
 */
export function calculateHouses(
  dateUtc: Date,
  latitude: number,
  longitude: number
): {
  ascendantLongitude: number;
  midheavenLongitude: number;
  houseSystem: "placidus" | "equal";
  houses: HouseCusp[];
} {
  const time = Astronomy.MakeTime(dateUtc);
  const gastHours = Astronomy.SiderealTime(time);
  const ramcDeg = normalize360(gastHours * 15 + longitude);
  const ramc = ramcDeg * DEG2RAD;
  const eps = Astronomy.e_tilt(time).tobl * DEG2RAD;
  const phi = latitude * DEG2RAD;

  // Meio do Céu (MC)
  const mcDeg = normalize360(
    Math.atan2(Math.sin(ramc), Math.cos(ramc) * Math.cos(eps)) * RAD2DEG
  );

  // Ascendente (ASC)
  const ascDeg = normalize360(
    Math.atan2(
      Math.cos(ramc),
      -(Math.sin(eps) * Math.tan(phi) + Math.cos(eps) * Math.sin(ramc))
    ) * RAD2DEG
  );

  const cusps = new Array<number>(12);
  let houseSystem: "placidus" | "equal" = "placidus";

  if (Math.abs(latitude) >= 66) {
    houseSystem = "equal";
    for (let i = 0; i < 12; i++) {
      cusps[i] = normalize360(ascDeg + i * 30);
    }
  } else {
    // Placidus iterativo para casas intermediárias (11, 12, 2, 3)
    const placidusCusp = (f: number, isNocturnal: boolean, initialRa: number): number => {
      let ra = initialRa;
      for (let iter = 0; iter < 40; iter++) {
        const decl = Math.atan(Math.tan(eps) * Math.sin(ra));
        const sinAd = Math.tan(phi) * Math.tan(decl);
        if (Math.abs(sinAd) >= 1) {
          return Number.NaN;
        }
        const ad = Math.asin(sinAd);
        const nextRa = isNocturnal
          ? ramc + Math.PI + f * (Math.PI / 2 - ad)
          : ramc + f * (Math.PI / 2 + ad);
        if (Math.abs(nextRa - ra) < 1e-8) {
          ra = nextRa;
          break;
        }
        ra = nextRa;
      }
      return normalize360(
        Math.atan2(Math.sin(ra), Math.cos(ra) * Math.cos(eps)) * RAD2DEG
      );
    };

    const h11 = placidusCusp(1 / 3, false, ramc + Math.PI / 6);
    const h12 = placidusCusp(2 / 3, false, ramc + Math.PI / 3);
    const h2 = placidusCusp(-2 / 3, true, ramc + Math.PI - Math.PI / 3);
    const h3 = placidusCusp(-1 / 3, true, ramc + Math.PI - Math.PI / 6);

    if ([h11, h12, h2, h3].some((v) => Number.isNaN(v))) {
      houseSystem = "equal";
      for (let i = 0; i < 12; i++) {
        cusps[i] = normalize360(ascDeg + i * 30);
      }
    } else {
      cusps[0] = ascDeg; // Casa 1 (ASC)
      cusps[1] = h2;
      cusps[2] = h3;
      cusps[3] = normalize360(mcDeg + 180); // Casa 4 (IC)
      cusps[4] = normalize360(h11 + 180); // Casa 5
      cusps[5] = normalize360(h12 + 180); // Casa 6
      cusps[6] = normalize360(ascDeg + 180); // Casa 7 (DSC)
      cusps[7] = normalize360(h2 + 180); // Casa 8
      cusps[8] = normalize360(h3 + 180); // Casa 9
      cusps[9] = mcDeg; // Casa 10 (MC)
      cusps[10] = h11; // Casa 11
      cusps[11] = h12; // Casa 12
    }
  }

  const houses: HouseCusp[] = cusps.map((lon, idx) => {
    const info = longitudeToSign(lon);
    return {
      house: idx + 1,
      longitude: roundTo(lon, 4),
      sign: info.sign,
      degree: info.degree,
    };
  });

  return {
    ascendantLongitude: roundTo(ascDeg, 4),
    midheavenLongitude: roundTo(mcDeg, 4),
    houseSystem,
    houses,
  };
}

function findHouseForLongitude(longitude: number, houses: HouseCusp[]): number {
  const lon = normalize360(longitude);
  for (let i = 0; i < houses.length; i++) {
    const start = houses[i].longitude;
    const end = houses[(i + 1) % houses.length].longitude;
    const span = normalize360(end - start);
    const offset = normalize360(lon - start);
    if (offset < span) {
      return houses[i].house;
    }
  }
  return 1;
}

/**
 * Calcula aspectos maiores entre planetas natais, indicando se são aplicativos ou separativos.
 */
export function calculateNatalAspects(planets: PlanetPosition[]): AstroAspect[] {
  const aspects: AstroAspect[] = [];
  const stepDays = 1 / 24; // 1 hora para testar aproximação vs separação

  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const a = planets[i];
      const b = planets[j];
      const sepNow = angularSeparation(a.longitude, b.longitude);

      for (const def of ASPECT_DEFINITIONS) {
        const orbNow = Math.abs(sepNow - def.exactAngle);
        if (orbNow <= def.natalOrb) {
          const nextLonA = normalize360(a.longitude + (a.speedDegPerDay ?? 0) * stepDays);
          const nextLonB = normalize360(b.longitude + (b.speedDegPerDay ?? 0) * stepDays);
          const sepNext = angularSeparation(nextLonA, nextLonB);
          const orbNext = Math.abs(sepNext - def.exactAngle);

          aspects.push({
            bodyA: a.body,
            bodyB: b.body,
            type: def.type,
            label: def.label,
            exactAngle: def.exactAngle,
            angle: roundTo(sepNow, 2),
            orb: roundTo(orbNow, 2),
            applying: orbNext < orbNow,
          });
          break;
        }
      }
    }
  }

  return aspects.sort((x, y) => x.orb - y.orb);
}

/**
 * Calcula o Mapa Natal completo 100% determinístico.
 */
export function calculateNatalChart(params: {
  birthDate: string;
  birthTime: string | null;
  birthTimeUnknown: boolean;
  latitude: number;
  longitude: number;
  timezone: string;
}): NatalChartData {
  const effectiveTime = params.birthTimeUnknown ? "12:00" : params.birthTime;
  const dateUtc = localDateTimeToUtcDate(
    params.birthDate,
    effectiveTime,
    params.timezone
  );

  const planets = calculatePlanetPositions(dateUtc);
  let ascendantSign: string | null = null;
  let ascendantLongitude: number | null = null;
  let midheavenSign: string | null = null;
  let midheavenLongitude: number | null = null;
  let houseSystem: "placidus" | "equal" | null = null;
  let houses: HouseCusp[] = [];

  if (!params.birthTimeUnknown) {
    const houseCalc = calculateHouses(dateUtc, params.latitude, params.longitude);
    ascendantLongitude = houseCalc.ascendantLongitude;
    ascendantSign = longitudeToSign(ascendantLongitude).sign;
    midheavenLongitude = houseCalc.midheavenLongitude;
    midheavenSign = longitudeToSign(midheavenLongitude).sign;
    houseSystem = houseCalc.houseSystem;
    houses = houseCalc.houses;

    for (const planet of planets) {
      planet.house = findHouseForLongitude(planet.longitude, houses);
    }
  }

  const aspects = calculateNatalAspects(planets);
  const sun = planets.find((p) => p.body === "Sol")!;
  const moon = planets.find((p) => p.body === "Lua")!;

  return {
    sunSign: sun.sign,
    moonSign: moon.sign,
    ascendantSign,
    ascendantLongitude,
    midheavenSign,
    midheavenLongitude,
    houseSystem,
    houses,
    planets,
    aspects,
    birthTimeUnknown: params.birthTimeUnknown,
    utcTimestamp: dateUtc.toISOString(),
    calculatedAt: new Date().toISOString(),
  };
}

/**
 * Fase lunar atual exata usando Astronomy.MoonPhase e Astronomy.Illumination.
 */
export function getCurrentMoonPhase(date: Date = new Date()): MoonPhaseData {
  const time = Astronomy.MakeTime(date);
  const phaseAngle = normalize360(Astronomy.MoonPhase(time));
  const illumination = Astronomy.Illumination(Astronomy.Body.Moon, time).phase_fraction;
  const waxing = phaseAngle < 180;

  let name: string;
  let slug: MoonPhaseData["slug"];

  if (phaseAngle < 22.5 || phaseAngle >= 337.5) {
    name = "Lua Nova";
    slug = "lua_nova";
  } else if (phaseAngle < 67.5) {
    name = "Lua Crescente";
    slug = "lua_crescente";
  } else if (phaseAngle < 112.5) {
    name = "Quarto Crescente";
    slug = "quarto_crescente";
  } else if (phaseAngle < 157.5) {
    name = "Gibosa Crescente";
    slug = "gibosa_crescente";
  } else if (phaseAngle < 202.5) {
    name = "Lua Cheia";
    slug = "lua_cheia";
  } else if (phaseAngle < 247.5) {
    name = "Gibosa Minguante";
    slug = "gibosa_minguante";
  } else if (phaseAngle < 292.5) {
    name = "Quarto Minguante";
    slug = "quarto_minguante";
  } else {
    name = "Lua Minguante";
    slug = "lua_minguante";
  }

  return {
    phaseAngle: roundTo(phaseAngle, 2),
    illumination: roundTo(illumination, 4),
    name,
    slug,
    waxing,
    calculatedAt: date.toISOString(),
  };
}

/**
 * Estação astronômica exata do ano por hemisfério usando Astronomy.Seasons.
 */
export function getSeasonForDate(
  date: Date = new Date(),
  latitude: number = -23.5505
): SeasonData {
  const hemisphere: "north" | "south" = latitude < 0 ? "south" : "north";
  const year = date.getUTCFullYear();
  const seasons = Astronomy.Seasons(year);

  const t = date.getTime();
  const mar = seasons.mar_equinox.date.getTime();
  const jun = seasons.jun_solstice.date.getTime();
  const sep = seasons.sep_equinox.date.getTime();
  const dec = seasons.dec_solstice.date.getTime();

  let northSeason: SeasonData["season"];
  if (t >= mar && t < jun) {
    northSeason = "Primavera";
  } else if (t >= jun && t < sep) {
    northSeason = "Verão";
  } else if (t >= sep && t < dec) {
    northSeason = "Outono";
  } else {
    northSeason = "Inverno";
  }

  const southMap: Record<SeasonData["season"], SeasonData["season"]> = {
    Primavera: "Outono",
    Verão: "Inverno",
    Outono: "Primavera",
    Inverno: "Verão",
  };

  const slugMap: Record<SeasonData["season"], SeasonData["slug"]> = {
    Primavera: "primavera",
    Verão: "verao",
    Outono: "outono",
    Inverno: "inverno",
  };

  const season = hemisphere === "south" ? southMap[northSeason] : northSeason;

  return {
    hemisphere,
    season,
    slug: slugMap[season],
    year,
    marchEquinox: seasons.mar_equinox.date.toISOString(),
    juneSolstice: seasons.jun_solstice.date.toISOString(),
    septemberEquinox: seasons.sep_equinox.date.toISOString(),
    decemberSolstice: seasons.dec_solstice.date.toISOString(),
  };
}

/**
 * Calcula trânsitos planetários do dia cruzados com o Mapa Natal do usuário.
 */
export function calculateDailyTransits(
  natalChart: NatalChartData,
  date: Date = new Date(),
  latitude: number = -23.5505
): DailyTransitsData {
  const transitPlanets = calculatePlanetPositions(date);
  const aspectsToNatal: TransitAspect[] = [];
  const stepDays = 1 / 24;

  for (const transit of transitPlanets) {
    for (const natal of natalChart.planets) {
      const sepNow = angularSeparation(transit.longitude, natal.longitude);

      for (const def of ASPECT_DEFINITIONS) {
        const orbNow = Math.abs(sepNow - def.exactAngle);
        if (orbNow <= def.transitOrb) {
          const nextTransitLon = normalize360(
            transit.longitude + (transit.speedDegPerDay ?? 0) * stepDays
          );
          const sepNext = angularSeparation(nextTransitLon, natal.longitude);
          const orbNext = Math.abs(sepNext - def.exactAngle);

          aspectsToNatal.push({
            transitBody: transit.body,
            natalBody: natal.body,
            type: def.type,
            label: def.label,
            exactAngle: def.exactAngle,
            angle: roundTo(sepNow, 2),
            orb: roundTo(orbNow, 2),
            applying: orbNext < orbNow,
            transitRetrograde: transit.retrograde,
          });
          break;
        }
      }
    }
  }

  aspectsToNatal.sort((a, b) => a.orb - b.orb);

  return {
    date: date.toISOString(),
    moonPhase: getCurrentMoonPhase(date),
    season: getSeasonForDate(date, latitude),
    planets: transitPlanets,
    aspectsToNatal,
  };
}
