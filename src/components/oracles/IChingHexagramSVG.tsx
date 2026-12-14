"use client";

import type { IChingCastData, IChingHexagram, IChingLine } from "@/types";
import { ArrowRight } from "lucide-react";

interface HexagramFigureProps {
  hexagram: IChingHexagram;
  lines: IChingLine[];
  isDerived?: boolean;
}

function HexagramFigure({
  hexagram,
  lines,
  isDerived = false,
}: HexagramFigureProps) {
  // SVG desenha de cima (linha 6) para baixo (linha 1)
  const orderedTopToBottom = [...lines].sort((a, b) => b.position - a.position);

  return (
    <div className="rounded-xl border border-[#23273D] bg-[#090A0F]/80 p-4 flex flex-col items-center text-center">
      <span className="text-[11px] font-mono uppercase tracking-widest text-slate-400 mb-1">
        {isDerived ? "Hexagrama Derivado (Futuro)" : "Hexagrama Primário"}
      </span>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl text-[#D4AF37]" aria-hidden="true">
          {hexagram.unicode}
        </span>
        <h4 className="font-display text-base font-semibold text-slate-100">
          {hexagram.number}. {hexagram.name}
        </h4>
        <span className="text-xs font-mono text-[#6366F1]">
          ({hexagram.pinyin})
        </span>
      </div>

      <svg
        viewBox="0 0 220 136"
        className="w-52 h-32 mb-3"
        role="img"
        aria-label={`Hexagrama ${hexagram.number} ${hexagram.name}`}
      >
        {orderedTopToBottom.map((line, idx) => {
          const y = 14 + idx * 20;
          const yang = isDerived
            ? line.value === 6
              ? true
              : line.value === 9
                ? false
                : line.isYang
            : line.isYang;
          const changing = !isDerived && line.isChanging;
          const strokeColor = changing ? "#D4AF37" : "#E2E8F0";

          return (
            <g key={line.position}>
              <text
                x="8"
                y={y + 4}
                fill="#64748B"
                fontSize="10"
                fontFamily="monospace"
              >
                L{line.position}
              </text>

              {yang ? (
                <line
                  x1="34"
                  y1={y}
                  x2="174"
                  y2={y}
                  stroke={strokeColor}
                  strokeWidth="6"
                  strokeLinecap="round"
                />
              ) : (
                <>
                  <line
                    x1="34"
                    y1={y}
                    x2="94"
                    y2={y}
                    stroke={strokeColor}
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <line
                    x1="114"
                    y1={y}
                    x2="174"
                    y2={y}
                    stroke={strokeColor}
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </>
              )}

              {!isDerived && (
                <text
                  x="186"
                  y={y + 4}
                  fill={changing ? "#D4AF37" : "#64748B"}
                  fontSize="11"
                  fontFamily="monospace"
                  fontWeight={changing ? "700" : "400"}
                >
                  {line.value}
                  {line.value === 9 ? " ○" : line.value === 6 ? " ✕" : ""}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <div className="text-xs text-slate-400 space-y-1">
        <p>
          <span className="text-slate-500">Superior:</span>{" "}
          <span className="text-slate-200">{hexagram.upperTrigram}</span> ·{" "}
          <span className="text-slate-500">Inferior:</span>{" "}
          <span className="text-slate-200">{hexagram.lowerTrigram}</span>
        </p>
        <p className="text-slate-300 italic pt-1">&ldquo;{hexagram.judgment}&rdquo;</p>
      </div>
    </div>
  );
}

export function IChingHexagramSVG({ data }: { data: IChingCastData }) {
  return (
    <div className="space-y-4">
      <div
        className={
          data.derivedHexagram
            ? "grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center"
            : "max-w-md mx-auto"
        }
      >
        <HexagramFigure
          hexagram={data.primaryHexagram}
          lines={data.lines}
        />

        {data.derivedHexagram && (
          <>
            <div className="flex justify-center">
              <div className="rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 p-2 text-[#D4AF37]">
                <ArrowRight className="w-5 h-5 rotate-90 md:rotate-0" />
              </div>
            </div>
            <HexagramFigure
              hexagram={data.derivedHexagram}
              lines={data.lines}
              isDerived
            />
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#23273D] bg-[#12141F] px-4 py-2.5 text-xs">
        <span className="text-slate-400">
          Imagem:{" "}
          <span className="text-slate-200">{data.primaryHexagram.image}</span>
        </span>
        {data.changingLines.length > 0 ? (
          <span className="font-mono text-[#D4AF37]">
            Linhas mutantes: {data.changingLines.map((l) => `L${l}`).join(", ")}
          </span>
        ) : (
          <span className="font-mono text-slate-400">
            Sem linhas mutantes (Hexagrama estável)
          </span>
        )}
      </div>
    </div>
  );
}
