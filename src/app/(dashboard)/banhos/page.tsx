"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Droplets,
  Flame,
  Sun,
  Snowflake,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Lock,
  Sparkles,
  Leaf,
  Moon,
  CalendarDays,
  Loader2,
  FlaskConical,
  ShoppingBasket,
  RefreshCw,
} from "lucide-react";
import { useDashboard } from "@/components/layout/DashboardContext";
import { cn } from "@/lib/utils";
import type {
  BathIntention,
  BathPrescription,
  HerbExtractionMethod,
  HerbTemperature,
} from "@/types";

interface SafeHerbSummary {
  id: string;
  name: string;
  scientificName: string;
  temperature: HerbTemperature;
  extractionMethod: HerbExtractionMethod;
  element: string;
  intentions: BathIntention[];
}

interface BathsApiResponse {
  ok: boolean;
  tier: "free" | "premium" | "master";
  isPremium: boolean;
  prescription: BathPrescription;
  availableSafeHerbs: SafeHerbSummary[];
  error?: string;
}

const INTENTION_OPTIONS: {
  id: BathIntention;
  label: string;
  subtitle: string;
}[] = [
  { id: "equilibrio", label: "Equilíbrio", subtitle: "Limpeza leve diária" },
  { id: "descarrego", label: "Descarrego", subtitle: "Corte & proteção" },
  { id: "prosperidade", label: "Prosperidade", subtitle: "Fluxo & abertura" },
  { id: "amor", label: "Amor Próprio", subtitle: "Magnetismo & calma" },
  { id: "clareza", label: "Clareza", subtitle: "Foco & lucidez" },
  { id: "sono", label: "Sono", subtitle: "Descanso & paz" },
];

const TEMP_BADGE: Record<
  HerbTemperature,
  { label: string; className: string; icon: typeof Flame }
> = {
  quente: {
    label: "Quente",
    className: "bg-rose-500/15 text-rose-300 border-rose-500/40",
    icon: Flame,
  },
  morna: {
    label: "Morna",
    className: "bg-amber-500/15 text-amber-300 border-amber-500/40",
    icon: Sun,
  },
  fria: {
    label: "Fria",
    className: "bg-sky-500/15 text-sky-300 border-sky-500/40",
    icon: Snowflake,
  },
};

const EXTRACTION_BADGE: Record<HerbExtractionMethod, string> = {
  decoccao: "Decocção (Fervura)",
  infusao: "Infusão (Abafado)",
  maceracao: "Maceração (A Frio)",
};

export default function BanhosPage() {
  const { getIdToken, isPremium, userDoc } = useDashboard();

  const [data, setData] = useState<BathsApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedIntent, setSelectedIntent] =
    useState<BathIntention>("equilibrio");
  const [pantryMode, setPantryMode] = useState(false);
  const [selectedPantryIds, setSelectedPantryIds] = useState<string[]>([]);
  const [includeCycle, setIncludeCycle] = useState(false);

  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const fetchPrescription = useCallback(
    async (opts?: {
      intent?: BathIntention;
      pantryIds?: string[];
      cycle?: boolean;
      isInitial?: boolean;
    }) => {
      if (opts?.isInitial) {
        setLoading(true);
      } else {
        setSubmitting(true);
      }
      setError(null);

      try {
        const token = await getIdToken();
        if (!token) {
          throw new Error("Sessão expirada. Faça login novamente.");
        }

        const res = await fetch("/api/baths/recommend", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            intent: opts?.intent ?? selectedIntent,
            pantryHerbIds:
              opts?.pantryIds !== undefined
                ? opts.pantryIds
                : pantryMode
                  ? selectedPantryIds
                  : [],
            includeThreeDayCycle: opts?.cycle ?? includeCycle,
          }),
        });

        const json = (await res.json()) as BathsApiResponse;
        if (!res.ok || !json.ok) {
          throw new Error(json.error || "Falha ao calcular prescrição.");
        }

        setData(json);
        setCheckedSteps({});
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Erro ao carregar prescrição botânica."
        );
      } finally {
        setLoading(false);
        setSubmitting(false);
      }
    },
    [getIdToken, includeCycle, pantryMode, selectedIntent, selectedPantryIds]
  );

  useEffect(() => {
    void fetchPrescription({ isInitial: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleIntentChange = (intent: BathIntention) => {
    if (!isPremium && intent !== "equilibrio") return;
    setSelectedIntent(intent);
    void fetchPrescription({
      intent,
      pantryIds: pantryMode ? selectedPantryIds : [],
      cycle: includeCycle,
    });
  };

  const togglePantryHerb = (herbId: string) => {
    setSelectedPantryIds((prev) =>
      prev.includes(herbId)
        ? prev.filter((id) => id !== herbId)
        : [...prev, herbId]
    );
  };

  const toggleChecklistItem = (key: string) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const prescription = data?.prescription ?? null;
  const safeHerbs = data?.availableSafeHerbs ?? [];

  if (loading) {
    return (
      <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-10 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 text-[#10B981] animate-spin" />
        <p className="text-sm text-zinc-400">
          Consultando fase lunar, dia planetário e contraindicações botânicas...
        </p>
      </div>
    );
  }

  if (error || !prescription) {
    return (
      <div className="bg-[#12141F] border border-rose-500/30 rounded-2xl p-8 text-center">
        <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto mb-3" />
        <h1 className="font-serif text-xl text-zinc-100 mb-2">
          Não foi possível montar o banho
        </h1>
        <p className="text-sm text-zinc-400 mb-4">
          {error ?? "Tente atualizar a página."}
        </p>
        <button
          type="button"
          onClick={() => void fetchPrescription({ isInitial: true })}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#10B981] text-[#090A0F] font-semibold text-sm cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          Tentar novamente
        </button>
      </div>
    );
  }

  const healthFlags = userDoc?.profile?.healthFlags;
  const hasAnyHealthFlag =
    Boolean(healthFlags?.pregnant) ||
    Boolean(healthFlags?.hypertensive) ||
    (healthFlags?.allergies?.length ?? 0) > 0;

  return (
    <div className="space-y-6">
      {/* Cabeçalho Boticário Moderno */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-[#10B981] mb-1">
            Boticário Alquímico · Fitoterapia Energética
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl text-[#10B981]">
            Banhos &amp; Sinergia de Ervas
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Prescrições botânicas calculadas pela fase da Lua, estação e dia
            planetário, com filtro clínico automático.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#12141F] border border-[#23273D] text-zinc-200">
            <Moon className="w-3.5 h-3.5 text-[#6366F1]" />
            {prescription.moonPhase.name}
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#12141F] border border-[#23273D] text-zinc-200">
            <CalendarDays className="w-3.5 h-3.5 text-[#D4AF37]" />
            {prescription.planetaryDay.weekdayName} ({prescription.planetaryDay.planet})
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#12141F] border border-[#10B981]/30 text-[#10B981]">
            <Leaf className="w-3.5 h-3.5" />
            {prescription.season.season}
          </span>
        </div>
      </div>

      {/* Trava Obrigatória de Segurança: Pescoço para Baixo */}
      {prescription.neckDownWarning && (
        <div className="rounded-2xl border border-rose-500/50 bg-rose-950/30 p-4 flex items-start gap-3 shadow-[0_0_24px_rgba(244,63,94,0.12)]">
          <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-rose-300 font-semibold">
              Regra Obrigatória de Aplicação
            </p>
            <p className="text-sm text-rose-100 mt-1 leading-relaxed">
              {prescription.neckDownWarning}
            </p>
          </div>
        </div>
      )}

      {/* Alertas de Saúde e Contraindicações Dinâmicas */}
      {(hasAnyHealthFlag || prescription.safetyAlerts.length > 0) && (
        <div className="rounded-2xl border border-amber-500/30 bg-[#12141F] p-4 space-y-2">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 text-amber-300 text-xs font-mono uppercase tracking-wider font-semibold">
              <AlertTriangle className="w-4 h-4" />
              Protocolo Clínico de Segurança Ativo
            </div>
            {prescription.filteredOutCount > 0 && (
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-200 border border-amber-500/30">
                {prescription.filteredOutCount} erva(s) bloqueada(s)
              </span>
            )}
          </div>
          <ul className="space-y-1 text-xs text-zinc-300">
            {prescription.safetyAlerts.map((alert, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <span className="text-amber-400 mt-0.5">•</span>
                <span>{alert}</span>
              </li>
            ))}
            {prescription.filteredOutReasons.length > 0 && (
              <li className="text-zinc-400 pt-1">
                Excluídas do seu catálogo:{" "}
                <span className="text-zinc-300">
                  {prescription.filteredOutReasons.join(" | ")}
                </span>
              </li>
            )}
          </ul>
        </div>
      )}

      {/* Controles de Intenção & Modo Despensa */}
      <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-lg text-zinc-100">
              Intenção da Prescrição
            </h2>
            <p className="text-xs text-zinc-400">
              {isPremium
                ? "Selecione o foco energético, use apenas ervas da sua despensa ou ative o ciclo de 3 dias."
                : "No plano Free você recebe a prescrição automática de equilíbrio do dia."}
            </p>
          </div>

          {!isPremium && (
            <Link
              href="/assinatura"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-semibold hover:bg-[#D4AF37]/25 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Desbloquear Intenções &amp; Ciclo 3 Dias
            </Link>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {INTENTION_OPTIONS.map((opt) => {
            const locked = !isPremium && opt.id !== "equilibrio";
            const active = prescription.intent === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={locked || submitting}
                onClick={() => handleIntentChange(opt.id)}
                className={cn(
                  "text-left rounded-xl border p-3 transition-all relative",
                  active
                    ? "bg-[#10B981]/15 border-[#10B981]/60 text-zinc-100 shadow-[0_0_16px_rgba(16,185,129,0.12)]"
                    : locked
                      ? "bg-[#090A0F]/60 border-[#23273D]/70 text-zinc-500 cursor-not-allowed opacity-70"
                      : "bg-[#090A0F] border-[#23273D] text-zinc-300 hover:border-[#10B981]/40 cursor-pointer"
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold">{opt.label}</span>
                  {locked && <Lock className="w-3 h-3 text-zinc-500" />}
                </div>
                <p className="text-[11px] text-zinc-400 mt-0.5">{opt.subtitle}</p>
              </button>
            );
          })}
        </div>

        {/* Controles Avançados Premium/Master */}
        {isPremium && (
          <div className="pt-3 border-t border-[#23273D] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const next = !pantryMode;
                  setPantryMode(next);
                  if (!next) {
                    void fetchPrescription({
                      intent: selectedIntent,
                      pantryIds: [],
                      cycle: includeCycle,
                    });
                  }
                }}
                className={cn(
                  "inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer",
                  pantryMode
                    ? "bg-[#10B981]/15 border-[#10B981]/50 text-[#10B981]"
                    : "bg-[#090A0F] border-[#23273D] text-zinc-300 hover:border-[#10B981]/40"
                )}
              >
                <ShoppingBasket className="w-3.5 h-3.5" />
                O que tenho em casa
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  const next = !includeCycle;
                  setIncludeCycle(next);
                  void fetchPrescription({
                    intent: selectedIntent,
                    pantryIds: pantryMode ? selectedPantryIds : [],
                    cycle: next,
                  });
                }}
                className={cn(
                  "inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer",
                  includeCycle
                    ? "bg-[#6366F1]/20 border-[#6366F1]/50 text-[#A5B4FC]"
                    : "bg-[#090A0F] border-[#23273D] text-zinc-300 hover:border-[#6366F1]/40"
                )}
              >
                <CalendarDays className="w-3.5 h-3.5" />
                Protocolo Ciclo 3 Dias
              </button>
            </div>

            {submitting && (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#10B981] font-mono">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Recalculando fórmula...
              </span>
            )}
          </div>
        )}

        {/* Seletor da Despensa */}
        {isPremium && pantryMode && (
          <div className="rounded-xl bg-[#090A0F] border border-[#23273D] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-zinc-300">
                Marque as ervas seguras disponíveis na sua casa (ervas
                contraindicadas já foram ocultadas):
              </p>
              <button
                type="button"
                disabled={selectedPantryIds.length === 0 || submitting}
                onClick={() =>
                  void fetchPrescription({
                    intent: selectedIntent,
                    pantryIds: selectedPantryIds,
                    cycle: includeCycle,
                  })
                }
                className="px-3.5 py-1.5 rounded-lg bg-[#10B981] text-[#090A0F] text-xs font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Montar com Selecionadas ({selectedPantryIds.length})
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {safeHerbs.map((h) => {
                const selected = selectedPantryIds.includes(h.id);
                return (
                  <button
                    key={h.id}
                    type="button"
                    onClick={() => togglePantryHerb(h.id)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer",
                      selected
                        ? "bg-[#10B981]/20 border-[#10B981] text-[#10B981] font-medium"
                        : "bg-[#12141F] border-[#23273D] text-zinc-400 hover:text-zinc-200"
                    )}
                  >
                    {h.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Fórmula Botânica & Balanço Térmico */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#12141F] border border-[#23273D] rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-mono uppercase tracking-wider text-[#10B981]">
                Fórmula do Dia · {prescription.intentLabel}
              </p>
              <h2 className="font-serif text-xl text-zinc-100 mt-0.5">
                Composição da Sinergia
              </h2>
            </div>

            <div className="flex items-center gap-2 text-[11px] font-mono">
              <span className="px-2 py-0.5 rounded-md bg-rose-500/10 text-rose-300 border border-rose-500/30">
                {prescription.thermalBalance.quente} Quente
              </span>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/30">
                {prescription.thermalBalance.morna} Morna
              </span>
              <span className="px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-300 border border-sky-500/30">
                {prescription.thermalBalance.fria} Fria
              </span>
            </div>
          </div>

          <p className="text-xs text-zinc-400 bg-[#090A0F] border border-[#23273D] rounded-xl px-3.5 py-2.5">
            {prescription.thermalBalance.summary}
          </p>

          <div className="space-y-3">
            {prescription.herbs.map((herb) => {
              const tempMeta = TEMP_BADGE[herb.temperature];
              const TempIcon = tempMeta.icon;
              return (
                <div
                  key={herb.id}
                  className="rounded-xl bg-[#090A0F] border border-[#23273D] p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-serif text-base text-zinc-100">
                          {herb.name}
                        </h3>
                        <span className="text-xs italic text-zinc-500">
                          ({herb.scientificName})
                        </span>
                      </div>
                      <p className="text-xs text-[#10B981] mt-0.5">
                        {herb.roleInSynergy}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-mono",
                          tempMeta.className
                        )}
                      >
                        <TempIcon className="w-3 h-3" />
                        {tempMeta.label}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981] text-[11px] font-mono">
                        {EXTRACTION_BADGE[herb.extractionMethod]}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {herb.preparationNote}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-zinc-500 pt-1">
                    <span>Parte: {herb.partsUsed}</span>
                    <span>• Regência: {herb.rulingPlanet}</span>
                    <span>• Elemento: {herb.element}</span>
                  </div>
                </div>
              );
            })}

            {prescription.includeCoarseSalt && (
              <div className="rounded-xl bg-[#090A0F] border border-rose-500/30 p-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif text-base text-rose-200">
                    Sal Grosso (1 colher de sopa)
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Dissolver apenas na água morna após coar as ervas. Nunca
                    aplicar acima do pescoço.
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full border border-rose-500/40 bg-rose-500/15 text-rose-300 text-[11px] font-mono shrink-0">
                  Pescoço p/ Baixo
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Checklist de Preparo por Método */}
        <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-[#10B981]" />
            <h2 className="font-serif text-lg text-zinc-100">
              Checklist de Preparo
            </h2>
          </div>

          <p className="text-xs text-zinc-400">
            Cada método extrai os princípios ativos sem degradar a planta. Marque
            conforme for preparando:
          </p>

          <div className="space-y-3">
            {prescription.preparationSteps.map((group) => {
              const key = `method_${group.method}`;
              const checked = Boolean(checkedSteps[key]);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleChecklistItem(key)}
                  className={cn(
                    "w-full text-left rounded-xl border p-3.5 transition-all cursor-pointer",
                    checked
                      ? "bg-[#10B981]/10 border-[#10B981]/50"
                      : "bg-[#090A0F] border-[#23273D] hover:border-[#10B981]/40"
                  )}
                >
                  <div className="flex items-start gap-2.5">
                    {checked ? (
                      <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-zinc-100">
                        {group.methodLabel}
                      </p>
                      <p className="text-[11px] font-mono text-[#10B981]">
                        Ervas: {group.herbs.join(", ")}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {group.waterTemp} · {group.steepTime}
                      </p>
                      <p className="text-xs text-zinc-300 leading-relaxed pt-1">
                        {group.instructions}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Etapa final de banho */}
            <button
              type="button"
              onClick={() => toggleChecklistItem("final_pour")}
              className={cn(
                "w-full text-left rounded-xl border p-3.5 transition-all cursor-pointer",
                checkedSteps.final_pour
                  ? "bg-[#10B981]/10 border-[#10B981]/50"
                  : "bg-[#090A0F] border-[#23273D] hover:border-[#10B981]/40"
              )}
            >
              <div className="flex items-start gap-2.5">
                {checkedSteps.final_pour ? (
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-zinc-100">
                    Finalização e Despejo
                  </p>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    Tome seu banho higiênico normal primeiro. Com o preparado já
                    coado e em temperatura confortável, despeje lentamente{" "}
                    <strong className="text-zinc-100">
                      {prescription.applicationRule === "neck_down"
                        ? "do pescoço para baixo"
                        : "dos ombros para baixo (ou da cabeça se desejar)"}
                    </strong>
                    . Deixe secar naturalmente ou dê leves batidinhas com a
                    toalha.
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Protocolo Ciclo de 3 Dias (Premium/Master) */}
      {prescription.threeDayCycle && (
        <div className="bg-[#12141F] border border-[#6366F1]/40 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Droplets className="w-5 h-5 text-[#6366F1]" />
              <h2 className="font-serif text-xl text-zinc-100">
                Protocolo de Ciclo de 3 Dias
              </h2>
            </div>
            <span className="text-xs font-mono text-[#A5B4FC]">
              Descarrego → Ativação → Selagem
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {prescription.threeDayCycle.map((dayItem) => (
              <div
                key={dayItem.day}
                className="rounded-xl bg-[#090A0F] border border-[#23273D] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-[#10B981] font-semibold">
                    {dayItem.title}
                  </span>
                  {dayItem.applicationRule === "neck_down" && (
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/30">
                      Pescoço p/ baixo
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-300">{dayItem.focus}</p>
                <div className="flex flex-wrap gap-1.5">
                  {dayItem.herbs.map((h) => (
                    <span
                      key={h}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-[#12141F] border border-[#23273D] text-zinc-200"
                    >
                      {h}
                    </span>
                  ))}
                  {dayItem.includeCoarseSalt && (
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/30 text-rose-300">
                      + Sal Grosso
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed pt-1 border-t border-[#23273D]">
                  {dayItem.guidance}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
