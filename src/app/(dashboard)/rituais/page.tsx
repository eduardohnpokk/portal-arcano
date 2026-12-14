"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Flame,
  Sparkles,
  Heart,
  Shield,
  Clock,
  Moon,
  Sun,
  Play,
  Pause,
  RotateCcw,
  ChevronRight,
  ChevronLeft,
  Lock,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { useDashboard } from "@/components/layout/DashboardContext";
import { cn } from "@/lib/utils";
import type {
  RitualCategory,
  RitualRecommendation,
  ScoredRitual,
} from "@/types";

interface RitualsApiResponse {
  ok: boolean;
  tier: "free" | "premium" | "master";
  isPremium: boolean;
  recommendation: RitualRecommendation;
  error?: string;
}

const CATEGORY_TABS: {
  id: RitualCategory;
  label: string;
  icon: typeof Sparkles;
  accent: string;
}[] = [
  {
    id: "prosperidade",
    label: "Prosperidade",
    icon: Sparkles,
    accent: "text-[#D4AF37] border-[#D4AF37]/50 bg-[#D4AF37]/10",
  },
  {
    id: "autoestima",
    label: "Autoestima",
    icon: Heart,
    accent: "text-rose-300 border-rose-500/50 bg-rose-500/10",
  },
  {
    id: "protecao",
    label: "Proteção Energética",
    icon: Shield,
    accent: "text-[#6366F1] border-[#6366F1]/50 bg-[#6366F1]/10",
  },
];

function formatSeconds(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatHourWindow(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return "--:--";
  }
}

export default function RituaisPage() {
  const { getIdToken, isPremium } = useDashboard();

  const [data, setData] = useState<RitualsApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<RitualCategory>("prosperidade");
  const [selectedRitual, setSelectedRitual] = useState<ScoredRitual | null>(
    null
  );

  // Estado do cronômetro interativo passo a passo
  const [stepIndex, setStepIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [ritualCompleted, setRitualCompleted] = useState(false);

  const loadRituals = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error("Sessão expirada. Faça login novamente.");

      const res = await fetch("/api/rituals/recommend", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = (await res.json()) as RitualsApiResponse;
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Falha ao carregar rituais.");
      }

      setData(json);
      const initial = json.recommendation.recommendedRitual;
      setActiveTab(initial.category);
      setSelectedRitual(initial);
      setStepIndex(0);
      setSecondsLeft(initial.steps[0]?.durationSeconds ?? 60);
      setIsRunning(false);
      setRitualCompleted(false);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar rituais."
      );
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    void loadRituals();
  }, [loadRituals]);

  const selectRitualForPractice = (ritual: ScoredRitual) => {
    if (ritual.locked) return;
    setSelectedRitual(ritual);
    setStepIndex(0);
    setSecondsLeft(ritual.steps[0]?.durationSeconds ?? 60);
    setIsRunning(false);
    setRitualCompleted(false);
  };

  // Timer tick
  useEffect(() => {
    if (!isRunning || !selectedRitual || ritualCompleted) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        // Avança automaticamente para o próximo passo ou finaliza
        const nextIdx = stepIndex + 1;
        if (nextIdx < selectedRitual.steps.length) {
          setStepIndex(nextIdx);
          return selectedRitual.steps[nextIdx].durationSeconds;
        }
        setIsRunning(false);
        setRitualCompleted(true);
        return 0;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, ritualCompleted, selectedRitual, stepIndex]);

  const goToStep = (idx: number) => {
    if (!selectedRitual) return;
    if (idx < 0 || idx >= selectedRitual.steps.length) return;
    setStepIndex(idx);
    setSecondsLeft(selectedRitual.steps[idx].durationSeconds);
    setIsRunning(false);
    setRitualCompleted(false);
  };

  const resetTimer = () => {
    if (!selectedRitual) return;
    setStepIndex(0);
    setSecondsLeft(selectedRitual.steps[0]?.durationSeconds ?? 60);
    setIsRunning(false);
    setRitualCompleted(false);
  };

  if (loading) {
    return (
      <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-10 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 text-[#D4AF37] animate-spin" />
        <p className="text-sm text-zinc-400">
          Calculando hora planetária atual e fase da Lua...
        </p>
      </div>
    );
  }

  if (error || !data?.recommendation) {
    return (
      <div className="bg-[#12141F] border border-rose-500/30 rounded-2xl p-8 text-center">
        <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto mb-3" />
        <h1 className="font-serif text-xl text-zinc-100 mb-2">
          Erro ao carregar Rituais
        </h1>
        <p className="text-sm text-zinc-400 mb-4">
          {error ?? "Tente atualizar a página."}
        </p>
        <button
          type="button"
          onClick={() => void loadRituals()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D4AF37] text-[#090A0F] font-semibold text-sm cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Tentar novamente
        </button>
      </div>
    );
  }

  const { recommendation } = data;
  const { planetaryHour, moonPhase, ritualsByCategory } = recommendation;
  const activeList = ritualsByCategory[activeTab] ?? [];
  const currentStep = selectedRitual?.steps[stepIndex] ?? null;
  const stepTotal = currentStep?.durationSeconds || 1;
  const stepProgress = ritualCompleted
    ? 100
    : Math.round(((stepTotal - secondsLeft) / stepTotal) * 100);

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-[#D4AF37] mb-1">
            Práticas Rápidas · 5 a 15 Minutos
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl text-[#D4AF37]">
            Pequenos Rituais &amp; Hora Planetária
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Práticas objetivas sincronizadas com a regência planetária da hora e
            a fase lunar atual.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadRituals()}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#12141F] border border-[#23273D] text-xs font-medium text-zinc-200 hover:border-[#D4AF37]/50 hover:text-[#D4AF37] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Atualizar Janela
        </button>
      </div>

      {/* Painel da Hora Planetária & Lua */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 bg-[#12141F] border border-[#D4AF37]/30 rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {planetaryHour.isDaytime ? (
                <Sun className="w-5 h-5 text-[#D4AF37]" />
              ) : (
                <Moon className="w-5 h-5 text-[#6366F1]" />
              )}
              <span className="text-xs font-mono uppercase tracking-wider text-[#D4AF37]">
                Hora Planetária Atual ·{" "}
                {planetaryHour.isDaytime ? "Diurna" : "Noturna"}
              </span>
            </div>
            <span className="text-xs font-mono text-zinc-300 bg-[#090A0F] border border-[#23273D] px-2.5 py-1 rounded-lg">
              {formatHourWindow(planetaryHour.startsAt)} –{" "}
              {formatHourWindow(planetaryHour.endsAt)}
            </span>
          </div>

          <div>
            <h2 className="font-serif text-xl text-zinc-100">
              Hora de {planetaryHour.planet}{" "}
              <span className="text-sm font-sans text-zinc-400 font-normal">
                (em {planetaryHour.weekdayName}, dia de {planetaryHour.dayPlanet})
              </span>
            </h2>
            <p className="text-xs text-zinc-300 mt-1">
              {planetaryHour.alignmentSummary}
            </p>
          </div>
        </div>

        <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-5 flex flex-col justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#6366F1]">
            <Moon className="w-4 h-4" />
            Fase Lunar
          </div>
          <div>
            <p className="font-serif text-xl text-zinc-100">{moonPhase.name}</p>
            <p className="text-xs text-zinc-400 mt-1">
              Iluminação: {Math.round(moonPhase.illumination * 100)}% ·{" "}
              {moonPhase.waxing ? "Ciclo Crescente" : "Ciclo Minguante"}
            </p>
          </div>
        </div>
      </div>

      {/* Abas das 3 Categorias */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer",
                  active
                    ? tab.accent
                    : "bg-[#12141F] border-[#23273D] text-zinc-400 hover:text-zinc-200"
                )}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {!isPremium && (
          <Link
            href="/assinatura"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-semibold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Free: 1 ritual da semana · Desbloquear todos
          </Link>
        )}
      </div>

      {/* Grid: Lista da Categoria + Cronômetro Interativo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Lista de Rituais da Aba */}
        <div className="lg:col-span-5 space-y-3">
          {activeList.map((ritual) => {
            const isSelected = selectedRitual?.id === ritual.id;
            const isWeeklyFree = ritual.id === recommendation.weeklyFreeRitualId;
            return (
              <button
                key={ritual.id}
                type="button"
                disabled={ritual.locked}
                onClick={() => selectRitualForPractice(ritual)}
                className={cn(
                  "w-full text-left rounded-2xl border p-4 transition-all",
                  ritual.locked
                    ? "bg-[#12141F]/50 border-[#23273D]/60 opacity-65 cursor-not-allowed"
                    : isSelected
                      ? "bg-[#12141F] border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.12)] cursor-pointer"
                      : "bg-[#12141F] border-[#23273D] hover:border-[#D4AF37]/40 cursor-pointer"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-serif text-base text-zinc-100">
                        {ritual.title}
                      </h3>
                      {isWeeklyFree && !isPremium && (
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/40">
                          Ritual da Semana
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      {ritual.summary}
                    </p>
                  </div>

                  {ritual.locked ? (
                    <Lock className="w-4 h-4 text-zinc-500 shrink-0 mt-1" />
                  ) : (
                    <span className="text-xs font-mono text-[#D4AF37] shrink-0">
                      {ritual.compatibilityScore}%
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-3 text-[11px] font-mono text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3 text-[#D4AF37]" />
                    {ritual.durationMinutes} min
                  </span>
                  <span>•</span>
                  <span>{ritual.matchReasons.join(" · ")}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Execução & Cronômetro Interativo Passo a Passo */}
        <div className="lg:col-span-7">
          {selectedRitual ? (
            <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#23273D] pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#D4AF37]">
                    <Flame className="w-3.5 h-3.5" />
                    Ritual Selecionado · {selectedRitual.durationMinutes} min
                  </div>
                  <h2 className="font-serif text-2xl text-zinc-100 mt-1">
                    {selectedRitual.title}
                  </h2>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-[#090A0F] border border-[#23273D] text-zinc-300">
                  Passo {stepIndex + 1} de {selectedRitual.steps.length}
                </span>
              </div>

              {/* Materiais Simples */}
              <div className="rounded-xl bg-[#090A0F] border border-[#23273D] p-3.5">
                <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 mb-2">
                  Materiais Necessários
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedRitual.materials.map((mat) => (
                    <span
                      key={mat}
                      className="text-xs px-2.5 py-1 rounded-lg bg-[#12141F] border border-[#23273D] text-zinc-200"
                    >
                      {mat}
                    </span>
                  ))}
                </div>
              </div>

              {/* Cronômetro Interativo */}
              {ritualCompleted ? (
                <div className="rounded-2xl bg-[#10B981]/10 border border-[#10B981]/40 p-6 text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-[#10B981] mx-auto" />
                  <h3 className="font-serif text-xl text-zinc-100">
                    Ritual Concluído com Presença
                  </h3>
                  <p className="text-sm italic text-[#10B981]">
                    &ldquo;{selectedRitual.affirmation}&rdquo;
                  </p>
                  <button
                    type="button"
                    onClick={resetTimer}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#12141F] border border-[#23273D] text-xs font-semibold text-zinc-200 hover:border-[#10B981]/50 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Refazer Ritual
                  </button>
                </div>
              ) : (
                currentStep && (
                  <div className="rounded-2xl bg-[#090A0F] border border-[#D4AF37]/30 p-5 space-y-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <span className="text-[11px] font-mono uppercase tracking-wider text-[#6366F1]">
                          Etapa {currentStep.order}
                        </span>
                        <h3 className="font-serif text-lg text-zinc-100">
                          {currentStep.title}
                        </h3>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-3xl font-bold text-[#D4AF37] tabular-nums">
                          {formatSeconds(secondsLeft)}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-zinc-300 leading-relaxed">
                      {currentStep.instruction}
                    </p>

                    {/* Barra de progresso da etapa */}
                    <div className="w-full h-1.5 rounded-full bg-[#12141F] overflow-hidden">
                      <div
                        className="h-full bg-[#D4AF37] transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(0, stepProgress))}%` }}
                      />
                    </div>

                    {/* Controles do Cronômetro */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setIsRunning((r) => !r)}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D4AF37] text-[#090A0F] text-xs font-bold hover:brightness-110 transition cursor-pointer"
                        >
                          {isRunning ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              Pausar
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              Iniciar Etapa
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={resetTimer}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#12141F] border border-[#23273D] text-xs text-zinc-300 hover:text-zinc-100 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reiniciar
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={stepIndex === 0}
                          onClick={() => goToStep(stepIndex - 1)}
                          className="p-2 rounded-xl bg-[#12141F] border border-[#23273D] text-zinc-300 disabled:opacity-40 cursor-pointer"
                          aria-label="Etapa anterior"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (stepIndex + 1 < selectedRitual.steps.length) {
                              goToStep(stepIndex + 1);
                            } else {
                              setIsRunning(false);
                              setRitualCompleted(true);
                            }
                          }}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#12141F] border border-[#23273D] text-xs text-zinc-200 hover:border-[#D4AF37]/40 cursor-pointer"
                        >
                          {stepIndex + 1 < selectedRitual.steps.length
                            ? "Próximo"
                            : "Concluir"}
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )
              )}

              {/* Lista resumida de todas as etapas */}
              <div className="space-y-2">
                <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  Roteiro Completo
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {selectedRitual.steps.map((step, idx) => {
                    const active = !ritualCompleted && idx === stepIndex;
                    const done =
                      ritualCompleted || idx < stepIndex;
                    return (
                      <button
                        key={step.order}
                        type="button"
                        onClick={() => goToStep(idx)}
                        className={cn(
                          "text-left rounded-xl border px-3 py-2.5 text-xs transition-colors cursor-pointer",
                          active
                            ? "bg-[#D4AF37]/10 border-[#D4AF37]/50 text-zinc-100"
                            : done
                              ? "bg-[#10B981]/5 border-[#10B981]/30 text-zinc-300"
                              : "bg-[#090A0F] border-[#23273D] text-zinc-400"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold">
                            {step.order}. {step.title}
                          </span>
                          <span className="font-mono text-[11px] text-zinc-500">
                            {formatSeconds(step.durationSeconds)}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Afirmação do Ritual */}
              <div className="rounded-xl bg-[#090A0F] border border-[#23273D] px-4 py-3">
                <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  Afirmação de Selagem
                </p>
                <p className="text-sm italic text-zinc-200 mt-1">
                  &ldquo;{selectedRitual.affirmation}&rdquo;
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
