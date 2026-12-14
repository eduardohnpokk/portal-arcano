"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Compass,
  Hash,
  Star,
  Droplets,
  Flame,
  Sparkles,
  MessageCircle,
  ArrowRight,
  Moon,
  Crown,
  Loader2,
  Sun,
} from "lucide-react";
import { useDashboard } from "@/components/layout/DashboardContext";
import { calculateYearArcana } from "@/engines/arcanos.engine";
import type {
  BathPrescription,
  ChatMatch,
  RitualRecommendation,
} from "@/types";

function getTodayDateBR(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export default function DashboardPage() {
  const {
    user,
    userDoc,
    isMaster,
    isPremium,
    cycles,
    dailyAstrology,
    dailyLoading,
    getIdToken,
  } = useDashboard();

  const [bath, setBath] = useState<BathPrescription | null>(null);
  const [ritual, setRitual] = useState<RitualRecommendation | null>(null);
  const [matches, setMatches] = useState<ChatMatch[]>([]);
  const [widgetsLoading, setWidgetsLoading] = useState(true);

  const loadExecutiveData = useCallback(async () => {
    setWidgetsLoading(true);
    try {
      const token = await getIdToken();
      if (!token) return;

      const headers = { Authorization: `Bearer ${token}` };

      const [bathRes, ritualRes, matchesRes] = await Promise.allSettled([
        fetch("/api/baths/recommend", { headers, cache: "no-store" }),
        fetch("/api/rituals/recommend", { headers, cache: "no-store" }),
        fetch("/api/chat/matches", { headers, cache: "no-store" }),
      ]);

      if (bathRes.status === "fulfilled" && bathRes.value.ok) {
        const data = (await bathRes.value.json()) as {
          ok?: boolean;
          prescription?: BathPrescription;
        };
        if (data.ok && data.prescription) setBath(data.prescription);
      }

      if (ritualRes.status === "fulfilled" && ritualRes.value.ok) {
        const data = (await ritualRes.value.json()) as {
          ok?: boolean;
          recommendation?: RitualRecommendation;
        };
        if (data.ok && data.recommendation) setRitual(data.recommendation);
      }

      if (matchesRes.status === "fulfilled" && matchesRes.value.ok) {
        const data = (await matchesRes.value.json()) as {
          ok?: boolean;
          matches?: ChatMatch[];
        };
        if (data.ok && Array.isArray(data.matches)) setMatches(data.matches);
      }
    } finally {
      setWidgetsLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    void loadExecutiveData();
  }, [loadExecutiveData]);

  const currentYear = new Date().getFullYear();

  const yearArcana = useMemo(() => {
    const cached = userDoc?.computed_core?.personalArcana;
    if (cached && cached.currentYear === currentYear) {
      return {
        number: cached.yearArcana,
        name: cached.yearArcanaName,
        keywords: cached.yearArcanaKeywords ?? [],
      };
    }
    if (userDoc?.profile?.birthDate) {
      const calc = calculateYearArcana(userDoc.profile.birthDate, currentYear);
      return {
        number: calc.number,
        name: calc.name,
        keywords: calc.keywords,
      };
    }
    return null;
  }, [userDoc, currentYear]);

  const personalDay =
    cycles?.personalDay ?? userDoc?.computed_core?.numerology?.personalDay ?? null;
  const personalMonth =
    cycles?.personalMonth ??
    userDoc?.computed_core?.numerology?.personalMonth ??
    null;
  const personalYear =
    cycles?.personalYear ??
    userDoc?.computed_core?.numerology?.personalYear ??
    null;

  const oracleQuota = useMemo(() => {
    if (isMaster) {
      return { label: "Ilimitado • Master", remainingLabel: "Sem limites" };
    }
    const today = getTodayDateBR();
    const raw = userDoc?.quotas;
    const usedToday =
      raw?.lastResetDate === today ? Number(raw.oraclesUsedToday ?? 0) : 0;
    const limit = isPremium ? 20 : 1;
    const remaining = Math.max(0, limit - usedToday);
    return {
      label: isPremium ? "Plano Premium" : "Plano Gratuito",
      remainingLabel: `${remaining} de ${limit} hoje`,
    };
  }, [isMaster, isPremium, userDoc?.quotas]);

  const topTransit = dailyAstrology?.daily?.aspectsToNatal?.[0] ?? null;
  const moonPhase =
    dailyAstrology?.daily?.moonPhase ?? bath?.moonPhase ?? ritual?.moonPhase ?? null;
  const sunSign =
    dailyAstrology?.natalChart?.sunSign ??
    userDoc?.computed_core?.natalChart?.sunSign ??
    null;
  const currentUid = user?.uid ?? userDoc?.uid ?? "";
  const topMatch = matches[0] ?? null;
  const topMatchOtherUid = topMatch?.participants.find((id) => id !== currentUid);
  const topMatchProfile =
    topMatchOtherUid && topMatch?.participantProfiles
      ? topMatch.participantProfiles[topMatchOtherUid]
      : null;

  return (
    <div className="space-y-6">
      {/* Cabeçalho Executivo */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#D4AF37]">
            Almanaque do Dia •{" "}
            {new Intl.DateTimeFormat("pt-BR", {
              weekday: "long",
              day: "2-digit",
              month: "long",
            }).format(new Date())}
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-100 mt-1">
            Saudações, {userDoc?.profile?.displayName || "Viajante"}
          </h1>
        </div>

        {moonPhase && (
          <div className="inline-flex items-center gap-2.5 rounded-xl border border-[#23273D] bg-[#12141F] px-3.5 py-2">
            <Moon className="w-4 h-4 text-[#D4AF37]" />
            <div className="text-xs">
              <span className="text-zinc-200 font-medium">{moonPhase.name}</span>
              <span className="text-zinc-400 font-mono ml-2">
                {Math.round(moonPhase.illumination * 100)}%
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* 1. Trânsito Astrológico Principal do Dia (7 cols) */}
        <div className="md:col-span-7 rounded-2xl border border-[#23273D] bg-[#12141F] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl border border-[#6366F1]/40 bg-[#6366F1]/15 flex items-center justify-center text-[#A5B4FC]">
                <Compass className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-base font-semibold text-zinc-100">
                  Trânsito Astrológico Principal
                </h2>
                <p className="text-xs text-zinc-400">
                  {sunSign ? `Sol Natal em ${sunSign}` : "Efemérides em tempo real"}
                </p>
              </div>
            </div>

            <Link
              href="/astrologia"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#A5B4FC] hover:text-white transition"
            >
              Mapa completo
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {dailyLoading ? (
            <div className="flex items-center gap-2 text-xs text-zinc-400 py-4">
              <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" />
              Calculando posições planetárias...
            </div>
          ) : topTransit ? (
            <div className="rounded-xl border border-[#23273D] bg-[#090A0F]/70 p-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-serif text-lg font-semibold text-[#D4AF37]">
                  {topTransit.transitBody} em {topTransit.label} com {topTransit.natalBody} Natal
                </span>
                <span className="font-mono text-xs rounded-full border border-[#6366F1]/40 bg-[#6366F1]/10 px-2.5 py-0.5 text-[#A5B4FC]">
                  Orbe {topTransit.orb.toFixed(2)}° •{" "}
                  {topTransit.applying ? "Aplicativo" : "Separativo"}
                </span>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Aspecto exato de referência ({topTransit.exactAngle}°, ângulo atual{" "}
                {topTransit.angle.toFixed(1)}°) ativando seu mapa natal hoje.
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-[#23273D] bg-[#090A0F]/70 p-4 text-xs text-zinc-400">
              Céu do dia em transição suave — sem aspectos exatos de orbe curta
              ativando seus planetas natais neste instante.
            </div>
          )}

          {dailyAstrology?.daily?.planets && (
            <div className="flex flex-wrap gap-2">
              {dailyAstrology.daily.planets.slice(0, 4).map((planet) => (
                <span
                  key={planet.body}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#23273D] bg-[#090A0F] px-2.5 py-1 text-[11px] text-zinc-300"
                >
                  <Sun className="w-3 h-3 text-[#D4AF37]" />
                  {planet.body}: <strong className="text-zinc-100">{planet.sign}</strong>
                  <span className="font-mono text-zinc-500">
                    {planet.degree}°{planet.retrograde ? " Rx" : ""}
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 2. Dia Pessoal + Arcano Regente do Ano (5 cols) */}
        <div className="md:col-span-5 rounded-2xl border border-[#23273D] bg-[#12141F] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 flex items-center justify-center text-[#D4AF37]">
                <Hash className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-base font-semibold text-zinc-100">
                  Dia Pessoal & Arcano {currentYear}
                </h2>
                <p className="text-xs text-zinc-400">Ciclo numerológico ativo</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/numerologia"
              className="rounded-xl border border-[#23273D] bg-[#090A0F]/70 hover:border-[#10B981]/50 p-3.5 transition group"
            >
              <span className="text-[11px] uppercase tracking-wider text-zinc-400">
                Dia Pessoal
              </span>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-mono text-3xl font-bold text-[#10B981]">
                  {personalDay ?? "—"}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-[#10B981] transition" />
              </div>
              <p className="mt-1 text-[11px] text-zinc-400">
                Mês {personalMonth ?? "—"} • Ano {personalYear ?? "—"}
              </p>
            </Link>

            <Link
              href="/arcanos"
              className="rounded-xl border border-[#23273D] bg-[#090A0F]/70 hover:border-[#D4AF37]/50 p-3.5 transition group"
            >
              <span className="text-[11px] uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                <Star className="w-3 h-3 text-[#D4AF37]" />
                Arcano {currentYear}
              </span>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="font-mono text-2xl font-bold text-[#D4AF37]">
                  {yearArcana ? `#${yearArcana.number}` : "—"}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-[#D4AF37] transition" />
              </div>
              <p className="mt-1 text-xs font-medium text-zinc-200 truncate">
                {yearArcana?.name ?? "Calcular"}
              </p>
            </Link>
          </div>

          {yearArcana && yearArcana.keywords.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {yearArcana.keywords.slice(0, 3).map((kw) => (
                <span
                  key={kw}
                  className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2.5 py-0.5 text-[11px] text-[#D4AF37]"
                >
                  {kw}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 3. Sugestão de Banho ou Ritual alinhado à Lua de hoje (6 cols) */}
        <div className="md:col-span-6 rounded-2xl border border-[#23273D] bg-[#12141F] p-5 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl border border-[#10B981]/40 bg-[#10B981]/15 flex items-center justify-center text-[#10B981]">
                <Droplets className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-serif text-base font-semibold text-zinc-100">
                  Alquimia Lunar de Hoje
                </h2>
                <p className="text-xs text-zinc-400">
                  Banho e ritual alinhados à {moonPhase?.name ?? "fase lunar atual"}
                </p>
              </div>
            </div>
          </div>

          {widgetsLoading && !bath && !ritual ? (
            <div className="flex items-center gap-2 text-xs text-zinc-400 py-4">
              <Loader2 className="w-4 h-4 animate-spin text-[#10B981]" />
              Preparando prescrição botânica e ritualística...
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/banhos"
                className="rounded-xl border border-[#23273D] bg-[#090A0F]/70 hover:border-[#10B981]/50 p-3.5 space-y-1.5 transition"
              >
                <div className="flex items-center justify-between text-xs text-[#10B981] font-medium">
                  <span className="flex items-center gap-1.5">
                    <Droplets className="w-3.5 h-3.5" />
                    Banho Sugerido
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
                <p className="text-sm font-serif font-semibold text-zinc-100">
                  {bath?.intentLabel ?? "Equilíbrio Energético"}
                </p>
                <p className="text-xs text-zinc-400 line-clamp-2">
                  {bath?.herbs?.map((h) => h.name).join(" • ") ||
                    "Ervas selecionadas com filtro de segurança."}
                </p>
              </Link>

              <Link
                href="/rituais"
                className="rounded-xl border border-[#23273D] bg-[#090A0F]/70 hover:border-[#D4AF37]/50 p-3.5 space-y-1.5 transition"
              >
                <div className="flex items-center justify-between text-xs text-[#D4AF37] font-medium">
                  <span className="flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5" />
                    Ritual do Momento
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
                <p className="text-sm font-serif font-semibold text-zinc-100 line-clamp-1">
                  {ritual?.recommendedRitual?.title ?? "Prática Guiada"}
                </p>
                <p className="text-xs text-zinc-400 line-clamp-2">
                  {ritual?.planetaryHour
                    ? `Hora de ${ritual.planetaryHour.planet} • ${ritual.recommendedRitual.durationMinutes} min`
                    : "Alinhado à hora planetária atual."}
                </p>
              </Link>
            </div>
          )}
        </div>

        {/* 4. Oráculo Rápido + Destaque de Sinastria (6 cols) */}
        <div className="md:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Atalho Oráculo */}
          <div className="rounded-2xl border border-[#23273D] bg-[#12141F] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/15 flex items-center justify-center text-[#D4AF37]">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2.5 py-0.5 font-mono text-[11px] text-[#D4AF37]">
                  {isMaster && <Crown className="w-3 h-3" />}
                  {oracleQuota.remainingLabel}
                </span>
              </div>
              <h2 className="font-serif text-base font-semibold text-zinc-100">
                Consultar Oráculo
              </h2>
              <p className="text-xs text-zinc-400">
                Runas, I Ching, Baralho Cigano ou Jogo de Búzios ({oracleQuota.label}).
              </p>
            </div>

            <Link
              href="/oraculos"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#e3be46] px-4 py-2.5 text-xs font-semibold text-[#090A0F] transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Abrir Mesa Oracular
            </Link>
          </div>

          {/* Destaque Sinastria */}
          <div className="rounded-2xl border border-[#23273D] bg-[#12141F] p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="w-9 h-9 rounded-xl border border-[#6366F1]/40 bg-[#6366F1]/15 flex items-center justify-center text-[#A5B4FC]">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <span className="font-mono text-xs text-[#A5B4FC]">
                  {matches.length}{" "}
                  {matches.length === 1 ? "conexão" : "conexões"}
                </span>
              </div>

              <h2 className="font-serif text-base font-semibold text-zinc-100">
                Sinastria & Chat
              </h2>

              {topMatch ? (
                <div className="rounded-lg border border-[#23273D] bg-[#090A0F]/70 p-2.5 text-xs">
                  <div className="flex items-center justify-between font-medium text-zinc-100">
                    <span className="truncate">
                      {topMatchProfile?.displayName || "Nova Conexão"}
                    </span>
                    <span className="font-mono text-[#D4AF37]">
                      {topMatch.compatibilityScore}%
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 truncate mt-0.5">
                    {topMatch.breakdown
                      ? `Arcano ${topMatch.breakdown.coupleArcanaNumber}: ${topMatch.breakdown.coupleArcanaName}`
                      : topMatch.sharedThemes[0]}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-zinc-400">
                  Descubra afinidades astrais, numerológicas e o Arcano da Relação.
                </p>
              )}
            </div>

            <Link
              href="/chat"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#6366F1]/50 bg-[#6366F1]/15 hover:bg-[#6366F1]/25 px-4 py-2.5 text-xs font-semibold text-[#A5B4FC] transition"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Ir para Sinastria
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
