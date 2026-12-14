export type UserRole = "user" | "master";

export type SubscriptionTier = "free" | "premium";

export type SubscriptionStatus = "active" | "past_due" | "canceled";

export type GenderIdentity =
  | "feminino"
  | "masculino"
  | "nao_binario"
  | "outro"
  | "prefiro_nao_informar";

export type InterestedInOption =
  | "feminino"
  | "masculino"
  | "todos"
  | "nenhum";

export type ChatIntentOption =
  | "amizade_espiritual"
  | "troca_oracular"
  | "conexao_amorosa"
  | "apenas_estudos";

export interface HealthFlags {
  pregnant: boolean;
  hypertensive: boolean;
  allergies: string[];
}

export interface UserProfile {
  fullNameBirth: string;
  displayName: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string | null; // HH:mm or null when birthTimeUnknown is true
  birthTimeUnknown: boolean;
  birthCity: string;
  birthState: string;
  birthCountry: string;
  latitude: number | null;
  longitude: number | null;
  timezone: string | null;
  gender: GenderIdentity;
  interestedIn: InterestedInOption;
  chatIntent: ChatIntentOption;
  discoverableInChat: boolean;
  healthFlags: HealthFlags;
  profileLocked: boolean;
}

export interface UserSubscription {
  tier: SubscriptionTier;
  status: SubscriptionStatus;
  mpSubscriptionId: string | null;
  validUntil: string | null; // ISO timestamp
}

export interface UserQuotas {
  lastResetDate: string; // YYYY-MM-DD
  oraclesUsedToday: number;
  streakDays: number;
}

export type AspectType =
  | "conjuncao"
  | "sextil"
  | "quadratura"
  | "trigono"
  | "oposicao";

export interface PlanetPosition {
  body: string;
  longitude: number;
  sign: string;
  degree: number;
  minute?: number;
  retrograde: boolean;
  speedDegPerDay?: number;
  house?: number;
}

export interface HouseCusp {
  house: number;
  longitude: number;
  sign: string;
  degree: number;
}

export interface AstroAspect {
  bodyA: string;
  bodyB: string;
  type: AspectType;
  label: string;
  exactAngle: number;
  angle: number;
  orb: number;
  applying: boolean;
}

export interface MoonPhaseData {
  phaseAngle: number; // 0..360
  illumination: number; // 0..1
  name: string;
  slug:
    | "lua_nova"
    | "lua_crescente"
    | "quarto_crescente"
    | "gibosa_crescente"
    | "lua_cheia"
    | "gibosa_minguante"
    | "quarto_minguante"
    | "lua_minguante";
  waxing: boolean;
  calculatedAt: string;
}

export interface SeasonData {
  hemisphere: "north" | "south";
  season: "Primavera" | "Verão" | "Outono" | "Inverno";
  slug: "primavera" | "verao" | "outono" | "inverno";
  year: number;
  marchEquinox: string;
  juneSolstice: string;
  septemberEquinox: string;
  decemberSolstice: string;
}

export interface TransitAspect {
  transitBody: string;
  natalBody: string;
  type: AspectType;
  label: string;
  exactAngle: number;
  angle: number;
  orb: number;
  applying: boolean;
  transitRetrograde: boolean;
}

export interface DailyTransitsData {
  date: string;
  moonPhase: MoonPhaseData;
  season: SeasonData;
  planets: PlanetPosition[];
  aspectsToNatal: TransitAspect[];
}

export interface NatalChartData {
  sunSign: string;
  moonSign: string;
  ascendantSign: string | null;
  ascendantLongitude?: number | null;
  midheavenSign?: string | null;
  midheavenLongitude?: number | null;
  houseSystem?: "equal" | "placidus" | null;
  houses?: HouseCusp[];
  planets: PlanetPosition[];
  aspects?: AstroAspect[];
  birthTimeUnknown?: boolean;
  utcTimestamp?: string;
  calculatedAt: string;
}

export interface TriangleSequence {
  digit: number;
  sequence: string; // e.g. "333" or "7777"
  length: number;
  rowIndex: number;
  startIndex: number;
}

export interface InvertedTriangleData {
  baseRow: number[];
  rows: number[][];
  apex: number;
  sequences: TriangleSequence[];
}

export interface NumerologySystemResult {
  motivation: number; // Soma das vogais (Alma / Soul Urge)
  impression: number; // Soma das consoantes (Personalidade / Impressão)
  expression: number; // Soma de todas as letras (Expressão)
  destiny: number; // Soma da data de nascimento (Destino / Caminho de Vida)
  karmicLessons: number[]; // Números de 1..9 ausentes no nome
  karmicDebts: number[]; // 13, 14, 16, 19 detectados antes da redução
}

export interface NumerologyCycles {
  personalYear: number;
  personalMonth: number;
  personalDay: number;
  referenceDate: string; // YYYY-MM-DD
}

export interface NumerologyData {
  // Campos principais (Cabalística como referência primária do Portal Arcano)
  lifePath: number;
  destinyNumber: number;
  soulUrge: number;
  personalityNumber: number;
  personalYear: number;
  personalMonth?: number;
  personalDay?: number;
  cabalistic?: NumerologySystemResult;
  pythagorean?: NumerologySystemResult;
  invertedTriangle?: InvertedTriangleData;
  cycles?: NumerologyCycles;
  calculatedAt: string;
}

export interface PersonalArcanaData {
  birthArcana: number; // 1..22
  birthArcanaName: string;
  birthArcanaKeywords?: string[];
  currentYear?: number;
  yearArcana: number; // 1..22
  yearArcanaName: string;
  yearArcanaKeywords?: string[];
  nextYear?: number;
  nextYearArcana?: number; // 1..22
  nextYearArcanaName?: string;
  nextYearArcanaKeywords?: string[];
  calculatedAt: string;
}

export interface FamilyMemberArcanaSummary {
  name: string;
  birthDate: string;
  relationship?: string;
  individualArcana: number;
  arcanaName: string;
}

export interface FamilySystemicArcana {
  members: FamilyMemberArcanaSummary[];
  rawSum: number;
  systemicArcana: number; // 1..22
  systemicArcanaName: string;
  keywords: string[];
  calculatedAt: string;
}

export interface ComputedCore {
  natalChart: NatalChartData | null;
  numerology: NumerologyData | null;
  personalArcana: PersonalArcanaData | null;
}

export interface UserDocument {
  uid?: string;
  email: string;
  role: UserRole;
  profile: UserProfile;
  subscription: UserSubscription;
  quotas: UserQuotas;
  computed_core: ComputedCore;
  createdAt?: string;
  updatedAt?: string;
}

export type OracleSystem =
  | "runas"
  | "iching"
  | "baralho_cigano"
  | "buzios"
  | "tarot";

export type OracleSpreadType = "simple" | "complete";

export interface OracleInterpretation {
  diagnostico: string;
  dinamicaOculta: string;
  alerta: string;
  acaoPratica: string;
}

export interface DrawnRune {
  id: number;
  name: string;
  symbol: string;
  phonetic: string;
  aett: "Freyr" | "Hagal" | "Tyr";
  element: string;
  reversible: boolean;
  isReversed: boolean;
  position: string;
  keywords: string[];
  lightMeaning: string;
  shadowMeaning: string;
}

export interface RunesCastData {
  system: "runas";
  spreadType: OracleSpreadType;
  runes: DrawnRune[];
}

export interface IChingLine {
  position: number; // 1 (base) .. 6 (topo)
  coins: [0 | 1, 0 | 1, 0 | 1];
  value: 6 | 7 | 8 | 9;
  isYang: boolean;
  isChanging: boolean;
}

export interface IChingHexagram {
  number: number; // 1..64
  name: string;
  pinyin: string;
  unicode: string;
  upperTrigram: string;
  lowerTrigram: string;
  judgment: string;
  image: string;
  keywords: string[];
}

export interface IChingCastData {
  system: "iching";
  spreadType: OracleSpreadType;
  lines: IChingLine[];
  changingLines: number[];
  primaryHexagram: IChingHexagram;
  derivedHexagram: IChingHexagram | null;
}

export interface DrawnLenormandCard {
  number: number; // 1..36
  name: string;
  suit: string;
  polarity: "Positiva" | "Neutra" | "Desafiadora";
  role: string;
  keywords: string[];
  meaning: string;
}

export interface LenormandCastData {
  system: "baralho_cigano";
  spreadType: OracleSpreadType;
  cards: DrawnLenormandCard[];
  hiddenCard: DrawnLenormandCard | null;
  hiddenSumRaw: number | null;
}

export interface BuziosCastData {
  system: "buzios";
  spreadType: OracleSpreadType;
  shells: (0 | 1)[]; // 16 conchas: 1 = aberta, 0 = fechada
  openCount: number; // 0..16
  closedCount: number; // 0..16
  oduNumber: number; // 0..16
  oduName: string;
  orixa: string;
  polarity: "Iré" | "Ibi";
  polarityLabel: string;
  traditionalAdvice: string;
  keywords: string[];
}

export type OracleCastData =
  | RunesCastData
  | IChingCastData
  | LenormandCastData
  | BuziosCastData;

export interface OracleReading {
  id?: string;
  system: OracleSystem;
  spreadType: OracleSpreadType;
  question: string;
  drawnSymbols: string[];
  castData: OracleCastData;
  interpretation: OracleInterpretation | string;
  notes?: string;
  createdAt: string;
}

export interface FamilyMember {
  id?: string;
  name: string;
  relationship: string;
  birthDate: string;
  systemicSummary: string;
  resonanceScore?: number;
  createdAt: string;
}

export interface AnnualArcana {
  year: number;
  arcanaNumber: number;
  arcanaName: string;
  personalYearNumber: number;
  themes: string[];
  calculatedAt: string;
}

export type PlanetaryRuler =
  | "Sol"
  | "Lua"
  | "Marte"
  | "Mercúrio"
  | "Júpiter"
  | "Vênus"
  | "Saturno";

export type HerbTemperature = "quente" | "morna" | "fria";

export type HerbExtractionMethod = "decoccao" | "infusao" | "maceracao";

export type BathIntention =
  | "equilibrio"
  | "descarrego"
  | "prosperidade"
  | "amor"
  | "clareza"
  | "sono";

export interface CatalogHerb {
  id: string;
  name: string;
  scientificName: string;
  temperature: HerbTemperature;
  extractionMethod: HerbExtractionMethod;
  rulingPlanet: PlanetaryRuler;
  element: "Fogo" | "Terra" | "Ar" | "Água";
  compatibleMoonPhases: MoonPhaseData["slug"][];
  intentions: BathIntention[];
  partsUsed: string;
  properties: string[];
  preparationNote: string;
  contraindications: {
    pregnant: boolean;
    hypertensive: boolean;
    photosensitive: boolean;
    toxicIfIngested: boolean;
    allergens: string[];
  };
}

export interface BathHerbInstruction {
  id: string;
  name: string;
  scientificName: string;
  temperature: HerbTemperature;
  extractionMethod: HerbExtractionMethod;
  rulingPlanet: PlanetaryRuler;
  element: "Fogo" | "Terra" | "Ar" | "Água";
  partsUsed: string;
  roleInSynergy: string;
  preparationNote: string;
  photosensitive: boolean;
  toxicIfIngested: boolean;
}

export interface BathPreparationGroup {
  method: HerbExtractionMethod;
  methodLabel: string;
  herbs: string[];
  waterTemp: string;
  steepTime: string;
  instructions: string;
}

export interface BathCycleDay {
  day: 1 | 2 | 3;
  title: string;
  focus: string;
  herbs: string[];
  includeCoarseSalt: boolean;
  applicationRule: "neck_down" | "head_allowed";
  guidance: string;
}

export interface BathPrescription {
  date: string;
  tier: "free" | "premium" | "master";
  intent: BathIntention;
  intentLabel: string;
  planetaryDay: {
    weekdayIndex: number;
    weekdayName: string;
    planet: PlanetaryRuler;
    element: string;
    theme: string;
  };
  moonPhase: MoonPhaseData;
  season: SeasonData;
  pantryMode: boolean;
  herbs: BathHerbInstruction[];
  includeCoarseSalt: boolean;
  thermalBalance: {
    quente: number;
    morna: number;
    fria: number;
    summary: string;
  };
  preparationSteps: BathPreparationGroup[];
  applicationRule: "neck_down" | "head_allowed";
  neckDownWarning: string | null;
  safetyAlerts: string[];
  filteredOutCount: number;
  filteredOutReasons: string[];
  threeDayCycle: BathCycleDay[] | null;
  calculatedAt: string;
}

export type RitualCategory = "prosperidade" | "autoestima" | "protecao";

export interface RitualStep {
  order: number;
  title: string;
  instruction: string;
  durationSeconds: number;
}

export interface CatalogRitual {
  id: string;
  title: string;
  category: RitualCategory;
  durationMinutes: number;
  moonPhases: MoonPhaseData["slug"][];
  idealDays: number[]; // 0 = Domingo .. 6 = Sábado
  idealPlanets: PlanetaryRuler[];
  materials: string[];
  steps: RitualStep[];
  affirmation: string;
  summary: string;
  minTier: SubscriptionTier;
}

export interface PlanetaryHourInfo {
  planet: PlanetaryRuler;
  hourIndex: number; // 0..23 dentro do dia planetário
  isDaytime: boolean;
  startsAt: string;
  endsAt: string;
  dayPlanet: PlanetaryRuler;
  weekdayName: string;
  alignmentSummary: string;
}

export interface ScoredRitual extends CatalogRitual {
  compatibilityScore: number;
  matchReasons: string[];
  locked: boolean;
}

export interface RitualRecommendation {
  date: string;
  tier: "free" | "premium" | "master";
  planetaryHour: PlanetaryHourInfo;
  moonPhase: MoonPhaseData;
  recommendedRitual: ScoredRitual;
  ritualsByCategory: Record<RitualCategory, ScoredRitual[]>;
  weeklyFreeRitualId: string;
  calculatedAt: string;
}

export interface CatalogOracle {
  id?: string;
  system: OracleSystem;
  code: string;
  name: string;
  keywords: string[];
  uprightMeaning: string;
  reversedMeaning?: string;
}

export interface SynastryBreakdown {
  astral: number; // 0..100
  numerology: number; // 0..100
  coupleArcanaNumber: number; // 1..22
  coupleArcanaName: string;
  coupleArcanaKeywords?: string[];
  astralHighlights?: string[];
  numerologyHighlights?: string[];
}

export interface SynastryResult {
  compatibilityScore: number; // 0..100
  breakdown: SynastryBreakdown;
  sharedThemes: string[];
  icebreakers: string[];
}

export interface ChatParticipantSummary {
  uid: string;
  displayName: string;
  gender: GenderIdentity;
  chatIntent: ChatIntentOption;
  sunSign: string | null;
  moonSign: string | null;
  ascendantSign: string | null;
  personalArcanaNumber: number | null;
  personalArcanaName: string | null;
  lifePath: number | null;
}

export interface ChatMatch {
  id?: string;
  participants: [string, string];
  compatibilityScore: number;
  sharedThemes: string[];
  breakdown?: SynastryBreakdown;
  icebreakers?: string[];
  chatIntent?: ChatIntentOption;
  participantProfiles?: Record<string, ChatParticipantSummary>;
  lastMessagePreview?: string | null;
  lastMessageAt: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface ChatMessage {
  id?: string;
  senderId: string;
  text: string;
  isIcebreaker?: boolean;
  createdAt: string;
}

export interface PaymentLog {
  id?: string;
  eventId: string;
  userId: string | null;
  type: string;
  status: string;
  rawPayload?: Record<string, unknown>;
  processedAt: string;
}

export interface CompleteProfilePayload {
  fullNameBirth: string;
  displayName: string;
  birthDate: string;
  birthTime: string | null;
  birthTimeUnknown: boolean;
  birthCity: string;
  birthState: string;
  birthCountry: string;
  latitude?: number | null;
  longitude?: number | null;
  timezone?: string | null;
  gender: GenderIdentity;
  interestedIn: InterestedInOption;
  chatIntent: ChatIntentOption;
  discoverableInChat: boolean;
  healthFlags: HealthFlags;
}
