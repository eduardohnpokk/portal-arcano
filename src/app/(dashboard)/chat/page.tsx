"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  MessageCircle,
  Sparkles,
  Loader2,
  RefreshCw,
  Crown,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { useDashboard } from "@/components/layout/DashboardContext";
import { MatchCard } from "@/components/chat/MatchCard";
import { ChatWindow } from "@/components/chat/ChatWindow";
import type { ChatMatch } from "@/types";

interface MatchesApiResponse {
  ok: boolean;
  tier: "free" | "premium" | "master";
  isPremium: boolean;
  discoverableInChat: boolean;
  chatIntent: string | null;
  matches: ChatMatch[];
  error?: string;
}

export default function ChatPage() {
  const { user, userDoc, isPremium, getIdToken } = useDashboard();
  const [matches, setMatches] = useState<ChatMatch[]>([]);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const token = await getIdToken();
      if (!token) {
        throw new Error("Sessão expirada.");
      }

      const res = await fetch("/api/chat/matches", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = (await res.json()) as MatchesApiResponse;
      if (!res.ok || !data.ok) {
        throw new Error(
          data.error || "Não foi possível carregar suas conexões."
        );
      }

      setMatches(data.matches);
      setSelectedMatchId((prev) => {
        if (prev && data.matches.some((m) => m.id === prev)) return prev;
        return data.matches[0]?.id ?? null;
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro ao carregar chat astral."
      );
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    void loadMatches();
  }, [loadMatches]);

  const currentUid = user?.uid ?? userDoc?.uid ?? "";
  const selectedMatch =
    matches.find((m) => m.id === selectedMatchId) ?? matches[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-100 flex items-center gap-2.5">
            <MessageCircle className="w-6 h-6 text-[#D4AF37]" />
            Chat de Sinastria
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Conexões calculadas por planetas pessoais, numerologia e Arcano da
            Relação.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {isPremium ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#10B981]/10 px-3 py-1.5 text-xs font-medium text-[#10B981]">
              <Crown className="w-3.5 h-3.5" />
              Chat Livre (Sem filtro DLP)
            </span>
          ) : (
            <Link
              href="/assinatura"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1.5 text-xs font-medium text-[#D4AF37] hover:bg-[#D4AF37]/20 transition"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Plano Free • DLP Ativo
            </Link>
          )}

          <button
            type="button"
            onClick={() => void loadMatches()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#23273D] bg-[#12141F] hover:border-[#6366F1]/60 px-3 py-2 text-xs font-medium text-zinc-200 transition disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Atualizar
          </button>
        </div>
      </div>

      {!userDoc?.profile?.discoverableInChat && (
        <div className="rounded-xl border border-[#6366F1]/40 bg-[#6366F1]/10 p-3.5 flex items-start gap-2.5 text-xs text-zinc-200">
          <AlertCircle className="w-4 h-4 text-[#A5B4FC] shrink-0 mt-0.5" />
          <p>
            Seu perfil está com a descoberta desativada (
            <code className="font-mono text-[#A5B4FC]">
              discoverableInChat: false
            </code>
            ). Você continua vendo conexões existentes, mas não entra em novas
            buscas automáticas.
          </p>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {loading && matches.length === 0 ? (
        <div className="rounded-2xl border border-[#23273D] bg-[#12141F] p-12 flex flex-col items-center justify-center gap-3 text-zinc-400">
          <Loader2 className="w-6 h-6 animate-spin text-[#D4AF37]" />
          <p className="text-sm">Calculando sinastrias compatíveis...</p>
        </div>
      ) : matches.length === 0 ? (
        <div className="rounded-2xl border border-[#23273D] bg-[#12141F] p-10 text-center space-y-3">
          <div className="w-12 h-12 mx-auto rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 flex items-center justify-center text-[#D4AF37]">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="font-serif text-lg text-zinc-100">
            Nenhuma conexão compatível encontrada ainda
          </h2>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">
            Assim que outros viajantes com intenção mútua (
            <span className="text-zinc-200">
              {userDoc?.profile?.chatIntent?.replace("_", " ")}
            </span>
            ) e afinidade estiverem disponíveis, suas sinastrias aparecerão aqui.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Lista de Conexões */}
          <div className="lg:col-span-4 space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
            {matches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                currentUid={currentUid}
                selected={selectedMatch?.id === match.id}
                onSelect={() => setSelectedMatchId(match.id ?? null)}
              />
            ))}
          </div>

          {/* Janela do Chat */}
          <div className="lg:col-span-8">
            {selectedMatch && currentUid ? (
              <ChatWindow
                match={selectedMatch}
                currentUid={currentUid}
                isPremium={isPremium}
                getIdToken={getIdToken}
              />
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
