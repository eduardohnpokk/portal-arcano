"use client";

import { useMemo } from "react";
import { AlertTriangle, CheckCircle2, Sparkles } from "lucide-react";
import { TRIANGLE_SEQUENCE_DEEP } from "@/lib/interpretations/numerology";
import { cn } from "@/lib/utils";
import type { InvertedTriangleData } from "@/types";

interface InvertedTriangleGridProps {
  triangle: InvertedTriangleData;
  fullNameBirth: string;
}

const SEQUENCE_MEANINGS: Record<number, string> = {
  1: "Bloqueio de iniciativa ou indecisão — pede coragem para agir sem autossabotagem.",
  2: "Oscilação emocional ou insegurança afetiva — pede limites claros e autoestima.",
  3: "Dispersão criativa ou ruído na comunicação — pede foco e clareza verbal.",
  4: "Rigidez ou sensação de estagnação material — pede método com flexibilidade.",
  5: "Instabilidade ou impulsividade — pede disciplina nas mudanças.",
  6: "Sobrecarga afetiva ou excesso de controle familiar — pede equilíbrio ao cuidar.",
  7: "Isolamento ou autocrítica excessiva — pede confiança na intuição.",
  8: "Tensão com poder ou finanças — pede gestão estratégica e transparência.",
  9: "Apego a ciclos encerrados — pede desapego e renovação.",
};

function extractDisplayLetters(fullName: string): string[] {
  const letters: string[] = [];
  const normalized = fullName.normalize("NFC").trim();
  for (const ch of normalized) {
    const base = ch.normalize("NFD")[0]?.toUpperCase() ?? "";
    if (/^[A-Z]$/.test(base)) {
      letters.push(ch.toUpperCase());
    }
  }
  return letters;
}

export function InvertedTriangleGrid({
  triangle,
  fullNameBirth,
}: InvertedTriangleGridProps) {
  const letters = useMemo(
    () => extractDisplayLetters(fullNameBirth),
    [fullNameBirth]
  );

  // Mapa rápido de células pertencentes a sequências repetidas (>= 3 dígitos iguais seguidos)
  const highlightedCells = useMemo(() => {
    const set = new Set<string>();
    for (const seq of triangle.sequences) {
      for (let offset = 0; offset < seq.length; offset++) {
        set.add(`${seq.rowIndex}:${seq.startIndex + offset}`);
      }
    }
    return set;
  }, [triangle.sequences]);

  if (!triangle.rows.length) {
    return null;
  }

  return (
    <section className="bg-[#12141F] border border-[#23273D] rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-widest text-[#D4AF37] mb-1">
            Numerologia Cabalística · Exclusivo Premium
          </p>
          <h2 className="font-serif text-xl text-zinc-100">
            Triângulo Invertido da Vida
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Redução piramidal do nome de nascimento com destaque automático para
            sequências repetidas (3 ou mais dígitos consecutivos).
          </p>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-[#090A0F] border border-[#D4AF37]/40 text-right">
          <p className="text-[10px] font-mono uppercase tracking-wider text-zinc-500">
            Ápice do Triângulo
          </p>
          <p className="font-mono text-2xl font-bold text-[#D4AF37]">
            {triangle.apex}
          </p>
        </div>
      </div>

      {/* Grade Piramidal */}
      <div className="overflow-x-auto rounded-xl bg-[#090A0F] border border-[#23273D] p-4 sm:p-6">
        <div className="inline-flex flex-col items-center min-w-full gap-1.5">
          {/* Letras originais do nome acima da linha base */}
          {letters.length === triangle.baseRow.length && (
            <div className="flex items-center justify-center gap-1 mb-1">
              {letters.map((letter, idx) => (
                <span
                  key={`letter-${idx}`}
                  className="w-7 h-6 flex items-center justify-center text-[11px] font-mono font-semibold text-[#D4AF37]/85"
                >
                  {letter}
                </span>
              ))}
            </div>
          )}

          {/* Linhas do triângulo */}
          {triangle.rows.map((row, rowIndex) => {
            const isApexRow = rowIndex === triangle.rows.length - 1;
            return (
              <div
                key={`row-${rowIndex}`}
                className="flex items-center justify-center gap-1"
              >
                {row.map((digit, colIndex) => {
                  const isSeq = highlightedCells.has(`${rowIndex}:${colIndex}`);
                  return (
                    <span
                      key={`${rowIndex}-${colIndex}`}
                      className={cn(
                        "w-7 h-7 rounded-md flex items-center justify-center font-mono text-xs transition-colors border",
                        isApexRow
                          ? "bg-[#D4AF37] text-[#090A0F] border-[#FDE68A] font-bold shadow-[0_0_16px_rgba(212,175,55,0.45)]"
                          : isSeq
                            ? "bg-rose-500/20 text-rose-200 border-rose-400/60 font-bold shadow-[0_0_10px_rgba(244,63,94,0.25)]"
                            : rowIndex === 0
                              ? "bg-[#12141F] text-zinc-100 border-[#23273D] font-medium"
                              : "bg-[#12141F]/60 text-zinc-300 border-[#23273D]/70"
                      )}
                    >
                      {digit}
                    </span>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Diagnóstico de Sequências Repetidas */}
      <div className="rounded-xl bg-[#090A0F] border border-[#23273D] p-4">
        <div className="flex items-center gap-2 mb-3">
          {triangle.sequences.length > 0 ? (
            <AlertTriangle className="w-4 h-4 text-rose-400" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
          )}
          <h3 className="text-sm font-semibold text-zinc-100">
            {triangle.sequences.length > 0
              ? `Sequências Repetidas Detectadas (${triangle.sequences.length})`
              : "Fluxo Piramidal Limpo"}
          </h3>
        </div>

        {triangle.sequences.length === 0 ? (
          <p className="text-xs text-zinc-400 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
            Nenhuma sequência repetida de 3 ou mais dígitos consecutivos foi
            encontrada no seu Triângulo Invertido.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {triangle.sequences.map((seq, idx) => {
              const seqDeep = TRIANGLE_SEQUENCE_DEEP[seq.digit];
              return (
                <div
                  key={`${seq.rowIndex}-${seq.startIndex}-${idx}`}
                  className="rounded-lg bg-[#12141F] border border-rose-500/30 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-rose-300">
                      Sequência {seq.sequence}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500">
                      Linha {seq.rowIndex + 1} · Posição {seq.startIndex + 1}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed">
                    {seqDeep?.why ??
                      SEQUENCE_MEANINGS[seq.digit] ??
                      "Padrão repetitivo que merece atenção consciente no ciclo."}
                  </p>
                  {seqDeep && (
                    <p className="text-xs text-zinc-400 leading-relaxed pt-1 border-t border-[#23273D]/80">
                      <strong className="text-[#10B981]">Como transmutar:</strong>{" "}
                      {seqDeep.practice}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
