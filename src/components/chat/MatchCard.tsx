"use client";

import { Sparkles, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMatch, ChatParticipantSummary } from "@/types";

interface MatchCardProps {
  match: ChatMatch;
  currentUid: string;
  selected: boolean;
  onSelect: () => void;
}

function getOtherParticipant(
  match: ChatMatch,
  currentUid: string
): ChatParticipantSummary | null {
  const otherUid = match.participants.find((id) => id !== currentUid);
  if (!otherUid || !match.participantProfiles) return null;
  return match.participantProfiles[otherUid] ?? null;
}

function formatShortTime(iso: string | null): string {
  if (!iso) return "Nova conexão";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
  }).format(date);
}

export function MatchCard({
  match,
  currentUid,
  selected,
  onSelect,
}: MatchCardProps) {
  const other = getOtherParticipant(match, currentUid);
  const displayName = other?.displayName || "Viajante Arcano";
  const sunSign = other?.sunSign || "Sol oculto";
  const moonSign = other?.moonSign || "Lua oculta";
  const coupleArcana = match.breakdown
    ? `Arcano ${match.breakdown.coupleArcanaNumber} • ${match.breakdown.coupleArcanaName}`
    : match.sharedThemes[0] ?? "Sinastria Ativa";

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "w-full text-left rounded-xl border p-3.5 transition-all",
        selected
          ? "bg-[#6366F1]/12 border-[#6366F1]/60 shadow-[0_0_20px_rgba(99,102,241,0.14)]"
          : "bg-[#12141F] border-[#23273D] hover:border-[#D4AF37]/40 hover:bg-[#161928]"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-serif text-sm font-semibold text-zinc-100 truncate">
              {displayName}
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
            ☉ {sunSign} • ☽ {moonSign}
          </p>
        </div>

        <span className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#D4AF37]">
          <Sparkles className="w-3 h-3" />
          {match.compatibilityScore}%
        </span>
      </div>

      <p className="mt-2 text-[11px] text-[#A5B4FC] font-medium truncate">
        {coupleArcana}
      </p>

      <div className="mt-2 pt-2 border-t border-[#23273D]/70 flex items-center justify-between gap-2 text-[11px] text-zinc-400">
        <span className="truncate flex items-center gap-1.5">
          <MessageCircle className="w-3 h-3 shrink-0 text-zinc-500" />
          {match.lastMessagePreview || "Envie um quebra-gelo astral"}
        </span>
        <span className="shrink-0 font-mono text-[10px] text-zinc-500">
          {formatShortTime(match.lastMessageAt)}
        </span>
      </div>
    </button>
  );
}
