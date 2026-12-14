"use client";

import type { RunesCastData } from "@/types";
import { cn } from "@/lib/utils";

export function RunesSpread({ data }: { data: RunesCastData }) {
  return (
    <div
      className={cn(
        "grid gap-4",
        data.runes.length === 1
          ? "grid-cols-1 max-w-md mx-auto"
          : "grid-cols-1 md:grid-cols-3"
      )}
    >
      {data.runes.map((rune) => (
        <div
          key={`${rune.id}-${rune.position}`}
          className="rounded-xl border border-[#23273D] bg-[#090A0F]/80 p-4 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[#6366F1]">
                {rune.position}
              </span>
              {rune.isReversed && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Invertida
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 mb-3">
              <div
                className={cn(
                  "w-16 h-20 rounded-xl border border-[#D4AF37]/40 bg-[#12141F] flex items-center justify-center text-4xl text-[#D4AF37] select-none shrink-0",
                  rune.isReversed && "rotate-180"
                )}
                aria-label={`Glifo da runa ${rune.name}${rune.isReversed ? " invertida" : ""}`}
              >
                {rune.symbol}
              </div>
              <div>
                <h4 className="font-display text-lg font-semibold text-slate-100">
                  {rune.name}
                </h4>
                <p className="text-xs font-mono text-slate-400">
                  Aett de {rune.aett} · {rune.element}
                </p>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {rune.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="px-1.5 py-0.5 rounded bg-[#1A1D2E] text-[10px] text-slate-300 border border-[#23273D]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs leading-relaxed border-t border-[#23273D] pt-3">
              <p className="text-slate-200">
                <span className="text-[#10B981] font-semibold">Luz: </span>
                {rune.lightMeaning}
              </p>
              <p className="text-slate-400">
                <span className="text-[#D4AF37] font-semibold">Sombra: </span>
                {rune.shadowMeaning}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
