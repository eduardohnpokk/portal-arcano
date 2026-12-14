"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Crown,
  Sparkles,
  Check,
  X,
  ShieldCheck,
  Infinity as InfinityIcon,
  QrCode,
  CreditCard,
  Calendar,
  AlertTriangle,
  Loader2,
  RefreshCw,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { useDashboard } from "@/components/layout/DashboardContext";
import { cn } from "@/lib/utils";
import type { SubscriptionStatus } from "@/types";

type CheckoutMode = "subscription" | "pix_avulso";
type PlanType = "monthly" | "annual" | "pix_30d";

interface PlanOption {
  id: PlanType;
  mode: CheckoutMode;
  title: string;
  badge?: string;
  price: string;
  period: string;
  subtext: string;
  highlight?: boolean;
  buttonLabel: string;
}

const PLAN_OPTIONS: PlanOption[] = [
  {
    id: "monthly",
    mode: "subscription",
    title: "Premium Mensal",
    price: "R$ 29,90",
    period: "/mês",
    subtext: "Renovação automática mensal. Cancele quando desejar.",
    buttonLabel: "Assinar Mensal",
  },
  {
    id: "annual",
    mode: "subscription",
    title: "Premium Anual",
    badge: "20% OFF",
    price: "R$ 287,00",
    period: "/ano",
    subtext: "Equivalente a R$ 23,92/mês. Economia de 2 meses no ano.",
    highlight: true,
    buttonLabel: "Assinar Anual com Desconto",
  },
  {
    id: "pix_30d",
    mode: "pix_avulso",
    title: "Passe Pix 30 Dias",
    badge: "SEM RENOVAÇÃO",
    price: "R$ 34,90",
    period: "pagamento único",
    subtext: "Acesso total por 30 dias via Pix, sem cobrança recorrente.",
    buttonLabel: "Pagar 30 Dias via Pix",
  },
];

interface ComparisonRow {
  feature: string;
  free: string | boolean;
  premium: string | boolean;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    feature: "Oráculos (Runas, I Ching, Cigano, Búzios)",
    free: "2 por dia (tiragem simples)",
    premium: "Ilimitado (simples e completa)",
  },
  {
    feature: "Síntese Oracular via IA (Gemini)",
    free: "Limitada à cota diária",
    premium: "Ilimitada em todas as tiragens",
  },
  {
    feature: "Astrologia & Trânsitos Diários",
    free: "Tríade + 6 trânsitos/dia",
    premium: "Mapa completo + Roda SVG + todos os trânsitos",
  },
  {
    feature: "Numerologia (Cabalística & Pitagórica)",
    free: "Resumo básico",
    premium: "Completa + Triângulo Invertido + Dívidas Cármicas",
  },
  {
    feature: "Arcanos Pessoais & Sinastria Familiar",
    free: "Arcano Natal e do Ano",
    premium: "Próximo Ano + Sinastria (até 5 membros)",
  },
  {
    feature: "Banhos Energéticos & Ervas",
    free: "Receita diária com filtro de saúde",
    premium: "Receita + Ciclo de Descarrego de 3 dias",
  },
  {
    feature: "Rituais Guiados com Cronômetro",
    free: "1 ritual gratuito por semana",
    premium: "Catálogo completo + Hora Planetária",
  },
  {
    feature: "Chat Astral & Sinastria",
    free: "Visualização limitada",
    premium: "Acesso completo e ilimitado",
  },
];

function formatDatePtBr(isoString?: string | null): string {
  if (!isoString) return "—";
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsed);
}

function getStatusBadgeInfo(status?: SubscriptionStatus, tier?: string) {
  if (tier !== "premium" && status !== "past_due") {
    return {
      label: "Gratuito",
      className: "bg-zinc-800/80 text-zinc-300 border-[#23273D]",
    };
  }
  switch (status) {
    case "active":
      return {
        label: "Ativo",
        className:
          "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40",
      };
    case "past_due":
      return {
        label: "Em Carência (3 dias)",
        className:
          "bg-amber-500/15 text-amber-300 border-amber-500/40",
      };
    case "canceled":
      return {
        label: "Cancelado",
        className: "bg-rose-500/15 text-rose-300 border-rose-500/40",
      };
    default:
      return {
        label: "Ativo",
        className:
          "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40",
      };
  }
}

function AssinaturaContent() {
  const searchParams = useSearchParams();
  const checkoutParam = searchParams.get("checkout");

  const { userDoc, isMaster, isPremium, loading, getIdToken, refreshUserDoc } =
    useDashboard();

  const [submittingPlan, setSubmittingPlan] = useState<PlanType | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCheckout = async (option: PlanOption) => {
    setError(null);
    setSubmittingPlan(option.id);
    try {
      const token = await getIdToken();
      if (!token) {
        setError("Sessão expirada. Faça login novamente para continuar.");
        return;
      }

      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          mode: option.mode,
          planType: option.id,
        }),
      });

      const data = (await res.json()) as {
        ok: boolean;
        initPoint?: string | null;
        alreadyActive?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setError(
          data.error ?? "Não foi possível iniciar o checkout no Mercado Pago."
        );
        return;
      }

      if (data.alreadyActive) {
        await refreshUserDoc();
        return;
      }

      if (data.initPoint) {
        window.location.href = data.initPoint;
      } else {
        setError(
          "O Mercado Pago não retornou a URL de checkout. Verifique a configuração."
        );
      }
    } catch (err) {
      console.error("Erro ao iniciar checkout:", err);
      setError("Erro de conexão ao iniciar pagamento. Tente novamente.");
    } finally {
      setSubmittingPlan(null);
    }
  };

  const handleRefreshStatus = async () => {
    setRefreshing(true);
    try {
      await refreshUserDoc();
    } finally {
      setRefreshing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#D4AF37]" />
      </div>
    );
  }

  // Painel exclusivo para a conta Master (eduardohnpokk@gmail.com)
  if (isMaster) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#12141F] via-[#151828] to-[#1A1610] p-6 sm:p-8 shadow-[0_0_40px_rgba(212,175,55,0.12)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#D4AF37]">
                <Crown className="h-7 w-7" />
              </div>
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Acesso Soberano
                </div>
                <h1 className="mt-2 font-display text-2xl font-bold tracking-wide text-[#F3F4F6] sm:text-3xl">
                  Status Master Vitalício Ativo
                </h1>
              </div>
            </div>

            <div className="rounded-xl border border-[#10B981]/40 bg-[#10B981]/10 px-4 py-2 text-right">
              <p className="font-mono text-[11px] uppercase tracking-wider text-[#10B981]">
                Cobrança
              </p>
              <p className="font-mono text-lg font-bold text-[#F3F4F6]">
                R$ 0,00 / vitalício
              </p>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-zinc-300">
            A conta{" "}
            <span className="font-mono text-[#D4AF37]">{userDoc?.email}</span>{" "}
            possui privilégios permanentes de{" "}
            <span className="font-mono text-[#F3F4F6]">role: master</span> e{" "}
            <span className="font-mono text-[#F3F4F6]">tier: premium</span>.
            Nenhuma cobrança será gerada e todas as travas de cota ou perfil
            estão permanentemente desativadas.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-[#23273D] bg-[#090A0F]/60 p-4">
              <div className="flex items-center gap-2 text-[#D4AF37]">
                <InfinityIcon className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Cotas Ilimitadas
                </span>
              </div>
              <p className="mt-1.5 text-xs text-zinc-400">
                Oráculos, interpretações Gemini, trânsitos e sinastria sem
                limites diários.
              </p>
            </div>

            <div className="rounded-xl border border-[#23273D] bg-[#090A0F]/60 p-4">
              <div className="flex items-center gap-2 text-[#6366F1]">
                <Sparkles className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Todos os Módulos
                </span>
              </div>
              <p className="mt-1.5 text-xs text-zinc-400">
                Astrologia, Numerologia, Arcanos, Banhos, Rituais e Chat Astral
                desbloqueados.
              </p>
            </div>

            <div className="rounded-xl border border-[#23273D] bg-[#090A0F]/60 p-4">
              <div className="flex items-center gap-2 text-[#10B981]">
                <ShieldCheck className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Proteção de Assinatura
                </span>
              </div>
              <p className="mt-1.5 text-xs text-zinc-400">
                Webhooks e checagens de faturamento nunca rebaixam o seu nível
                Master.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const subscription = userDoc?.subscription;
  const statusInfo = getStatusBadgeInfo(
    subscription?.status,
    subscription?.tier
  );

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4AF37]">
            Portal Arcano • Planos & Assinatura
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-wide text-[#F3F4F6] sm:text-3xl">
            Eleve sua Jornada Espiritual
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Desbloqueie oráculos ilimitados, mapa astral completo, numerologia
            cabalística e rituais guiados.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefreshStatus}
          disabled={refreshing}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[#23273D] bg-[#12141F] px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-[#D4AF37]/50 hover:text-[#D4AF37] disabled:opacity-50"
        >
          <RefreshCw
            className={cn("h-3.5 w-3.5", refreshing && "animate-spin")}
          />
          Atualizar Status
        </button>
      </div>

      {/* Feedback de retorno do checkout */}
      {checkoutParam === "success" && (
        <div className="flex items-start gap-3 rounded-xl border border-[#10B981]/40 bg-[#10B981]/10 p-4 text-sm text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]" />
          <div>
            <p className="font-semibold">Pagamento recebido!</p>
            <p className="mt-0.5 text-xs text-emerald-200/80">
              A confirmação oficial do Mercado Pago ativa seu acesso Premium
              automaticamente em alguns instantes.
            </p>
          </div>
        </div>
      )}

      {checkoutParam === "pending" && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
          <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <p className="font-semibold">Pagamento pendente de confirmação</p>
            <p className="mt-0.5 text-xs text-amber-200/80">
              Assim que o Pix ou cobrança for compensado pelo Mercado Pago, seu
              plano será atualizado automaticamente.
            </p>
          </div>
        </div>
      )}

      {checkoutParam === "failure" && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <div>
            <p className="font-semibold">Checkout não concluído</p>
            <p className="mt-0.5 text-xs text-rose-200/80">
              Nenhuma cobrança foi confirmada. Você pode tentar novamente
              abaixo quando quiser.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
          <span>{error}</span>
        </div>
      )}

      {/* Status atual da assinatura */}
      <div className="rounded-2xl border border-[#23273D] bg-[#12141F] p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              Sua Assinatura Atual
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-xl font-semibold text-[#F3F4F6]">
                {isPremium ? "Plano Premium" : "Plano Gratuito"}
              </h2>
              <span
                className={cn(
                  "inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider",
                  statusInfo.className
                )}
              >
                {statusInfo.label}
              </span>
            </div>
            {subscription?.status === "past_due" && (
              <p className="text-xs text-amber-300">
                Houve uma falha na renovação. Você está no período de carência
                de 3 dias com acesso mantido. Regularize para não perder o
                Premium.
              </p>
            )}
          </div>

          <div className="flex items-center gap-6 rounded-xl border border-[#23273D] bg-[#090A0F]/60 px-4 py-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                Válido até
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-semibold text-[#F3F4F6]">
                <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" />
                {formatDatePtBr(subscription?.validUntil)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Cards de Checkout Mercado Pago */}
      <div className="grid gap-5 md:grid-cols-3">
        {PLAN_OPTIONS.map((option) => {
          const isSubmitting = submittingPlan === option.id;
          return (
            <div
              key={option.id}
              className={cn(
                "relative flex flex-col justify-between rounded-2xl border p-6 transition",
                option.highlight
                  ? "border-[#D4AF37]/60 bg-gradient-to-b from-[#171928] to-[#12141F] shadow-[0_0_30px_rgba(212,175,55,0.1)]"
                  : "border-[#23273D] bg-[#12141F] hover:border-[#6366F1]/50"
              )}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-[#F3F4F6]">
                    {option.title}
                  </h3>
                  {option.badge && (
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider",
                        option.highlight
                          ? "bg-[#D4AF37] text-[#090A0F]"
                          : "border border-[#6366F1]/40 bg-[#6366F1]/15 text-[#A5B4FC]"
                      )}
                    >
                      {option.badge}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1.5">
                  <span className="font-mono text-3xl font-bold text-[#F3F4F6]">
                    {option.price}
                  </span>
                  <span className="text-xs text-zinc-400">{option.period}</span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                  {option.subtext}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleCheckout(option)}
                disabled={submittingPlan !== null}
                className={cn(
                  "mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60",
                  option.highlight
                    ? "bg-[#D4AF37] text-[#090A0F] hover:bg-[#E2BE4A]"
                    : option.mode === "pix_avulso"
                      ? "border border-[#10B981]/50 bg-[#10B981]/15 text-[#10B981] hover:bg-[#10B981]/25"
                      : "border border-[#6366F1]/50 bg-[#6366F1]/15 text-[#A5B4FC] hover:bg-[#6366F1]/25"
                )}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Conectando ao Mercado Pago...
                  </>
                ) : (
                  <>
                    {option.mode === "pix_avulso" ? (
                      <QrCode className="h-4 w-4" />
                    ) : (
                      <CreditCard className="h-4 w-4" />
                    )}
                    {option.buttonLabel}
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      {/* Tabela Comparativa Gratuito vs Premium */}
      <div className="overflow-hidden rounded-2xl border border-[#23273D] bg-[#12141F]">
        <div className="border-b border-[#23273D] px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-[#F3F4F6]">
            Comparativo: Plano Gratuito vs Plano Premium
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Todos os planos garantem cálculos astronômicos e numerológicos reais
            sem placebos.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#23273D] bg-[#090A0F]/60 text-xs uppercase tracking-wider text-zinc-400">
                <th className="px-6 py-3.5 font-medium">Recurso / Módulo</th>
                <th className="px-6 py-3.5 font-medium">Gratuito</th>
                <th className="px-6 py-3.5 font-medium text-[#D4AF37]">
                  Premium
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#23273D]/70">
              {COMPARISON_ROWS.map((row) => (
                <tr
                  key={row.feature}
                  className="transition hover:bg-white/[0.02]"
                >
                  <td className="px-6 py-3.5 font-medium text-zinc-200">
                    {row.feature}
                  </td>
                  <td className="px-6 py-3.5 text-xs text-zinc-400">
                    {typeof row.free === "boolean" ? (
                      row.free ? (
                        <Check className="h-4 w-4 text-[#10B981]" />
                      ) : (
                        <X className="h-4 w-4 text-zinc-600" />
                      )
                    ) : (
                      row.free
                    )}
                  </td>
                  <td className="px-6 py-3.5 text-xs font-medium text-[#F3F4F6]">
                    <span className="inline-flex items-center gap-1.5">
                      <Check className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                      {row.premium}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function AssinaturaPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#D4AF37]" />
        </div>
      }
    >
      <AssinaturaContent />
    </Suspense>
  );
}
