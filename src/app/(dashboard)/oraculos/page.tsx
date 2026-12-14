"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Sparkles,
  Lock,
  Crown,
  Loader2,
  Send,
  History,
  Save,
  Check,
  AlertCircle,
  Compass,
  BookOpen,
  ShieldAlert,
  Target,
} from "lucide-react";
import { useDashboard } from "@/components/layout/DashboardContext";
import { RunesSpread } from "@/components/oracles/RunesSpread";
import { IChingHexagramSVG } from "@/components/oracles/IChingHexagramSVG";
import { LenormandSpread } from "@/components/oracles/LenormandSpread";
import { LenormandCardArt } from "@/components/oracles/LenormandCardArt";
import { BuziosBoard } from "@/components/oracles/BuziosBoard";
import { cn } from "@/lib/utils";
import type {
  OracleInterpretation,
  OracleReading,
  OracleSpreadType,
  OracleSystem,
} from "@/types";

interface QuotaInfo {
  usedToday: number;
  dailyLimit: number | null;
  remaining: number | null;
  lastResetDate: string;
}

const ORACLE_OPTIONS: {
  id: OracleSystem;
  title: string;
  subtitle: string;
  simpleDesc: string;
  completeDesc: string;
}[] = [
  {
    id: "runas",
    title: "Runas (Elder Futhark)",
    subtitle: "24 Runas Nórdicas",
    simpleDesc: "1 Runa (Conselho Único)",
    completeDesc: "3 Runas / Cruz Rúnica + Inversões",
  },
  {
    id: "iching",
    title: "I Ching",
    subtitle: "64 Hexagramas (3 Moedas)",
    simpleDesc: "Hexagrama Primário",
    completeDesc: "Linhas Mutantes + Hexagrama Futuro",
  },
  {
    id: "baralho_cigano",
    title: "Baralho Cigano",
    subtitle: "36 Cartas Lenormand",
    simpleDesc: "1 Carta Central",
    completeDesc: "3 Cartas Combinatórias + Carta Oculta",
  },
  {
    id: "buzios",
    title: "Jogo de Búzios",
    subtitle: "16 Merindilogun",
    simpleDesc: "Leitura Direta do Odu",
    completeDesc: "Odu Completo + Polaridade Iré/Ibi",
  },
];

function getOracleTitle(system: OracleSystem): string {
  return ORACLE_OPTIONS.find((o) => o.id === system)?.title ?? system;
}

async function parseJsonSafely<T>(res: Response): Promise<T> {
  const rawText = await res.text();
  if (!rawText) {
    throw new Error(
      `Resposta vazia do servidor (HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ""}).`
    );
  }
  try {
    return JSON.parse(rawText) as T;
  } catch {
    const preview = rawText.replace(/\s+/g, " ").trim().slice(0, 180);
    throw new Error(
      `Erro HTTP ${res.status}: o servidor não retornou JSON válido (${preview}).`
    );
  }
}

function renderCastVisual(reading: OracleReading) {
  switch (reading.castData.system) {
    case "runas":
      return <RunesSpread data={reading.castData} />;
    case "iching":
      return <IChingHexagramSVG data={reading.castData} />;
    case "baralho_cigano":
      return <LenormandSpread data={reading.castData} />;
    case "buzios":
      return <BuziosBoard data={reading.castData} />;
    default:
      return null;
  }
}

export default function OraculosPage() {
  const { isMaster, isPremium, getIdToken, refreshUserDoc } = useDashboard();

  const [selectedSystem, setSelectedSystem] = useState<OracleSystem>("runas");
  const [spreadType, setSpreadType] = useState<OracleSpreadType>("simple");
  const [question, setQuestion] = useState("");

  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const [history, setHistory] = useState<OracleReading[]>([]);
  const [activeReading, setActiveReading] = useState<OracleReading | null>(null);

  const [loadingHistory, setLoadingHistory] = useState(true);
  const [casting, setCasting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch("/api/oracles/cast", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = await parseJsonSafely<{
        ok: boolean;
        quota?: QuotaInfo;
        readings?: OracleReading[];
      }>(res);
      if (res.ok && data.ok) {
        if (data.quota) setQuota(data.quota);
        if (data.readings) {
          setHistory(data.readings);
          if (data.readings.length > 0) {
            setActiveReading((prev) => prev ?? data.readings![0]);
          }
        }
      }
    } catch (err) {
      console.error("Erro ao carregar histórico:", err);
    } finally {
      setLoadingHistory(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    setNotesDraft(activeReading?.notes ?? "");
    setNotesSaved(false);
  }, [activeReading?.id, activeReading?.notes]);

  const handleSelectSpread = (type: OracleSpreadType) => {
    if (type === "complete" && !isPremium) return;
    setSpreadType(type);
  };

  const handleCast = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmed = question.trim();
    if (trimmed.length < 3) {
      setError("Escreva uma pergunta objetiva (mínimo 3 caracteres).");
      return;
    }

    setCasting(true);
    try {
      const token = await getIdToken();
      if (!token) {
        throw new Error("Sessão expirada. Faça login novamente.");
      }

      const res = await fetch("/api/oracles/cast", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          system: selectedSystem,
          spreadType: isPremium ? spreadType : "simple",
          question: trimmed,
        }),
      });

      const data = await parseJsonSafely<{
        ok: boolean;
        error?: string;
        reading?: OracleReading;
        quota?: QuotaInfo;
      }>(res);

      if (!res.ok || !data.ok || !data.reading) {
        throw new Error(
          data.error || `Falha ao consultar o oráculo (HTTP ${res.status}).`
        );
      }

      setActiveReading(data.reading);
      setHistory((prev) => [data.reading!, ...prev].slice(0, 15));
      if (data.quota) setQuota(data.quota);
      setQuestion("");
      void refreshUserDoc();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao processar a consulta."
      );
    } finally {
      setCasting(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!activeReading?.id) return;
    setSavingNotes(true);
    setNotesSaved(false);
    try {
      const token = await getIdToken();
      if (!token) return;

      const res = await fetch("/api/oracles/cast", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          readingId: activeReading.id,
          notes: notesDraft,
        }),
      });

      const data = await parseJsonSafely<{ ok: boolean; notes?: string }>(res);
      if (res.ok && data.ok) {
        const updatedNotes = data.notes ?? notesDraft;
        setActiveReading((prev) =>
          prev ? { ...prev, notes: updatedNotes } : prev
        );
        setHistory((prev) =>
          prev.map((item) =>
            item.id === activeReading.id
              ? { ...item, notes: updatedNotes }
              : item
          )
        );
        setNotesSaved(true);
      }
    } catch (err) {
      console.error("Erro ao salvar anotações:", err);
    } finally {
      setSavingNotes(false);
    }
  };

  const activeOption =
    ORACLE_OPTIONS.find((o) => o.id === selectedSystem) ?? ORACLE_OPTIONS[0];

  const interpretationObj: OracleInterpretation | null =
    activeReading && typeof activeReading.interpretation === "object"
      ? activeReading.interpretation
      : null;

  return (
    <div className="space-y-6">
      {/* Cabeçalho e Cota */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-[#D4AF37] mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            Módulo de Oráculos Híbrido
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-100">
            Câmara Oracular
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Entropia criptográfica real no servidor combinada à síntese objetiva
            dos símbolos tradicionais.
          </p>
        </div>

        <div className="rounded-xl border border-[#23273D] bg-[#12141F] px-4 py-3 flex items-center gap-3 self-start">
          <div className="text-right">
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400">
              Cota Diária
            </p>
            {isMaster ? (
              <p className="font-mono text-sm font-semibold text-[#D4AF37] flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5" />
                Ilimitado (Master)
              </p>
            ) : quota ? (
              <p className="font-mono text-sm font-semibold text-slate-100">
                {quota.usedToday} / {quota.dailyLimit} usadas hoje
              </p>
            ) : (
              <p className="font-mono text-xs text-slate-500">Carregando...</p>
            )}
          </div>
        </div>
      </div>

      {/* Formulário de Consulta */}
      <form
        onSubmit={handleCast}
        className="rounded-2xl border border-[#23273D] bg-[#12141F] p-5 space-y-5"
      >
        {/* Seletor de Oráculo */}
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2.5">
            1. Escolha o Sistema Oracular
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ORACLE_OPTIONS.map((opt) => {
              const active = selectedSystem === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedSystem(opt.id)}
                  className={cn(
                    "text-left rounded-xl border p-3.5 transition-all",
                    active
                      ? "border-[#D4AF37] bg-[#D4AF37]/10 shadow-[0_0_20px_rgba(212,175,55,0.12)]"
                      : "border-[#23273D] bg-[#090A0F]/70 hover:border-slate-600"
                  )}
                >
                  <p className="font-display text-sm font-semibold text-slate-100">
                    {opt.title}
                  </p>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">
                    {opt.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tiragem Simples vs Completa */}
        <div>
          <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2.5">
            2. Profundidade da Tiragem
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleSelectSpread("simple")}
              className={cn(
                "text-left rounded-xl border p-3.5 transition-all",
                spreadType === "simple"
                  ? "border-[#6366F1] bg-[#6366F1]/10"
                  : "border-[#23273D] bg-[#090A0F]/70 hover:border-slate-600"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm text-slate-100">
                  Tiragem Simples
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#1A1D2E] text-slate-300 border border-[#23273D]">
                  Free / Todos
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {activeOption.simpleDesc}
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleSelectSpread("complete")}
              disabled={!isPremium}
              className={cn(
                "text-left rounded-xl border p-3.5 transition-all",
                !isPremium
                  ? "border-[#23273D] bg-[#090A0F]/40 opacity-75 cursor-not-allowed"
                  : spreadType === "complete"
                    ? "border-[#D4AF37] bg-[#D4AF37]/10"
                    : "border-[#23273D] bg-[#090A0F]/70 hover:border-slate-600"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-medium text-sm text-slate-100 flex items-center gap-1.5">
                  {!isPremium && <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />}
                  Tiragem Completa
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30">
                  Premium / Master
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                {activeOption.completeDesc}
              </p>
            </button>
          </div>
          {!isPremium && (
            <p className="text-xs text-slate-400 mt-2">
              Quer desbloquear Cruz Rúnica, Hexagrama Derivado, Carta Oculta e
              20 consultas/dia?{" "}
              <Link
                href="/assinatura"
                className="text-[#D4AF37] hover:underline font-medium"
              >
                Conheça o Plano Premium
              </Link>
              .
            </p>
          )}
        </div>

        {/* Pergunta */}
        <div>
          <label
            htmlFor="oracle-question"
            className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2"
          >
            3. Sua Pergunta Objetiva
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="oracle-question"
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              maxLength={400}
              placeholder="Ex.: O que preciso enxergar sobre minha decisão profissional neste mês?"
              className="flex-1 rounded-xl border border-[#23273D] bg-[#090A0F] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]"
            />
            <button
              type="submit"
              disabled={casting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] disabled:opacity-60 text-[#090A0F] font-semibold text-sm px-6 py-3 transition-colors shrink-0"
            >
              {casting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sorteando...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Consultar Oráculo
                </>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {/* Resultado Ativo + Histórico */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Coluna Principal: Leitura Ativa */}
        <div className="lg:col-span-2 space-y-5">
          {activeReading ? (
            <div className="rounded-2xl border border-[#23273D] bg-[#12141F] p-5 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#23273D] pb-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-widest text-[#D4AF37]">
                    {getOracleTitle(activeReading.system)} ·{" "}
                    {activeReading.spreadType === "complete"
                      ? "Tiragem Completa"
                      : "Tiragem Simples"}
                  </span>
                  <h2 className="font-display text-lg font-semibold text-slate-100 mt-1">
                    &ldquo;{activeReading.question}&rdquo;
                  </h2>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  {new Date(activeReading.createdAt).toLocaleString("pt-BR", {
                    dateStyle: "short",
                    timeStyle: "short",
                  })}
                </span>
              </div>

              {/* Visual do Sorteio */}
              {renderCastVisual(activeReading)}

              {/* Interpretação Estruturada */}
              {interpretationObj ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="rounded-xl border border-[#23273D] bg-[#090A0F]/80 p-4">
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#6366F1] mb-1.5">
                      <Compass className="w-3.5 h-3.5" />
                      Diagnóstico
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {interpretationObj.diagnostico}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#23273D] bg-[#090A0F]/80 p-4">
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#D4AF37] mb-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      Dinâmica Oculta
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {interpretationObj.dinamicaOculta}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#23273D] bg-[#090A0F]/80 p-4">
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-400 mb-1.5">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      Alerta
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {interpretationObj.alerta}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#23273D] bg-[#090A0F]/80 p-4">
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#10B981] mb-1.5">
                      <Target className="w-3.5 h-3.5" />
                      Ação Prática
                    </div>
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {interpretationObj.acaoPratica}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[#23273D] bg-[#090A0F]/80 p-4 text-sm text-slate-200">
                  {String(activeReading.interpretation)}
                </div>
              )}

              {/* Anotações Pessoais */}
              <div className="border-t border-[#23273D] pt-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="oracle-notes"
                    className="text-xs font-mono uppercase tracking-wider text-slate-400"
                  >
                    Anotações Pessoais sobre esta Tiragem
                  </label>
                  {notesSaved && (
                    <span className="text-xs text-[#10B981] flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      Salvo
                    </span>
                  )}
                </div>
                <textarea
                  id="oracle-notes"
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => {
                    setNotesDraft(e.target.value);
                    setNotesSaved(false);
                  }}
                  placeholder="Registre suas percepções, sincronicidades ou desdobramentos..."
                  className="w-full rounded-xl border border-[#23273D] bg-[#090A0F] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    disabled={savingNotes || !activeReading.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#23273D] bg-[#1A1D2E] hover:border-[#D4AF37]/60 px-3.5 py-2 text-xs font-medium text-slate-200 disabled:opacity-50 transition-colors"
                  >
                    {savingNotes ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5 text-[#D4AF37]" />
                    )}
                    Salvar Anotação
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#23273D] bg-[#12141F] p-10 text-center space-y-2">
              <Sparkles className="w-8 h-8 text-[#D4AF37] mx-auto opacity-80" />
              <h3 className="font-display text-lg text-slate-100">
                Nenhuma tiragem selecionada
              </h3>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                Escolha um sistema acima, formule sua pergunta e realize sua
                primeira consulta com aleatoriedade criptográfica real.
              </p>
            </div>
          )}
        </div>

        {/* Coluna Lateral: Histórico Recente */}
        <div className="rounded-2xl border border-[#23273D] bg-[#12141F] p-5 space-y-4 self-start">
          <div className="flex items-center justify-between border-b border-[#23273D] pb-3">
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-[#D4AF37]" />
              <h3 className="font-display text-base font-semibold text-slate-100">
                Histórico Recente
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-400">
              {history.length}
            </span>
          </div>

          {loadingHistory ? (
            <div className="py-8 flex items-center justify-center text-slate-400 text-sm gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Carregando...
            </div>
          ) : history.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">
              Suas consultas salvas aparecerão aqui automaticamente.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
              {history.map((item) => {
                const isSelected = activeReading?.id === item.id;
                return (
                  <button
                    key={item.id ?? item.createdAt}
                    type="button"
                    onClick={() => setActiveReading(item)}
                    className={cn(
                      "w-full text-left rounded-xl border p-3 transition-all",
                      isSelected
                        ? "border-[#D4AF37] bg-[#D4AF37]/10"
                        : "border-[#23273D] bg-[#090A0F]/70 hover:border-slate-600"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#D4AF37]">
                        {getOracleTitle(item.system)}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {new Date(item.createdAt).toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                    <p className="text-xs text-slate-200 line-clamp-2 font-medium">
                      {item.question}
                    </p>
                    <p className="text-[11px] font-mono text-slate-400 mt-1.5 truncate">
                      {item.drawnSymbols.join(" · ")}
                    </p>
                    {item.castData.system === "baralho_cigano" &&
                      item.castData.cards.length > 0 && (
                        <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-[#23273D]/70 overflow-x-auto">
                          {item.castData.cards.map((c, idx) => (
                            <LenormandCardArt
                              key={`${c.number}-${idx}`}
                              cardNumber={c.number}
                              name={c.name}
                              suit={c.suit}
                              size="xs"
                            />
                          ))}
                          {item.castData.hiddenCard && (
                            <LenormandCardArt
                              cardNumber={item.castData.hiddenCard.number}
                              name={item.castData.hiddenCard.name}
                              suit={item.castData.hiddenCard.suit}
                              size="xs"
                              className="opacity-85 ring-1 ring-[#D4AF37]/40"
                            />
                          )}
                        </div>
                      )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
