"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Hash,
  CalendarDays,
  Sparkles,
  Lock,
  Crown,
  BookOpen,
  ShieldAlert,
} from "lucide-react";
import { useDashboard } from "@/components/layout/DashboardContext";
import { InvertedTriangleGrid } from "@/components/numerology/InvertedTriangleGrid";
import {
  calculateNumerology,
  calculateNumerologyCycles,
} from "@/engines/numerology.engine";
import {
  KARMIC_DEBT_DEEP,
  KARMIC_LESSON_DEEP,
  buildCyclesReasoningParagraphs,
  buildStructuralReasoningParagraphs,
} from "@/lib/interpretations/numerology";
import { cn } from "@/lib/utils";
import type { NumerologySystemResult } from "@/types";

const NUMBER_ARCHETYPE: Record<number, { title: string; summary: string }> = {
  1: {
    title: "Pioneirismo & Vontade",
    summary: "Liderança, iniciativa independente, originalidade e força criadora.",
  },
  2: {
    title: "Diplomacia & Sensibilidade",
    summary: "Cooperação, escuta intuitiva, parceria e harmonização de vínculos.",
  },
  3: {
    title: "Expressão & Criatividade",
    summary: "Comunicação luminosa, arte, magnetismo social e expansão de ideias.",
  },
  4: {
    title: "Estrutura & Disciplina",
    summary: "Construção sólida, método, confiabilidade e realização prática.",
  },
  5: {
    title: "Liberdade & Movimento",
    summary: "Versatilidade, mudança construtiva, curiosidade e expansão de horizontes.",
  },
  6: {
    title: "Harmonia & Responsabilidade",
    summary: "Cuidado, senso estético, justiça afetiva e proteção da comunidade.",
  },
  7: {
    title: "Sabedoria & Introspecção",
    summary: "Pesquisa profunda, espiritualidade analítica, discernimento e silêncio.",
  },
  8: {
    title: "Maestria & Prosperidade",
    summary: "Gestão estratégica, autoridade ética, poder realizador e colheita.",
  },
  9: {
    title: "Compaixão & Transcendência",
    summary: "Visão humanitária, fechamento de ciclos, generosidade e sabedoria global.",
  },
  11: {
    title: "Número Mestre — Iluminação",
    summary: "Intuição elevada, inspiração espiritual e canal de visão superior.",
  },
  22: {
    title: "Número Mestre — Construtor",
    summary: "Capacidade de materializar grandes ideais em estruturas duradouras.",
  },
  33: {
    title: "Número Mestre — Guia",
    summary: "Serviço elevado, cura emocional e liderança pela compaixão.",
  },
};

const KARMIC_DEBT_LABELS: Record<number, string> = {
  13: "Dívida 13 — Transformação através da disciplina e trabalho consistente.",
  14: "Dívida 14 — Uso equilibrado da liberdade, evitando excessos e dispersão.",
  16: "Dívida 16 — Humildade espiritual e reconstrução do ego com autenticidade.",
  19: "Dívida 19 — Exercício da autonomia sem isolar-se ou ignorar o outro.",
};

function SystemCardGrid({
  system,
  accent,
}: {
  system: NumerologySystemResult;
  accent: "gold" | "indigo";
}) {
  const accentText = accent === "gold" ? "text-[#D4AF37]" : "text-[#A5B4FC]";
  const accentBorder =
    accent === "gold" ? "border-[#D4AF37]/30" : "border-[#6366F1]/35";

  const cards = [
    {
      label: "Destino / Caminho de Vida",
      sub: "Data de nascimento",
      value: system.destiny,
    },
    {
      label: "Expressão",
      sub: "Todas as letras do nome",
      value: system.expression,
    },
    {
      label: "Motivação (Alma)",
      sub: "Soma das vogais",
      value: system.motivation,
    },
    {
      label: "Impressão (Personalidade)",
      sub: "Soma das consoantes",
      value: system.impression,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const info = NUMBER_ARCHETYPE[card.value] ?? {
            title: "Vibração Singular",
            summary: "Frequência numérica ativa em seu mapa.",
          };
          return (
            <div
              key={card.label}
              className={cn(
                "bg-[#090A0F] border rounded-2xl p-4 flex flex-col justify-between gap-3",
                accentBorder
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-zinc-200">
                    {card.label}
                  </p>
                  <p className="text-[11px] text-zinc-500">{card.sub}</p>
                </div>
                <span
                  className={cn(
                    "font-mono text-2xl font-bold leading-none",
                    accentText
                  )}
                >
                  {card.value}
                </span>
              </div>
              <div>
                <p className={cn("text-xs font-medium mb-1", accentText)}>
                  {info.title}
                </p>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {info.summary}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lições e Dívidas Cármicas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-[#090A0F] border border-[#23273D] p-4">
          <div className="flex items-center gap-2 mb-2">
            <BookOpen className="w-4 h-4 text-[#6366F1]" />
            <h3 className="text-sm font-semibold text-zinc-100">
              Lições Cármicas
            </h3>
          </div>
          {system.karmicLessons.length === 0 ? (
            <p className="text-xs text-zinc-400">
              Todos os dígitos de 1 a 9 estão presentes no seu nome de
              nascimento.
            </p>
          ) : (
            <div className="space-y-2">
              <p className="text-xs text-zinc-400">
                Números ausentes na vibração do nome que convidam ao
                desenvolvimento consciente:
              </p>
              <div className="space-y-2.5">
                {system.karmicLessons.map((n) => {
                  const lessonDeep = KARMIC_LESSON_DEEP[n];
                  return (
                    <div
                      key={n}
                      className="rounded-lg bg-[#12141F] border border-[#6366F1]/35 p-3 space-y-1.5"
                    >
                      <span className="inline-block px-2 py-0.5 rounded bg-[#090A0F] border border-[#6366F1]/40 font-mono text-xs text-[#A5B4FC]">
                        Lição {n} · {NUMBER_ARCHETYPE[n]?.title ?? ""}
                      </span>
                      {lessonDeep && (
                        <>
                          <p className="text-xs text-zinc-300 leading-relaxed">
                            {lessonDeep.why}
                          </p>
                          <p className="text-xs text-zinc-400 leading-relaxed">
                            <strong className="text-[#10B981]">Transmutação diária:</strong>{" "}
                            {lessonDeep.practice}
                          </p>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl bg-[#090A0F] border border-[#23273D] p-4">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="w-4 h-4 text-[#D4AF37]" />
            <h3 className="text-sm font-semibold text-zinc-100">
              Dívidas Cármicas
            </h3>
          </div>
          {system.karmicDebts.length === 0 ? (
            <p className="text-xs text-zinc-400">
              Nenhuma dívida cármica (13, 14, 16 ou 19) detectada nos números
              estruturais.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {system.karmicDebts.map((debt) => {
                const debtDeep = KARMIC_DEBT_DEEP[debt];
                return (
                  <li
                    key={debt}
                    className="text-xs text-zinc-300 bg-[#12141F] border border-[#D4AF37]/25 rounded-lg p-3 space-y-1.5"
                  >
                    <p className="font-semibold text-[#D4AF37]">
                      {KARMIC_DEBT_LABELS[debt] ?? `Dívida Cármica ${debt}`}
                    </p>
                    {debtDeep && (
                      <>
                        <p className="text-zinc-300 leading-relaxed">{debtDeep.why}</p>
                        <p className="text-zinc-400 leading-relaxed">
                          <strong className="text-[#10B981]">Transmutação prática:</strong>{" "}
                          {debtDeep.practice}
                        </p>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default function NumerologiaPage() {
  const { userDoc, isPremium } = useDashboard();
  const [activeSystem, setActiveSystem] = useState<
    "cabalistic" | "pythagorean"
  >("cabalistic");

  const fullNameBirth = userDoc?.profile?.fullNameBirth ?? "";
  const birthDate = userDoc?.profile?.birthDate ?? "";

  const numerology = useMemo(() => {
    const stored = userDoc?.computed_core?.numerology;
    if (
      stored?.cabalistic &&
      stored?.pythagorean &&
      stored?.invertedTriangle
    ) {
      return stored;
    }
    if (!fullNameBirth || !birthDate) return null;
    try {
      return calculateNumerology(fullNameBirth, birthDate, new Date());
    } catch {
      return null;
    }
  }, [userDoc?.computed_core?.numerology, fullNameBirth, birthDate]);

  const liveCycles = useMemo(() => {
    if (!birthDate) return null;
    try {
      return calculateNumerologyCycles(birthDate, new Date());
    } catch {
      return numerology?.cycles ?? null;
    }
  }, [birthDate, numerology?.cycles]);

  if (!numerology || !numerology.cabalistic || !numerology.pythagorean) {
    return (
      <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-8 text-center">
        <Hash className="w-8 h-8 text-[#D4AF37] mx-auto mb-3" />
        <h1 className="font-serif text-xl text-[#D4AF37] mb-2">
          Mapa Numerológico indisponível
        </h1>
        <p className="text-sm text-zinc-400">
          Complete seu nome de nascimento e data natal no onboarding.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-[#10B981] mb-1">
            Tabelas Cabalística PT-BR &amp; Pitagórica
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl text-[#D4AF37]">
            Numerologia Estrutural &amp; Ciclos
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Calculado exatamente sobre{" "}
            <span className="text-zinc-200 font-medium">{fullNameBirth}</span>{" "}
            com tratamento completo de acentos e cedilha.
          </p>
        </div>
      </div>

      {/* Ciclos Pessoais Dinâmicos (Ano, Mês e Dia Pessoal) */}
      {liveCycles && (
        <section className="bg-[#12141F] border border-[#23273D] rounded-2xl p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-[#10B981]" />
              <h2 className="font-serif text-lg sm:text-xl text-zinc-100">
                Ciclos Pessoais Dinâmicos
              </h2>
            </div>
            <span className="text-xs font-mono text-zinc-400">
              Referência: {liveCycles.referenceDate}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                label: "Ano Pessoal",
                value: liveCycles.personalYear,
                color: "text-[#D4AF37]",
                border: "border-[#D4AF37]/30",
              },
              {
                label: "Mês Pessoal",
                value: liveCycles.personalMonth,
                color: "text-[#A5B4FC]",
                border: "border-[#6366F1]/35",
              },
              {
                label: "Dia Pessoal",
                value: liveCycles.personalDay,
                color: "text-[#10B981]",
                border: "border-[#10B981]/35",
              },
            ].map((cycle) => {
              const info = NUMBER_ARCHETYPE[cycle.value];
              return (
                <div
                  key={cycle.label}
                  className={cn(
                    "rounded-2xl bg-[#090A0F] border p-4 space-y-2",
                    cycle.border
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">
                      {cycle.label}
                    </span>
                    <span className={cn("font-mono text-3xl font-bold", cycle.color)}>
                      {cycle.value}
                    </span>
                  </div>
                  <p className={cn("text-xs font-semibold", cycle.color)}>
                    {info?.title}
                  </p>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {info?.summary}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-4 rounded-xl bg-[#090A0F] border border-[#10B981]/30 p-4 sm:p-5 space-y-2.5">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#10B981]">
              Raciocínio Interpretativo Completo · Combinação dos Ciclos Hoje
            </p>
            <div className="space-y-2.5 text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {buildCyclesReasoningParagraphs({
                personalYear: liveCycles.personalYear,
                personalMonth: liveCycles.personalMonth,
                personalDay: liveCycles.personalDay,
              }).map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Números Estruturais: Cabalístico e Pitagórico */}
      <section className="bg-[#12141F] border border-[#23273D] rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-lg sm:text-xl text-[#D4AF37]">
              Números Estruturais
            </h2>
            <p className="text-xs text-zinc-400">
              Alterne entre os dois sistemas para comparar a leitura Cabalística
              (com acentos PT-BR) e a Pitagórica clássica.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#090A0F] border border-[#23273D]">
            <button
              type="button"
              onClick={() => setActiveSystem("cabalistic")}
              className={cn(
                "px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                activeSystem === "cabalistic"
                  ? "bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/40"
                  : "text-zinc-400 hover:text-zinc-200 border border-transparent"
              )}
            >
              Cabalístico (PT-BR)
            </button>
            <button
              type="button"
              onClick={() => setActiveSystem("pythagorean")}
              className={cn(
                "px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer",
                activeSystem === "pythagorean"
                  ? "bg-[#6366F1]/20 text-[#A5B4FC] border border-[#6366F1]/45"
                  : "text-zinc-400 hover:text-zinc-200 border border-transparent"
              )}
            >
              Pitagórico
            </button>
          </div>
        </div>

        {activeSystem === "cabalistic" ? (
          <SystemCardGrid system={numerology.cabalistic} accent="gold" />
        ) : (
          <SystemCardGrid system={numerology.pythagorean} accent="indigo" />
        )}

        {/* Resumo Comparativo Rápido */}
        <div className="rounded-xl bg-[#090A0F] border border-[#23273D] p-4">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-400">
              Comparativo Cabalístico × Pitagórico
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            {[
              {
                label: "Destino",
                cab: numerology.cabalistic.destiny,
                pyth: numerology.pythagorean.destiny,
              },
              {
                label: "Expressão",
                cab: numerology.cabalistic.expression,
                pyth: numerology.pythagorean.expression,
              },
              {
                label: "Motivação",
                cab: numerology.cabalistic.motivation,
                pyth: numerology.pythagorean.motivation,
              },
              {
                label: "Impressão",
                cab: numerology.cabalistic.impression,
                pyth: numerology.pythagorean.impression,
              },
            ].map((row) => (
              <div
                key={row.label}
                className="rounded-lg bg-[#12141F] border border-[#23273D] px-3 py-2 flex items-center justify-between"
              >
                <span className="text-zinc-400">{row.label}</span>
                <span className="font-mono">
                  <strong className="text-[#D4AF37]">{row.cab}</strong>
                  <span className="text-zinc-600 mx-1">/</span>
                  <strong className="text-[#A5B4FC]">{row.pyth}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Raciocínio Interpretativo Completo dos Números Estruturais */}
        <div className="rounded-xl bg-[#090A0F] border border-[#D4AF37]/30 p-4 sm:p-5 space-y-2.5">
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#D4AF37]">
            Raciocínio Interpretativo Completo ·{" "}
            {activeSystem === "cabalistic" ? "Sistema Cabalístico (PT-BR)" : "Sistema Pitagórico"}
          </p>
          <div className="space-y-2.5 text-xs sm:text-sm text-zinc-300 leading-relaxed">
            {buildStructuralReasoningParagraphs({
              systemLabel:
                activeSystem === "cabalistic" ? "Cabalístico (PT-BR)" : "Pitagórico",
              system:
                activeSystem === "cabalistic"
                  ? numerology.cabalistic
                  : numerology.pythagorean,
              otherSystemLabel:
                activeSystem === "cabalistic" ? "Pitagórico" : "Cabalístico",
              otherSystem:
                activeSystem === "cabalistic"
                  ? numerology.pythagorean
                  : numerology.cabalistic,
            }).map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Triângulo Invertido da Vida (Exclusivo Premium / Master) */}
      {isPremium && numerology.invertedTriangle ? (
        <InvertedTriangleGrid
          triangle={numerology.invertedTriangle}
          fullNameBirth={fullNameBirth}
        />
      ) : (
        <section className="bg-[#12141F] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-8 relative overflow-hidden">
          <div className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#6366F1]/10 blur-3xl" />
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="space-y-2 max-w-xl">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-[11px] font-mono uppercase">
                <Lock className="w-3 h-3" /> Exclusivo Premium
              </span>
              <h2 className="font-serif text-xl text-zinc-100">
                Triângulo Invertido da Vida
              </h2>
              <p className="text-sm text-zinc-400">
                Desbloqueie a grade piramidal completa do seu nome de nascimento
                com identificação automática de sequências repetidas e ápice
                cabalístico.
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
