"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Star,
  Users,
  Sparkles,
  Calendar,
  Lock,
  Crown,
  Plus,
  Trash2,
  UserPlus,
  Check,
  Loader2,
  Home,
  AlertCircle,
} from "lucide-react";
import { useDashboard } from "@/components/layout/DashboardContext";
import { TarotCardArt } from "@/components/arcanos/TarotCardArt";
import {
  calculateIndividualArcana,
  calculatePersonalArcana,
  getArcanaInfo,
} from "@/engines/arcanos.engine";
import {
  ARCANA_DEEP_GUIDANCE,
  buildHouseSystemicParagraphs,
  buildMemberInteractionReading,
  buildYearCycleParagraphs,
} from "@/lib/interpretations/arcanos";
import { cn } from "@/lib/utils";
import type { FamilyMember } from "@/types";

const ROMAN_NUMERALS: Record<number, string> = {
  1: "I",
  2: "II",
  3: "III",
  4: "IV",
  5: "V",
  6: "VI",
  7: "VII",
  8: "VIII",
  9: "IX",
  10: "X",
  11: "XI",
  12: "XII",
  13: "XIII",
  14: "XIV",
  15: "XV",
  16: "XVI",
  17: "XVII",
  18: "XVIII",
  19: "XIX",
  20: "XX",
  21: "XXI",
  22: "XXII",
};

const ARCANA_GUIDANCE: Record<
  number,
  { essence: string; light: string; shadow: string }
> = {
  1: {
    essence: "O arquétipo do criador consciente que transforma intenção em realidade prática.",
    light: "Autonomia, clareza mental e coragem para inaugurar novos caminhos.",
    shadow: "Dispersão ou hesitação em usar o próprio potencial.",
  },
  2: {
    essence: "A guardiã do conhecimento silencioso e da percepção que vê além das aparências.",
    light: "Escuta profunda, discernimento intuitivo e serenidade.",
    shadow: "Retraimento excessivo ou dúvida sobre a própria intuição.",
  },
  3: {
    essence: "A matriz criativa que nutre projetos, relações e prosperidade orgânica.",
    light: "Fecundidade artística, generosidade e vitalidade acolhedora.",
    shadow: "Excesso de zelo ou negligência consigo mesmo.",
  },
  4: {
    essence: "A arquitetura sólida que organiza o caos em estabilidade e legado.",
    light: "Disciplina, liderança protetora e visão estratégica.",
    shadow: "Rigidez ou necessidade excessiva de controle.",
  },
  5: {
    essence: "A ponte entre tradição, ética e sabedoria transmitida com propósito.",
    light: "Coerência moral, mentoria inspiradora e pertencimento.",
    shadow: "Dogmatismo ou apego a regras ultrapassadas.",
  },
  6: {
    essence: "O chamado às escolhas alinhadas com o coração e aos vínculos verdadeiros.",
    light: "Harmonia afetiva, autenticidade e decisões conscientes.",
    shadow: "Indecisão prolongada por medo de desagradar.",
  },
  7: {
    essence: "A força em movimento que conquista objetivos através de foco e autodomínio.",
    light: "Determinação, avanço rápido e vitória merecida.",
    shadow: "Impaciência ou excesso de velocidade sem calibrar a rota.",
  },
  8: {
    essence: "A balança cósmica da verdade, responsabilidade e colheita justa.",
    light: "Imparcialidade, clareza de acordos e integridade.",
    shadow: "Autocrítica severa ou cobrança inflexível.",
  },
  9: {
    essence: "A lanterna interior que ilumina o caminho pela maturidade e contemplação.",
    light: "Prudência, sabedoria destilada e independência serena.",
    shadow: "Isolamento prolongado ou resistência em pedir apoio.",
  },
  10: {
    essence: "O giro inevitável dos ciclos que abre portais de virada e sincronicidade.",
    light: "Adaptabilidade, timing certeiro e abertura para oportunidades.",
    shadow: "Resistência às mudanças naturais do tempo.",
  },
  11: {
    essence: "A coragem suave que domina impulsos pela compaixão e presença firme.",
    light: "Resiliência, magnetismo sereno e força emocional.",
    shadow: "Explosões contidas ou desgaste por tentar sustentar tudo.",
  },
  12: {
    essence: "A pausa sagrada que inverte o olhar para revelar soluções inéditas.",
    light: "Desapego inteligente, empatia e sabedoria na espera.",
    shadow: "Sensação de estagnação ou autossacrifício desnecessário.",
  },
  13: {
    essence: "A alquimia radical do encerramento que libera espaço para o renascimento.",
    light: "Coragem para cortar excessos e iniciar fases mais verdadeiras.",
    shadow: "Medo de encerrar ciclos que já cumpriram sua função.",
  },
  14: {
    essence: "A síntese curativa que mistura opostos com medida, paciência e graça.",
    light: "Equilíbrio emocional, cura gradual e diplomacia refinada.",
    shadow: "Pressa em forçar resultados que pedem maturação.",
  },
  15: {
    essence: "O confronto lúcido com o desejo, o poder pessoal e as amarras invisíveis.",
    light: "Ambição consciente, magnetismo e libertação de padrões limitantes.",
    shadow: "Apegos compulsivos ou jogos de poder.",
  },
  16: {
    essence: "O relâmpago libertador que derruba estruturas frágeis para revelar a verdade.",
    light: "Despertar rápido, honestidade radical e reconstrução autêntica.",
    shadow: "Apego a fachadas que já não sustentam sua evolução.",
  },
  17: {
    essence: "A luz orientadora que restaura a fé, a inspiração e a fluidez do destino.",
    light: "Esperança lúcida, cura espiritual e criatividade transparente.",
    shadow: "Idealismo distante ou desalento temporário.",
  },
  18: {
    essence: "A travessia pelos mistérios do inconsciente, dos sonhos e da sensibilidade.",
    light: "Imaginação fértil, percepção sutil e profundidade emocional.",
    shadow: "Confusão mental ou projeção de medos antigos.",
  },
  19: {
    essence: "A irradiação solar de clareza, vitalidade, reconhecimento e alegria genuína.",
    light: "Confiança luminosa, prosperidade compartilhada e verdade visível.",
    shadow: "Orgulho excessivo ou busca por validação externa.",
  },
  20: {
    essence: "O despertar de um novo chamado que integra o passado em propósito elevado.",
    light: "Renovação vocacional, perdão libertador e clareza de missão.",
    shadow: "Adiar decisões importantes por culpa ou dúvida.",
  },
  21: {
    essence: "A coroação de um grande ciclo com plenitude, integração e expansão.",
    light: "Realização concreta, visão ampla e celebração das conquistas.",
    shadow: "Sensação de incompletude mesmo diante de grandes vitórias.",
  },
  22: {
    essence: "O sopro livre do potencial infinito pronto para o salto de fé.",
    light: "Espontaneidade, inovação destemida e leveza diante do novo.",
    shadow: "Imprudência ou dificuldade em sustentar compromissos.",
  },
};

interface FamilyAnalyzeResponse {
  ok: boolean;
  maxMembers: number;
  count: number;
  houseArcana: {
    number: number;
    name: string;
    keywords: string[];
    rawSum: number;
    calculatedAt: string;
  };
  titular: {
    name: string;
    arcanaNumber: number;
    arcanaName: string;
  };
  members: Array<FamilyMember & { id: string }>;
  interactions: Array<{
    memberId: string;
    memberName: string;
    relationship: string;
    interactionArcana: number;
    interactionArcanaName: string;
    interactionKeywords: string[];
    roleSummary: string;
    resonanceScore: number;
  }>;
  error?: string;
}

const RELATIONSHIP_OPTIONS = [
  "Cônjuge / Parceiro(a)",
  "Filho(a)",
  "Mãe",
  "Pai",
  "Irmão / Irmã",
  "Outro Familiar",
];

export default function ArcanosPage() {
  const { userDoc, isPremium, getIdToken } = useDashboard();
  const [activeTab, setActiveTab] = useState<"personal" | "family">("personal");

  // Estado da aba Dinâmica de Família
  const [familyData, setFamilyData] = useState<FamilyAnalyzeResponse | null>(
    null
  );
  const [familyLoading, setFamilyLoading] = useState(false);
  const [familyError, setFamilyError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [invitedId, setInvitedId] = useState<string | null>(null);

  // Formulário de novo membro
  const [memberName, setMemberName] = useState("");
  const [memberRelationship, setMemberRelationship] = useState(
    RELATIONSHIP_OPTIONS[0]
  );
  const [memberBirthDate, setMemberBirthDate] = useState("");

  const currentYear = new Date().getFullYear();
  const nextYear = currentYear + 1;
  const birthDate = userDoc?.profile?.birthDate ?? "";

  const personalArcana = useMemo(() => {
    if (!birthDate) return null;
    try {
      return calculatePersonalArcana(birthDate, currentYear);
    } catch {
      return userDoc?.computed_core?.personalArcana ?? null;
    }
  }, [birthDate, currentYear, userDoc?.computed_core?.personalArcana]);

  const fetchFamilyAnalysis = useCallback(async () => {
    if (!isPremium) return;
    setFamilyLoading(true);
    setFamilyError(null);
    try {
      const token = await getIdToken();
      if (!token) return;
      const res = await fetch("/api/family/analyze", {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const data = (await res.json()) as FamilyAnalyzeResponse;
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Falha ao carregar Dinâmica de Família.");
      }
      setFamilyData(data);
    } catch (err) {
      setFamilyError(
        err instanceof Error
          ? err.message
          : "Erro ao consultar Dinâmica de Família."
      );
    } finally {
      setFamilyLoading(false);
    }
  }, [isPremium, getIdToken]);

  useEffect(() => {
    if (activeTab === "family" && isPremium && !familyData && !familyLoading) {
      void fetchFamilyAnalysis();
    }
  }, [activeTab, isPremium, familyData, familyLoading, fetchFamilyAnalysis]);

  async function handleAddMember(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFamilyError(null);
    setSubmitting(true);
    try {
      const token = await getIdToken();
      if (!token) throw new Error("Sessão expirada.");
      const res = await fetch("/api/family/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: memberName.trim(),
          relationship: memberRelationship,
          birthDate: memberBirthDate,
        }),
      });
      const data = (await res.json()) as FamilyAnalyzeResponse;
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Não foi possível adicionar o membro.");
      }
      setFamilyData(data);
      setMemberName("");
      setMemberBirthDate("");
    } catch (err) {
      setFamilyError(
        err instanceof Error ? err.message : "Erro ao salvar membro familiar."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteMember(memberId: string) {
    setFamilyError(null);
    setDeletingId(memberId);
    try {
      const token = await getIdToken();
      if (!token) throw new Error("Sessão expirada.");
      const res = await fetch(
        `/api/family/analyze?id=${encodeURIComponent(memberId)}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = (await res.json()) as FamilyAnalyzeResponse;
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Não foi possível remover o membro.");
      }
      setFamilyData(data);
    } catch (err) {
      setFamilyError(
        err instanceof Error ? err.message : "Erro ao remover membro familiar."
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function handleInviteMember(memberId: string, name: string) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const inviteText = `Olá ${name}! Crie sua conta individual no Portal Arcano para explorar seu próprio mapa natal, numerologia e arcanos: ${origin}/login`;
    try {
      await navigator.clipboard.writeText(inviteText);
      setInvitedId(memberId);
      setTimeout(() => {
        setInvitedId((prev) => (prev === memberId ? null : prev));
      }, 2800);
    } catch {
      setInvitedId(memberId);
    }
  }

  if (!personalArcana) {
    return (
      <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-8 text-center">
        <Star className="w-8 h-8 text-[#D4AF37] mx-auto mb-3" />
        <h1 className="font-serif text-xl text-[#D4AF37] mb-2">
          Arcanos ainda não calculados
        </h1>
        <p className="text-sm text-zinc-400">
          Complete sua data de nascimento no onboarding para revelar seus
          Arcanos Maiores.
        </p>
      </div>
    );
  }

  const birthInfo = getArcanaInfo(personalArcana.birthArcana);
  const currentYearInfo = getArcanaInfo(personalArcana.yearArcana);
  const nextYearInfo = getArcanaInfo(
    personalArcana.nextYearArcana ?? personalArcana.yearArcana
  );

  const birthGuidance = ARCANA_DEEP_GUIDANCE[birthInfo.number] ?? ARCANA_GUIDANCE[birthInfo.number];
  const currentGuidance = ARCANA_DEEP_GUIDANCE[currentYearInfo.number] ?? ARCANA_GUIDANCE[currentYearInfo.number];
  const nextGuidance = ARCANA_DEEP_GUIDANCE[nextYearInfo.number] ?? ARCANA_GUIDANCE[nextYearInfo.number];
  const yearCycleTexts = buildYearCycleParagraphs({
    birthArcana: birthInfo.number,
    currentYear,
    currentYearArcana: currentYearInfo.number,
    nextYear,
    nextYearArcana: nextYearInfo.number,
  });

  return (
    <div className="space-y-6">
      {/* Cabeçalho + Abas */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-[#D4AF37] mb-1">
            22 Arcanos Maiores · Ciclos Anuais &amp; Sistêmicos
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl text-[#D4AF37]">
            Arcanos Pessoais &amp; Dinâmica de Família
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Arquétipo individual, regência dos anos {currentYear} e {nextYear} e
            leitura sistêmica da casa.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#12141F] border border-[#23273D]">
          <button
            type="button"
            onClick={() => setActiveTab("personal")}
            className={cn(
              "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer",
              activeTab === "personal"
                ? "bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/40"
                : "text-zinc-400 hover:text-zinc-200 border border-transparent"
            )}
          >
            <Star className="w-3.5 h-3.5" />
            Meus Arcanos
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("family")}
            className={cn(
              "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer",
              activeTab === "family"
                ? "bg-[#6366F1]/20 text-[#A5B4FC] border border-[#6366F1]/45"
                : "text-zinc-400 hover:text-zinc-200 border border-transparent"
            )}
          >
            <Users className="w-3.5 h-3.5" />
            Dinâmica de Família
            {!isPremium && <Lock className="w-3 h-3 text-[#D4AF37]" />}
          </button>
        </div>
      </div>

      {/* ABA 1: MEUS ARCANOS */}
      {activeTab === "personal" && (
        <div className="space-y-6">
          {/* Arcano Individual Detalhado do Titular */}
          <section className="bg-[#12141F] border border-[#D4AF37]/35 rounded-2xl p-6 sm:p-8 relative overflow-hidden">
            <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#D4AF37]/10 blur-3xl" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-4 flex flex-col items-center justify-center text-center rounded-2xl bg-[#090A0F] border border-[#D4AF37]/40 p-6">
                <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-500 mb-3">
                  Arcano Individual · {ROMAN_NUMERALS[birthInfo.number]}
                </span>
                <TarotCardArt
                  arcanaNumber={birthInfo.number}
                  title={birthInfo.name}
                  size="lg"
                />
                <div className="flex flex-wrap justify-center gap-1.5 mt-4">
                  {birthInfo.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-2.5 py-0.5 rounded-full bg-[#12141F] border border-[#D4AF37]/30 text-[11px] text-[#D4AF37]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-8 space-y-4">
                <div>
                  <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 mb-2">
                    Assinatura Arquetípica de {userDoc?.profile?.displayName}
                  </p>
                  <div className="space-y-3 text-sm text-zinc-200 leading-relaxed">
                    {ARCANA_DEEP_GUIDANCE[birthInfo.number]?.identityParagraphs.map(
                      (paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      )
                    ) ?? <p>{birthGuidance?.essence}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#090A0F] border border-[#10B981]/30 p-4">
                    <p className="text-xs font-mono uppercase tracking-wider text-[#10B981] mb-1.5">
                      Expressão Luminosa
                    </p>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      {birthGuidance?.light}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#090A0F] border border-[#6366F1]/30 p-4">
                    <p className="text-xs font-mono uppercase tracking-wider text-[#A5B4FC] mb-1.5">
                      Desafio Consciente
                    </p>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      {birthGuidance?.shadow}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Arcano do Ano Corrente e Ano Seguinte */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              {
                badge: `Ano Corrente · ${currentYear}`,
                info: currentYearInfo,
                guidance: currentGuidance,
                accent: "text-[#D4AF37]",
                border: "border-[#D4AF37]/30",
                cycleParagraph: yearCycleTexts.currentCycleText,
                cycleLabel: `Como ${currentYearInfo.name} atua sobre ${birthInfo.name} em ${currentYear}`,
              },
              {
                badge: `Ano Seguinte · ${nextYear}`,
                info: nextYearInfo,
                guidance: nextGuidance,
                accent: "text-[#A5B4FC]",
                border: "border-[#6366F1]/35",
                cycleParagraph: yearCycleTexts.transitionText,
                cycleLabel: `Preparando a transição para ${nextYear}`,
              },
            ].map((item) => (
              <section
                key={item.badge}
                className={cn(
                  "bg-[#12141F] border rounded-2xl p-6 space-y-4",
                  item.border
                )}
              >
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                  <TarotCardArt
                    arcanaNumber={item.info.number}
                    title={item.info.name}
                    size="md"
                  />

                  <div className="flex-1 space-y-3 text-center sm:text-left">
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-full">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {item.badge}
                        </span>
                        <h3 className={cn("font-serif text-2xl mt-1", item.accent)}>
                          {ROMAN_NUMERALS[item.info.number]} — {item.info.name}
                        </h3>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-[#090A0F] border border-[#23273D] font-mono text-xs text-zinc-300 shrink-0">
                        #{item.info.number}
                      </span>
                    </div>

                    <p className="text-sm text-zinc-200 leading-relaxed">
                      {item.guidance?.essence}
                    </p>

                    <div className="flex flex-wrap justify-center sm:justify-start gap-1.5">
                      {item.info.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="px-2.5 py-0.5 rounded-full bg-[#090A0F] border border-[#23273D] text-[11px] text-zinc-300"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="rounded-xl bg-[#090A0F] border border-[#23273D] p-4 space-y-2">
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#D4AF37]">
                    {item.cycleLabel}
                  </p>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {item.cycleParagraph}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#23273D] text-xs text-zinc-400">
                  <strong className="text-zinc-200">Foco Prático do Ciclo:</strong>{" "}
                  {item.guidance?.light}
                </div>
              </section>
            ))}
          </div>
        </div>
      )}

      {/* ABA 2: DINÂMICA DE FAMÍLIA */}
      {activeTab === "family" && (
        <>
          {!isPremium ? (
            <section className="bg-[#12141F] border border-[#D4AF37]/30 rounded-2xl p-6 sm:p-8 relative overflow-hidden">
              <div className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#6366F1]/10 blur-3xl" />
              <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
                <div className="space-y-2 max-w-xl">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-[11px] font-mono uppercase">
                    <Lock className="w-3 h-3" /> Exclusivo Premium
                  </span>
                  <h2 className="font-serif text-xl text-zinc-100">
                    Dinâmica de Família &amp; Arcano Regente da Casa
                  </h2>
                  <p className="text-sm text-zinc-400">
                    Cadastre até 5 membros familiares para calcular o Arcano
                    Regente da Casa e as interações sistêmicas entre todos os
                    integrantes.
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
          ) : (
            <div className="space-y-6">
              {familyError && (
                <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-4 flex items-center gap-3 text-sm text-rose-200">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{familyError}</span>
                </div>
              )}

              {/* Arcano Regente da Casa */}
              <section className="bg-[#12141F] border border-[#6366F1]/40 rounded-2xl p-6 relative overflow-hidden">
                <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-[#6366F1]/15 blur-3xl" />
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 flex-1">
                    {familyData && (
                      <TarotCardArt
                        arcanaNumber={familyData.houseArcana.number}
                        title={familyData.houseArcana.name}
                        size="md"
                      />
                    )}
                    <div className="space-y-3 flex-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-widest text-[#A5B4FC]">
                        <Home className="w-3.5 h-3.5" />
                        Arcano Regente da Casa
                      </span>
                      {familyLoading && !familyData ? (
                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Calculando campo sistêmico...
                        </div>
                      ) : familyData ? (
                        <>
                          <h2 className="font-serif text-2xl sm:text-3xl text-[#D4AF37]">
                            {ROMAN_NUMERALS[familyData.houseArcana.number]} —{" "}
                            {familyData.houseArcana.name}
                          </h2>
                          <div className="space-y-2 text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-2xl">
                            {buildHouseSystemicParagraphs({
                              houseArcanaNumber: familyData.houseArcana.number,
                              titularName: familyData.titular.name,
                              titularArcanaNumber: familyData.titular.arcanaNumber,
                              memberCount: familyData.count,
                            }).map((p, idx) => (
                              <p key={idx}>{p}</p>
                            ))}
                          </div>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {familyData.houseArcana.keywords.map((kw) => (
                              <span
                                key={kw}
                                className="px-2.5 py-0.5 rounded-full bg-[#090A0F] border border-[#6366F1]/35 text-[11px] text-[#A5B4FC]"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        </>
                      ) : null}
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#090A0F] border border-[#23273D] px-4 py-3 text-right shrink-0 self-start">
                    <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
                      Membros na Casa
                    </p>
                    <p className="font-mono text-2xl font-bold text-zinc-100">
                      {familyData?.count ?? 0}{" "}
                      <span className="text-sm text-zinc-500">/ 5</span>
                    </p>
                    <p className="text-[10px] text-zinc-500 mt-0.5">
                      + Titular ({userDoc?.profile?.displayName})
                    </p>
                  </div>
                </div>
              </section>

              {/* Formulário de Adição (Limite máximo de 5 membros) */}
              <section className="bg-[#12141F] border border-[#23273D] rounded-2xl p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="font-serif text-lg text-zinc-100">
                      Adicionar Membro Familiar
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Cada dependente gera apenas o resumo do seu papel na
                      dinâmica sistêmica da casa (sem mapa individual completo).
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleAddMember}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                  <div className="sm:col-span-4">
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Nome
                    </label>
                    <input
                      type="text"
                      required
                      value={memberName}
                      onChange={(e) => setMemberName(e.target.value)}
                      placeholder="Ex.: Maria Clara"
                      disabled={(familyData?.count ?? 0) >= 5 || submitting}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm text-zinc-100 focus:outline-none focus:border-[#D4AF37]/60 disabled:opacity-50"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Parentesco
                    </label>
                    <select
                      value={memberRelationship}
                      onChange={(e) => setMemberRelationship(e.target.value)}
                      disabled={(familyData?.count ?? 0) >= 5 || submitting}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm text-zinc-100 focus:outline-none focus:border-[#D4AF37]/60 disabled:opacity-50"
                    >
                      {RELATIONSHIP_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      Data de Nascimento
                    </label>
                    <input
                      type="date"
                      required
                      value={memberBirthDate}
                      onChange={(e) => setMemberBirthDate(e.target.value)}
                      disabled={(familyData?.count ?? 0) >= 5 || submitting}
                      className="w-full px-3.5 py-2 rounded-xl bg-[#090A0F] border border-[#23273D] text-sm text-zinc-100 font-mono focus:outline-none focus:border-[#D4AF37]/60 disabled:opacity-50"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={(familyData?.count ?? 0) >= 5 || submitting}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4AF37] text-[#090A0F] font-semibold text-sm hover:brightness-110 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {submitting ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                      Adicionar
                    </button>
                  </div>
                </form>

                {(familyData?.count ?? 0) >= 5 && (
                  <p className="text-xs text-[#D4AF37] mt-3">
                    Limite máximo de 5 membros familiares atingido. Remova um
                    membro para cadastrar outro.
                  </p>
                )}
              </section>

              {/* Lista de Dependentes: Resumo do Papel Familiar + Interação Sistêmica + Convite Discreto */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg text-zinc-100">
                    Papéis Familiares &amp; Interações Sistêmicas
                  </h3>
                </div>

                {!familyData || familyData.members.length === 0 ? (
                  <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-8 text-center">
                    <Sparkles className="w-7 h-7 text-[#6366F1] mx-auto mb-2" />
                    <p className="text-sm text-zinc-300 font-medium">
                      Nenhum dependente cadastrado ainda
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">
                      Adicione até 5 membros acima para revelar o Arcano Regente
                      da Casa e as interações sistêmicas.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {familyData.members.map((member) => {
                      const interaction = familyData.interactions.find(
                        (i) => i.memberId === member.id
                      );
                      const isInvited = invitedId === member.id;
                      const memberArcanaInfo = calculateIndividualArcana(
                        member.birthDate
                      );
                      const deepReading = interaction
                        ? buildMemberInteractionReading({
                            memberName: member.name,
                            relationship: member.relationship,
                            memberArcanaNumber: memberArcanaInfo.number,
                            titularName: familyData.titular.name,
                            titularArcanaNumber: familyData.titular.arcanaNumber,
                            interactionArcanaNumber: interaction.interactionArcana,
                            houseArcanaNumber: familyData.houseArcana.number,
                            resonanceScore: interaction.resonanceScore,
                          })
                        : null;

                      return (
                        <div
                          key={member.id}
                          className="bg-[#12141F] border border-[#23273D] rounded-2xl p-5 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-serif text-base text-zinc-100">
                                  {member.name}
                                </h4>
                                <p className="text-xs text-zinc-400">
                                  {member.relationship}
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => void handleDeleteMember(member.id)}
                                disabled={deletingId === member.id}
                                title="Remover membro"
                                className="p-1.5 rounded-lg bg-[#090A0F] border border-[#23273D] text-zinc-500 hover:text-rose-400 hover:border-rose-500/40 transition cursor-pointer disabled:opacity-50"
                              >
                                {deletingId === member.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>

                            {/* Miniaturas das Cartas: Arcano Pessoal do Familiar + Arcano de Interação */}
                            <div className="flex flex-wrap items-center gap-4 rounded-xl bg-[#090A0F] border border-[#23273D] p-3">
                              <div className="flex items-center gap-2.5">
                                <TarotCardArt
                                  arcanaNumber={memberArcanaInfo.number}
                                  title={memberArcanaInfo.name}
                                  size="sm"
                                />
                                <div>
                                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                                    Arcano Pessoal
                                  </span>
                                  <span className="text-xs font-serif text-[#D4AF37]">
                                    {ROMAN_NUMERALS[memberArcanaInfo.number]} ·{" "}
                                    {memberArcanaInfo.name}
                                  </span>
                                </div>
                              </div>

                              {interaction && (
                                <div className="flex items-center gap-2.5 sm:border-l sm:border-[#23273D] sm:pl-4">
                                  <TarotCardArt
                                    arcanaNumber={interaction.interactionArcana}
                                    title={interaction.interactionArcanaName}
                                    size="sm"
                                  />
                                  <div>
                                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 block">
                                      Interação ({interaction.resonanceScore}%)
                                    </span>
                                    <span className="text-xs font-serif text-[#A5B4FC]">
                                      {ROMAN_NUMERALS[interaction.interactionArcana]} ·{" "}
                                      {interaction.interactionArcanaName}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Leitura Sistêmica Desenvolvida */}
                            <div className="space-y-2 text-xs text-zinc-300 leading-relaxed bg-[#090A0F] border border-[#23273D] rounded-xl p-3.5">
                              {deepReading ? (
                                <>
                                  <p>{deepReading.roleDetail}</p>
                                  <p className="text-zinc-400 pt-1 border-t border-[#23273D]/70">
                                    {deepReading.interactionDetail}
                                  </p>
                                </>
                              ) : (
                                <p>{member.systemicSummary}</p>
                              )}
                            </div>
                          </div>

                          {/* Botão discreto de convite para conta individual */}
                          <div className="pt-3 border-t border-[#23273D] flex items-center justify-between gap-2">
                            <span className="text-[11px] text-zinc-500">
                              Leitura exclusiva do papel familiar
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                void handleInviteMember(member.id, member.name)
                              }
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#090A0F] border border-[#23273D] text-[11px] text-zinc-400 hover:text-[#D4AF37] hover:border-[#D4AF37]/40 transition cursor-pointer"
                            >
                              {isInvited ? (
                                <>
                                  <Check className="w-3 h-3 text-[#10B981]" />
                                  <span className="text-[#10B981]">
                                    Convite copiado
                                  </span>
                                </>
                              ) : (
                                <>
                                  <UserPlus className="w-3 h-3" />
                                  Convidar para conta individual
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
}
