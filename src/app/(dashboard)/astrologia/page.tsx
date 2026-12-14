"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Compass,
  Sun,
  Moon,
  ArrowUpRight,
  Lock,
  RefreshCw,
  Sparkles,
  Crown,
  AlertCircle,
} from "lucide-react";
import { useDashboard } from "@/components/layout/DashboardContext";
import { NatalWheelSVG } from "@/components/astrology/NatalWheelSVG";
import {
  buildIndividualizedTransitReading,
  buildPersonalPlanetsReading,
  buildTriadReading,
} from "@/lib/interpretations/astrology";
import { cn } from "@/lib/utils";
import type { AspectType } from "@/types";

type AspectFilter = "all" | "applying" | "separating";

const ASPECT_BADGE_STYLE: Record<AspectType, string> = {
  conjuncao: "bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37]/40",
  trigono: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40",
  sextil: "bg-[#6366F1]/15 text-[#A5B4FC] border-[#6366F1]/40",
  quadratura: "bg-rose-500/15 text-rose-300 border-rose-500/40",
  oposicao: "bg-rose-400/15 text-rose-200 border-rose-400/40",
};

export default function AstrologiaPage() {
  const {
    userDoc,
    isPremium,
    dailyAstrology,
    dailyLoading,
    dailyError,
    refreshDailyAstrology,
  } = useDashboard();

  const [natalAspectFilter, setNatalAspectFilter] =
    useState<AspectFilter>("all");
  const [transitFilter, setTransitFilter] = useState<AspectFilter>("all");

  const natalChart =
    dailyAstrology?.natalChart ?? userDoc?.computed_core?.natalChart ?? null;
  const daily = dailyAstrology?.daily ?? null;

  const triadReading = useMemo(
    () => (natalChart ? buildTriadReading(natalChart) : null),
    [natalChart]
  );

  const personalPlanetsReading = useMemo(
    () => (natalChart ? buildPersonalPlanetsReading(natalChart) : []),
    [natalChart]
  );

  const filteredNatalAspects = useMemo(() => {
    const list = natalChart?.aspects ?? [];
    if (natalAspectFilter === "applying") return list.filter((a) => a.applying);
    if (natalAspectFilter === "separating")
      return list.filter((a) => !a.applying);
    return list;
  }, [natalChart?.aspects, natalAspectFilter]);

  const filteredTransits = useMemo(() => {
    const list = daily?.aspectsToNatal ?? [];
    if (transitFilter === "applying") return list.filter((a) => a.applying);
    if (transitFilter === "separating") return list.filter((a) => !a.applying);
    return list;
  }, [daily?.aspectsToNatal, transitFilter]);

  if (!natalChart) {
    return (
      <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-8 text-center">
        <Compass className="w-8 h-8 text-[#D4AF37] mx-auto mb-3" />
        <h1 className="font-serif text-xl text-[#D4AF37] mb-2">
          Mapa Natal ainda não calculado
        </h1>
        <p className="text-sm text-zinc-400 mb-4">
          Complete seus dados natais para liberar suas efemérides personalizadas.
        </p>
        <Link
          href="/onboarding"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D4AF37] text-[#090A0F] font-semibold text-sm"
        >
          Ir para Onboarding
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho da Página */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-[#6366F1] mb-1">
            Efemérides de Precisão · Astronomy Engine
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl text-[#D4AF37]">
            Astrologia &amp; Trânsitos Diários
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Cruzamento em tempo real dos planetas no céu com o seu Mapa Natal.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refreshDailyAstrology()}
          disabled={dailyLoading}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#12141F] border border-[#23273D] text-xs font-medium text-zinc-200 hover:border-[#D4AF37]/50 hover:text-[#D4AF37] transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={cn("w-3.5 h-3.5", dailyLoading && "animate-spin")}
          />
          Atualizar Efemérides
        </button>
      </div>

      {dailyError && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 flex items-center gap-3 text-sm text-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{dailyError}</span>
        </div>
      )}

      {/* Tríade Natal + Fase da Lua */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
            <span>Sol Natal</span>
            <Sun className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <p className="font-serif text-xl text-[#D4AF37]">
            {natalChart.sunSign}
          </p>
          <p className="text-xs font-mono text-zinc-500 mt-1">
            Identidade &amp; Propósito
          </p>
        </div>

        <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
            <span>Lua Natal</span>
            <Moon className="w-4 h-4 text-[#6366F1]" />
          </div>
          <p className="font-serif text-xl text-zinc-100">
            {natalChart.moonSign}
          </p>
          <p className="text-xs font-mono text-zinc-500 mt-1">
            Emoções &amp; Memória
          </p>
        </div>

        <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
            <span>Ascendente</span>
            <ArrowUpRight className="w-4 h-4 text-[#10B981]" />
          </div>
          <p className="font-serif text-xl text-zinc-100">
            {natalChart.ascendantSign ?? "Hora desconhecida"}
          </p>
          <p className="text-xs font-mono text-zinc-500 mt-1">
            {natalChart.midheavenSign
              ? `Meio do Céu em ${natalChart.midheavenSign}`
              : "Cálculo solar sem casas"}
          </p>
        </div>

        <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
            <span>Céu Agora</span>
            <Sparkles className="w-4 h-4 text-[#6366F1]" />
          </div>
          <p className="font-serif text-xl text-zinc-100">
            {daily?.moonPhase?.name ?? "Carregando..."}
          </p>
          <p className="text-xs font-mono text-zinc-500 mt-1">
            {daily?.moonPhase
              ? `${Math.round(daily.moonPhase.illumination * 100)}% iluminada · ${
                  daily.season.season
                }`
              : "Consultando efemérides"}
          </p>
        </div>
      </div>

      {/* Leitura Interpretativa do Mapa Natal */}
      {triadReading && (
        <section className="bg-[#12141F] border border-[#23273D] rounded-2xl p-5 sm:p-6 space-y-5">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest text-[#D4AF37] mb-1">
              Síntese Personalizada
            </p>
            <h2 className="font-serif text-lg sm:text-xl text-zinc-100">
              Leitura Interpretativa do Mapa Natal
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Como sua Tríade Fundamental, Meio do Céu e Planetas Pessoais
              operam juntos na prática.
            </p>
          </div>

          {/* Tríade Fundamental */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-wider text-[#A5B4FC]">
              A Tríade Fundamental (Sol · Lua · Ascendente)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#090A0F] border border-[#D4AF37]/30 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#D4AF37]">
                  Sol em {natalChart.sunSign}
                </p>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {triadReading.sunText}
                </p>
              </div>
              <div className="rounded-xl bg-[#090A0F] border border-[#6366F1]/30 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#A5B4FC]">
                  Lua em {natalChart.moonSign}
                </p>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {triadReading.moonText}
                </p>
              </div>
              <div className="rounded-xl bg-[#090A0F] border border-[#10B981]/30 p-4 space-y-1.5">
                <p className="text-xs font-semibold text-[#10B981]">
                  Ascendente{" "}
                  {natalChart.ascendantSign
                    ? `em ${natalChart.ascendantSign}`
                    : "Oculto"}
                </p>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  {triadReading.ascendantText}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#090A0F] border border-[#23273D] p-4 space-y-1.5">
              <p className="text-[11px] font-mono uppercase tracking-wider text-[#D4AF37]">
                Integração da Tríade
              </p>
              <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed">
                {triadReading.synthesisText}
              </p>
            </div>
          </div>

          {/* Meio do Céu e Planetas Pessoais */}
          {personalPlanetsReading.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-[#23273D]">
              <h3 className="text-xs font-mono uppercase tracking-wider text-[#D4AF37]">
                Meio do Céu &amp; Planetas Pessoais (Mercúrio · Vênus · Marte)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {personalPlanetsReading.map((item) => (
                  <div
                    key={item.title}
                    className="rounded-xl bg-[#090A0F] border border-[#23273D] p-4 space-y-1.5"
                  >
                    <p className="text-sm font-serif text-zinc-100">
                      {item.title}
                    </p>
                    <p className="text-[11px] font-mono text-[#A5B4FC]">
                      {item.subtitle}
                    </p>
                    <p className="text-xs text-zinc-300 leading-relaxed pt-1">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Trânsitos Diários Personalizados (Free + Premium/Master) */}
      <section className="bg-[#12141F] border border-[#23273D] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-serif text-lg sm:text-xl text-[#D4AF37]">
              Trânsitos Diários Personalizados
            </h2>
            <p className="text-xs text-zinc-400">
              Aspectos ativos hoje entre os planetas em trânsito e o seu Mapa
              Natal.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-[#090A0F] border border-[#23273D] rounded-xl p-1 text-xs">
            {(
              [
                ["all", "Todos"],
                ["applying", "Aplicativos"],
                ["separating", "Separativos"],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTransitFilter(key)}
                className={cn(
                  "px-2.5 py-1 rounded-lg transition-colors cursor-pointer",
                  transitFilter === key
                    ? "bg-[#12141F] text-[#D4AF37] font-medium"
                    : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {dailyLoading && !daily ? (
          <p className="text-sm text-zinc-400 py-6 text-center">
            Calculando trânsitos do dia...
          </p>
        ) : filteredTransits.length === 0 ? (
          <p className="text-sm text-zinc-400 py-6 text-center">
            Nenhum trânsito ativo encontrado para o filtro selecionado hoje.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredTransits.map((t, idx) => (
              <div
                key={`${t.transitBody}-${t.natalBody}-${t.type}-${idx}`}
                className="rounded-xl bg-[#090A0F] border border-[#23273D] p-4 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-medium text-zinc-100">
                    <span className="text-[#A5B4FC]">{t.transitBody}</span>
                    {t.transitRetrograde && (
                      <span className="ml-1 text-[10px] font-mono text-rose-400">
                        ℞
                      </span>
                    )}{" "}
                    <span className="text-zinc-500">em trânsito</span>{" "}
                    <span className="text-[#D4AF37]">{t.label}</span>{" "}
                    <span>{t.natalBody} Natal</span>
                  </div>
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-full text-[10px] font-mono border shrink-0",
                      ASPECT_BADGE_STYLE[t.type]
                    )}
                  >
                    {t.exactAngle}°
                  </span>
                </div>

                <p className="text-xs text-zinc-300 leading-relaxed">
                  {buildIndividualizedTransitReading({
                    transitBody: t.transitBody,
                    natalBody: t.natalBody,
                    type: t.type,
                    transitRetrograde: t.transitRetrograde,
                    applying: t.applying,
                  })}
                </p>

                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-500 pt-1 border-t border-[#23273D]/60">
                  <span>
                    Orbe: <strong className="text-zinc-300">{t.orb.toFixed(2)}°</strong>{" "}
                    (Ângulo {t.angle.toFixed(1)}°)
                  </span>
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded-md",
                      t.applying
                        ? "bg-[#10B981]/10 text-[#10B981]"
                        : "bg-zinc-800 text-zinc-400"
                    )}
                  >
                    {t.applying ? "Aplicativo" : "Separativo"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {dailyAstrology?.truncatedForFree && (
          <div className="mt-4 rounded-xl bg-[#090A0F] border border-[#D4AF37]/30 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-zinc-300">
              Exibindo {daily?.aspectsToNatal.length} de{" "}
              <strong className="text-[#D4AF37]">
                {dailyAstrology.totalAspectsCount}
              </strong>{" "}
              trânsitos ativos hoje. Desbloqueie todos os trânsitos com o plano
              Premium.
            </p>
            <Link
              href="/assinatura"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D4AF37] text-[#090A0F] text-xs font-semibold"
            >
              <Crown className="w-3.5 h-3.5" />
              Liberar Completo
            </Link>
          </div>
        )}
      </section>

      {/* Bloco Premium / Master: Roda Zodiacal SVG + Posições + Tabela de Aspectos Natais */}
      {isPremium ? (
        <>
          <NatalWheelSVG
            natalChart={natalChart}
            transitPlanets={daily?.planets ?? []}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Posições Planetárias Natais */}
            <section className="lg:col-span-5 bg-[#12141F] border border-[#23273D] rounded-2xl p-5">
              <h2 className="font-serif text-lg text-[#D4AF37] mb-1">
                Posições Planetárias Natais
              </h2>
              <p className="text-xs text-zinc-400 mb-4">
                Longitudes tropicais exatas no instante do nascimento.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#23273D] text-zinc-500 font-mono uppercase text-[10px]">
                      <th className="py-2 pr-2">Astro</th>
                      <th className="py-2 pr-2">Signo</th>
                      <th className="py-2 pr-2">Grau</th>
                      <th className="py-2 pr-2">Casa</th>
                      <th className="py-2 text-right">Mov.</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#23273D]/60">
                    {natalChart.planets.map((p) => (
                      <tr key={p.body} className="text-zinc-200">
                        <td className="py-2.5 pr-2 font-medium">{p.body}</td>
                        <td className="py-2.5 pr-2 text-[#D4AF37]">{p.sign}</td>
                        <td className="py-2.5 pr-2 font-mono text-zinc-300">
                          {Math.floor(p.degree)}°
                          {String(p.minute ?? 0).padStart(2, "0")}′
                        </td>
                        <td className="py-2.5 pr-2 font-mono text-zinc-400">
                          {p.house ? `C${p.house}` : "—"}
                        </td>
                        <td className="py-2.5 text-right font-mono">
                          {p.retrograde ? (
                            <span className="text-rose-400">℞</span>
                          ) : (
                            <span className="text-[#10B981]">D</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Tabela de Aspectos Natais Aplicativos / Separativos */}
            <section className="lg:col-span-7 bg-[#12141F] border border-[#23273D] rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-serif text-lg text-[#D4AF37]">
                    Tabela de Aspectos Natais
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Dinâmica interna de aspectos aplicativos e separativos.
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-[#090A0F] border border-[#23273D] rounded-xl p-1 text-[11px]">
                  {(
                    [
                      ["all", "Todos"],
                      ["applying", "Aplicativos"],
                      ["separating", "Separativos"],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setNatalAspectFilter(key)}
                      className={cn(
                        "px-2.5 py-1 rounded-lg transition-colors cursor-pointer",
                        natalAspectFilter === key
                          ? "bg-[#12141F] text-[#D4AF37] font-medium"
                          : "text-zinc-400 hover:text-zinc-200"
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-[#12141F]">
                    <tr className="border-b border-[#23273D] text-zinc-500 font-mono uppercase text-[10px]">
                      <th className="py-2 pr-2">Par Planetário</th>
                      <th className="py-2 pr-2">Aspecto</th>
                      <th className="py-2 pr-2">Orbe</th>
                      <th className="py-2 text-right">Fase</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#23273D]/60">
                    {filteredNatalAspects.map((asp, idx) => (
                      <tr
                        key={`${asp.bodyA}-${asp.bodyB}-${asp.type}-${idx}`}
                        className="text-zinc-200"
                      >
                        <td className="py-2.5 pr-2 font-medium">
                          {asp.bodyA}{" "}
                          <span className="text-zinc-500">×</span> {asp.bodyB}
                        </td>
                        <td className="py-2.5 pr-2">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full text-[10px] font-mono border",
                              ASPECT_BADGE_STYLE[asp.type]
                            )}
                          >
                            {asp.label} ({asp.exactAngle}°)
                          </span>
                        </td>
                        <td className="py-2.5 pr-2 font-mono text-zinc-300">
                          {asp.orb.toFixed(2)}°
                        </td>
                        <td className="py-2.5 text-right font-mono">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-md text-[10px]",
                              asp.applying
                                ? "bg-[#10B981]/15 text-[#10B981]"
                                : "bg-zinc-800 text-zinc-400"
                            )}
                          >
                            {asp.applying ? "Aplicativo" : "Separativo"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </>
      ) : (
        <section className="bg-[#12141F] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-8 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#D4AF37]/10 blur-3xl" />
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="space-y-2 max-w-xl">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-[11px] font-mono uppercase">
                <Lock className="w-3 h-3" /> Exclusivo Premium
              </span>
              <h2 className="font-serif text-xl text-zinc-100">
                Roda Zodiacal Interativa &amp; Aspectos Completos
              </h2>
              <p className="text-sm text-zinc-400">
                Visualize sua Roda Natal em SVG com sobreposição de trânsitos em
                tempo real, casas astrológicas completas e tabela detalhada de
                aspectos aplicativos e separativos.
              </p>
            </div>

            <Link
              href="/assinatura"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#090A0F] font-semibold text-sm hover:brightness-110 transition shrink-0"
            >
              <Crown className="w-4 h-4" />
              Conhecer Premium
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
