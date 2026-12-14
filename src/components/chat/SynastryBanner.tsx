"use client";

import { Sparkles, Stars, Hash, HeartHandshake, Send, Loader2 } from "lucide-react";
import type { ChatMatch, ChatParticipantSummary } from "@/types";

interface SynastryBannerProps {
  match: ChatMatch;
  currentUid: string;
  sendingIcebreaker: boolean;
  onSendIcebreaker: (text: string) => void;
}

function getOtherParticipant(
  match: ChatMatch,
  currentUid: string
): ChatParticipantSummary | null {
  const otherUid = match.participants.find((id) => id !== currentUid);
  if (!otherUid || !match.participantProfiles) return null;
  return match.participantProfiles[otherUid] ?? null;
}

export function SynastryBanner({
  match,
  currentUid,
  sendingIcebreaker,
  onSendIcebreaker,
}: SynastryBannerProps) {
  const other = getOtherParticipant(match, currentUid);
  const breakdown = match.breakdown;
  const icebreakers = match.icebreakers ?? [];

  return (
    <div className="border-b border-[#23273D] bg-[#12141F]/90 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-lg font-semibold text-zinc-100 flex items-center gap-2">
            <span>{other?.displayName || "Conexão Astral"}</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-2.5 py-0.5 font-mono text-xs text-[#D4AF37]">
              <Sparkles className="w-3 h-3" />
              {match.compatibilityScore}% Sinastria
            </span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            {other?.sunSign ? `Sol em ${other.sunSign}` : "Mapa Natal"}
            {other?.moonSign ? ` • Lua em ${other.moonSign}` : ""}
            {other?.lifePath ? ` • Destino ${other.lifePath}` : ""}
          </p>
        </div>

        {breakdown && (
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-[#23273D] bg-[#090A0F]/80 px-2.5 py-1.5 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-zinc-400">
                <Stars className="w-3 h-3 text-[#6366F1]" />
                Astral
              </div>
              <div className="font-mono text-sm font-semibold text-zinc-100">
                {breakdown.astral}%
              </div>
            </div>

            <div className="rounded-lg border border-[#23273D] bg-[#090A0F]/80 px-2.5 py-1.5 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-zinc-400">
                <Hash className="w-3 h-3 text-[#10B981]" />
                Números
              </div>
              <div className="font-mono text-sm font-semibold text-zinc-100">
                {breakdown.numerology}%
              </div>
            </div>

            <div className="rounded-lg border border-[#23273D] bg-[#090A0F]/80 px-2.5 py-1.5 text-center">
              <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-zinc-400">
                <HeartHandshake className="w-3 h-3 text-[#D4AF37]" />
                Arcano {breakdown.coupleArcanaNumber}
              </div>
              <div className="text-[11px] font-semibold text-[#D4AF37] truncate max-w-[110px]">
                {breakdown.coupleArcanaName}
              </div>
            </div>
          </div>
        )}
      </div>

      {icebreakers.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[11px] uppercase tracking-wider text-zinc-400 font-medium">
            Quebra-gelos de Sinastria (envio em 1 clique)
          </p>
          <div className="flex flex-wrap gap-2">
            {icebreakers.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                disabled={sendingIcebreaker}
                onClick={() => onSendIcebreaker(prompt)}
                className="group inline-flex items-center gap-1.5 rounded-lg border border-[#23273D] bg-[#090A0F] hover:border-[#D4AF37]/50 hover:bg-[#D4AF37]/10 px-2.5 py-1.5 text-left text-xs text-zinc-300 hover:text-zinc-100 transition disabled:opacity-50"
              >
                {sendingIcebreaker ? (
                  <Loader2 className="w-3 h-3 shrink-0 animate-spin text-[#D4AF37]" />
                ) : (
                  <Send className="w-3 h-3 shrink-0 text-[#D4AF37] group-hover:translate-x-0.5 transition-transform" />
                )}
                <span className="line-clamp-1 max-w-[320px]">{prompt}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
