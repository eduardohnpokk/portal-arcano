"use client";

import type { LenormandCastData } from "@/types";
import { cn } from "@/lib/utils";
import { Sparkles } from "lucide-react";
import { LenormandCardArt } from "./LenormandCardArt";

const POLARITY_STYLES: Record<string, string> = {
  Positiva: "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/30",
  Neutra: "bg-[#6366F1]/15 text-[#A5B4FC] border-[#6366F1]/30",
  Desafiadora: "bg-amber-500/15 text-amber-300 border-amber-500/30",
};

export function LenormandSpread({ data }: { data: LenormandCastData }) {
  return (
    <div className="space-y-4">
      <div
        className={cn(
          "grid gap-4",
          data.cards.length === 1
            ? "grid-cols-1 max-w-md mx-auto"
            : "grid-cols-1 md:grid-cols-3"
        )}
      >
        {data.cards.map((card) => (
          <div
            key={`${card.number}-${card.role}`}
            className="rounded-xl border border-[#23273D] bg-[#090A0F]/80 p-4 flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#6366F1]">
                  {card.role}
                </span>
                <span
                  className={cn(
                    "px-2 py-0.5 rounded text-[10px] font-mono border",
                    POLARITY_STYLES[card.polarity] ?? POLARITY_STYLES.Neutra
                  )}
                >
                  {card.polarity}
                </span>
              </div>

              <div className="flex justify-center mb-3">
                <LenormandCardArt
                  cardNumber={card.number}
                  name={card.name}
                  suit={card.suit}
                  size="md"
                />
              </div>

              <div className="flex items-baseline gap-2 mb-1">
                <span className="font-mono text-sm font-bold text-[#D4AF37]">
                  #{String(card.number).padStart(2, "0")}
                </span>
                <h4 className="font-display text-base font-semibold text-slate-100">
                  {card.name}
                </h4>
              </div>

              <p className="text-[11px] font-mono text-slate-400 mb-2">
                Naipe: {card.suit}
              </p>

              <p className="text-xs text-slate-300 leading-relaxed mb-3">
                {card.meaning}
              </p>
            </div>

            <div className="flex flex-wrap gap-1 pt-2 border-t border-[#23273D]">
              {card.keywords.map((kw) => (
                <span
                  key={kw}
                  className="px-1.5 py-0.5 rounded bg-[#1A1D2E] text-[10px] text-slate-300 border border-[#23273D]"
                >
                  {kw}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {data.hiddenCard && (
        <div className="rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <LenormandCardArt
              cardNumber={data.hiddenCard.number}
              name={data.hiddenCard.name}
              suit={data.hiddenCard.suit}
              size="sm"
            />
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                <span className="text-xs font-mono uppercase tracking-wider text-[#D4AF37]">
                  Carta Oculta (Soma Reduzida)
                </span>
              </div>
              <h5 className="font-display text-base font-semibold text-slate-100">
                #{String(data.hiddenCard.number).padStart(2, "0")} —{" "}
                {data.hiddenCard.name}
              </h5>
              <p className="text-[11px] font-mono text-slate-400">
                Naipe: {data.hiddenCard.suit}
              </p>
              <p className="text-xs text-slate-300">{data.hiddenCard.meaning}</p>
            </div>
          </div>
          {data.hiddenSumRaw !== null && (
            <div className="font-mono text-xs text-[#D4AF37] bg-[#090A0F]/80 border border-[#D4AF37]/30 rounded-lg px-3 py-2 shrink-0 self-start sm:self-center">
              {data.cards.map((c) => c.number).join(" + ")} = {data.hiddenSumRaw}{" "}
              → #{data.hiddenCard.number}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
