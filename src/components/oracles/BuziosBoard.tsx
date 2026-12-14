"use client";

import type { BuziosCastData } from "@/types";
import { cn } from "@/lib/utils";

export function BuziosBoard({ data }: { data: BuziosCastData }) {
  const isIre = data.polarity === "Iré";

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#23273D] bg-[#090A0F]/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400">
              Merindilogun — 16 Búzios
            </span>
            <h4 className="font-display text-lg font-semibold text-slate-100">
              Odu {data.oduNumber}: {data.oduName}
            </h4>
            <p className="text-xs text-[#D4AF37]">
              Orixá Respondente: {data.orixa}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={cn(
                "px-3 py-1 rounded-full text-xs font-mono font-semibold border",
                isIre
                  ? "bg-[#10B981]/15 text-[#10B981] border-[#10B981]/40"
                  : "bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37]/40"
              )}
            >
              {data.polarityLabel}
            </span>
          </div>
        </div>

        {/* Esteira de 16 conchas */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3 py-4 px-3 rounded-xl border border-[#23273D]/80 bg-[#12141F]/90">
          {data.shells.map((shell, idx) => {
            const isOpen = shell === 1;
            return (
              <div
                key={idx}
                className="flex flex-col items-center gap-1.5"
                title={`Búzio ${idx + 1}: ${isOpen ? "Aberto" : "Fechado"}`}
              >
                <div
                  className={cn(
                    "w-11 h-14 rounded-[50%_50%_46%_46%] flex items-center justify-center border transition-all shadow-inner",
                    isOpen
                      ? "bg-gradient-to-b from-[#F5EFE0] to-[#D7C7A3] border-[#D4AF37] shadow-[#D4AF37]/20"
                      : "bg-gradient-to-b from-[#1E2235] to-[#12141F] border-[#2E3452]"
                  )}
                >
                  {isOpen ? (
                    <div className="w-2.5 h-9 rounded-full bg-[#2A1F14] border border-[#8C6D3B]/60 shadow-inner" />
                  ) : (
                    <div className="w-6 h-8 rounded-full border border-dashed border-slate-500/30" />
                  )}
                </div>
                <span
                  className={cn(
                    "text-[10px] font-mono",
                    isOpen ? "text-[#D4AF37]" : "text-slate-500"
                  )}
                >
                  {isOpen ? "Aberto" : "Fechado"}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-slate-300">
          <span>
            Conchas abertas:{" "}
            <strong className="text-[#D4AF37]">{data.openCount}</strong> / 16
          </span>
          <span>
            Conchas fechadas:{" "}
            <strong className="text-slate-200">{data.closedCount}</strong> / 16
          </span>
        </div>

        <p className="mt-3 text-sm text-slate-300 leading-relaxed border-t border-[#23273D] pt-3">
          <span className="text-slate-400 font-medium">Conselho Tradicional: </span>
          {data.traditionalAdvice}
        </p>
      </div>
    </div>
  );
}
