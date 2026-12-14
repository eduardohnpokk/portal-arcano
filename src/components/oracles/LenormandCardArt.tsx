"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export interface LenormandCardArtProps {
  cardNumber: number;
  name: string;
  suit?: string;
  size?: "xs" | "sm" | "md";
  className?: string;
}

const DEFAULT_SUITS: Record<number, string> = {
  1: "9 de Copas",
  2: "6 de Ouros",
  3: "10 de Espadas",
  4: "Rei de Copas",
  5: "7 de Copas",
  6: "Rei de Paus",
  7: "Dama de Paus",
  8: "9 de Ouros",
  9: "Dama de Espadas",
  10: "Valete de Ouros",
  11: "Valete de Paus",
  12: "7 de Ouros",
  13: "Valete de Espadas",
  14: "9 de Paus",
  15: "10 de Paus",
  16: "6 de Copas",
  17: "Dama de Copas",
  18: "10 de Copas",
  19: "6 de Espadas",
  20: "8 de Espadas",
  21: "8 de Paus",
  22: "Dama de Ouros",
  23: "7 de Paus",
  24: "Valete de Copas",
  25: "Ás de Paus",
  26: "10 de Ouros",
  27: "7 de Espadas",
  28: "Ás de Copas",
  29: "Ás de Espadas",
  30: "Rei de Espadas",
  31: "Ás de Ouros",
  32: "8 de Copas",
  33: "8 de Ouros",
  34: "Rei de Ouros",
  35: "9 de Espadas",
  36: "6 de Paus",
};

const SIZE_CLASSES: Record<"xs" | "sm" | "md", string> = {
  xs: "w-12",
  sm: "w-24",
  md: "w-36",
};

function parseSuitInfo(suitStr: string): {
  rank: string;
  symbol: string;
  color: string;
} {
  const lower = suitStr.toLowerCase();
  const rankRaw = suitStr.split(" de ")[0] ?? "";
  const rank =
    rankRaw === "Rei"
      ? "K"
      : rankRaw === "Dama"
        ? "Q"
        : rankRaw === "Valete"
          ? "J"
          : rankRaw === "Ás"
            ? "A"
            : rankRaw;

  if (lower.includes("copas")) {
    return { rank, symbol: "♥", color: "#FB7185" };
  }
  if (lower.includes("ouros")) {
    return { rank, symbol: "♦", color: "#D4AF37" };
  }
  if (lower.includes("espadas")) {
    return { rank, symbol: "♠", color: "#A5B4FC" };
  }
  return { rank, symbol: "♣", color: "#10B981" };
}

function renderLenormandIllustration(num: number, goldId: string) {
  switch (num) {
    case 1: // O Cavaleiro
      return (
        <g>
          <path d="M26 112 Q42 96 58 98 L72 78 L82 82 L76 96 L88 112" fill="none" stroke={`url(#${goldId})`} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="76" cy="74" r="5" fill={`url(#${goldId})`} />
          <path d="M36 98 L48 76 L62 82" fill="none" stroke="#A5B4FC" strokeWidth="2" />
          <line x1="22" y1="120" x2="98" y2="120" stroke="#6366F1" strokeWidth="1.4" strokeDasharray="4 3" />
        </g>
      );
    case 2: // O Trevo
      return (
        <g>
          <path d="M60 92 L60 124" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
          {[
            [60, 72],
            [45, 86],
            [75, 86],
            [60, 100],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="10" fill="#10B981" fillOpacity="0.25" stroke="#10B981" strokeWidth="1.8" />
          ))}
          <circle cx="60" cy="86" r="3" fill={`url(#${goldId})`} />
        </g>
      );
    case 3: // O Navio
      return (
        <g>
          <polygon points="32,102 88,102 78,118 42,118" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <line x1="60" y1="56" x2="60" y2="102" stroke={`url(#${goldId})`} strokeWidth="2" />
          <path d="M60 58 Q84 74 60 94 Z" fill="#A5B4FC" fillOpacity="0.3" stroke="#A5B4FC" strokeWidth="1.5" />
          <path d="M58 64 Q38 78 58 94 Z" fill={`url(#${goldId})`} fillOpacity="0.25" stroke={`url(#${goldId})`} strokeWidth="1.4" />
          <path d="M22 122 Q40 116 60 122 T98 122" fill="none" stroke="#6366F1" strokeWidth="1.8" />
        </g>
      );
    case 4: // A Casa
      return (
        <g>
          <polygon points="24,84 60,54 96,84" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="2" />
          <rect x="34" y="84" width="52" height="40" fill="#090A0F" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <rect x="52" y="98" width="16" height="26" fill={`url(#${goldId})`} fillOpacity="0.2" stroke={`url(#${goldId})`} strokeWidth="1.5" />
          <rect x="40" y="92" width="8" height="8" fill="#A5B4FC" opacity="0.7" />
          <rect x="72" y="92" width="8" height="8" fill="#A5B4FC" opacity="0.7" />
        </g>
      );
    case 5: // A Árvore
      return (
        <g>
          <path d="M55 120 L57 90 L63 90 L65 120 Z" fill={`url(#${goldId})`} />
          <path d="M46 124 Q60 118 74 124" fill="none" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <circle cx="60" cy="72" r="20" fill="#10B981" fillOpacity="0.2" stroke="#10B981" strokeWidth="1.8" />
          <circle cx="46" cy="80" r="12" fill="#10B981" fillOpacity="0.18" stroke="#10B981" strokeWidth="1.4" />
          <circle cx="74" cy="80" r="12" fill="#10B981" fillOpacity="0.18" stroke="#10B981" strokeWidth="1.4" />
        </g>
      );
    case 6: // As Nuvens
      return (
        <g>
          <path d="M26 98 Q26 84 40 84 Q46 70 62 72 Q76 70 82 84 Q94 84 94 98 Z" fill="#1A1D2E" stroke="#A5B4FC" strokeWidth="1.8" />
          <path d="M36 112 Q36 102 48 102 Q54 92 68 94 Q80 94 84 104 Q92 104 92 112 Z" fill="#090A0F" stroke={`url(#${goldId})`} strokeWidth="1.4" />
          <line x1="40" y1="62" x2="32" y2="54" stroke="#FDE68A" strokeWidth="1.5" />
          <line x1="60" y1="58" x2="60" y2="48" stroke="#FDE68A" strokeWidth="1.5" />
        </g>
      );
    case 7: // A Serpente
      return (
        <g>
          <path
            d="M32 118 C32 104, 86 108, 86 94 C86 80, 34 84, 34 70 C34 58, 60 56, 70 62"
            fill="none"
            stroke="#10B981"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <circle cx="72" cy="63" r="4" fill={`url(#${goldId})`} />
          <path d="M76 63 L83 60 M76 63 L83 66" stroke="#FB7185" strokeWidth="1.4" />
        </g>
      );
    case 8: // O Caixão
      return (
        <g>
          <polygon points="48,54 72,54 82,76 72,124 48,124 38,76" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="2" />
          <line x1="60" y1="68" x2="60" y2="108" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <line x1="48" y1="80" x2="72" y2="80" stroke={`url(#${goldId})`} strokeWidth="1.8" />
        </g>
      );
    case 9: // O Buquê
      return (
        <g>
          <path d="M52 122 L60 96 L68 122" fill="none" stroke="#10B981" strokeWidth="2" />
          <circle cx="46" cy="78" r="8" fill="#FB7185" fillOpacity="0.3" stroke="#FB7185" strokeWidth="1.6" />
          <circle cx="74" cy="78" r="8" fill="#A5B4FC" fillOpacity="0.3" stroke="#A5B4FC" strokeWidth="1.6" />
          <circle cx="60" cy="66" r="9" fill={`url(#${goldId})`} fillOpacity="0.35" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <circle cx="60" cy="84" r="7" fill="#10B981" fillOpacity="0.3" stroke="#10B981" strokeWidth="1.5" />
        </g>
      );
    case 10: // A Foice
      return (
        <g>
          <line x1="38" y1="124" x2="76" y2="58" stroke={`url(#${goldId})`} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M76 58 C52 54, 34 68, 30 86 C44 74, 62 68, 76 66 Z" fill="#E2E8F0" fillOpacity="0.85" stroke="#A5B4FC" strokeWidth="1.2" />
          <line x1="72" y1="110" x2="86" y2="124" stroke="#D4AF37" strokeWidth="1.6" />
          <line x1="78" y1="104" x2="92" y2="118" stroke="#D4AF37" strokeWidth="1.6" />
        </g>
      );
    case 11: // O Chicote
      return (
        <g>
          <line x1="34" y1="122" x2="64" y2="78" stroke={`url(#${goldId})`} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M64 78 C84 62, 92 84, 72 96 C58 104, 72 118, 90 112" fill="none" stroke="#FB7185" strokeWidth="2" strokeLinecap="round" />
          <line x1="42" y1="62" x2="82" y2="108" stroke="#A5B4FC" strokeWidth="1.5" strokeDasharray="3 3" />
        </g>
      );
    case 12: // Os Pássaros
      return (
        <g>
          <path d="M26 84 Q38 72 48 84 Q58 72 70 84" fill="none" stroke={`url(#${goldId})`} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M48 104 Q60 92 70 104 Q80 92 92 104" fill="none" stroke="#A5B4FC" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="38" cy="64" r="2" fill="#FDE68A" />
          <circle cx="80" cy="68" r="2" fill="#FDE68A" />
        </g>
      );
    case 13: // A Criança
      return (
        <g>
          <circle cx="60" cy="68" r="10" fill={`url(#${goldId})`} fillOpacity="0.3" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <path d="M46 120 L52 84 L68 84 L74 120 Z" fill="#6366F1" fillOpacity="0.25" stroke="#A5B4FC" strokeWidth="1.6" />
          <circle cx="84" cy="96" r="7" fill="none" stroke="#10B981" strokeWidth="1.8" />
          <line x1="84" y1="103" x2="84" y2="120" stroke="#10B981" strokeWidth="1.6" />
        </g>
      );
    case 14: // A Raposa
      return (
        <g>
          <polygon points="36,72 48,56 54,74" fill={`url(#${goldId})`} />
          <polygon points="84,72 72,56 66,74" fill={`url(#${goldId})`} />
          <polygon points="36,72 84,72 60,112" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <circle cx="52" cy="84" r="2" fill="#FDE68A" />
          <circle cx="68" cy="84" r="2" fill="#FDE68A" />
          <circle cx="60" cy="110" r="3" fill="#090A0F" stroke={`url(#${goldId})`} strokeWidth="1.4" />
        </g>
      );
    case 15: // O Urso
      return (
        <g>
          <circle cx="42" cy="66" r="6" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="1.6" />
          <circle cx="78" cy="66" r="6" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="1.6" />
          <circle cx="60" cy="86" r="22" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="2" />
          <ellipse cx="60" cy="94" rx="9" ry="7" fill={`url(#${goldId})`} fillOpacity="0.2" stroke={`url(#${goldId})`} strokeWidth="1.4" />
          <circle cx="52" cy="80" r="2" fill="#FDE68A" />
          <circle cx="68" cy="80" r="2" fill="#FDE68A" />
          <polygon points="60,90 57,95 63,95" fill="#D4AF37" />
        </g>
      );
    case 16: // A Estrela
      return (
        <g>
          <polygon
            points="60,54 66,74 86,80 66,86 60,106 54,86 34,80 54,74"
            fill={`url(#${goldId})`}
          />
          <circle cx="34" cy="60" r="2.2" fill="#FDE68A" />
          <circle cx="86" cy="60" r="2.2" fill="#FDE68A" />
          <circle cx="34" cy="108" r="2.2" fill="#A5B4FC" />
          <circle cx="86" cy="108" r="2.2" fill="#A5B4FC" />
          <circle cx="60" cy="118" r="2.2" fill="#10B981" />
        </g>
      );
    case 17: // A Cegonha
      return (
        <g>
          <path d="M36 92 Q56 76 76 90 Q60 100 36 92 Z" fill="#E2E8F0" fillOpacity="0.85" />
          <path d="M72 88 L82 68 L94 72" fill="none" stroke={`url(#${goldId})`} strokeWidth="2" strokeLinecap="round" />
          <path d="M44 96 L38 118 M54 96 L52 118" stroke="#FB7185" strokeWidth="1.6" />
          <path d="M48 80 Q60 58 70 76" fill="none" stroke="#A5B4FC" strokeWidth="2" />
        </g>
      );
    case 18: // O Cachorro
      return (
        <g>
          <path d="M40 72 L32 94 L42 96" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="1.6" />
          <path d="M80 72 L88 94 L78 96" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="1.6" />
          <circle cx="60" cy="84" r="18" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <circle cx="53" cy="80" r="2" fill="#FDE68A" />
          <circle cx="67" cy="80" r="2" fill="#FDE68A" />
          <ellipse cx="60" cy="91" rx="4" ry="3" fill={`url(#${goldId})`} />
          <path d="M44 108 Q60 116 76 108" fill="none" stroke="#10B981" strokeWidth="2" />
        </g>
      );
    case 19: // A Torre
      return (
        <g>
          <rect x="44" y="64" width="32" height="58" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <polygon points="40,64 60,50 80,64" fill={`url(#${goldId})`} fillOpacity="0.35" stroke={`url(#${goldId})`} strokeWidth="1.6" />
          <rect x="55" y="76" width="10" height="14" rx="5" fill="#090A0F" stroke="#A5B4FC" strokeWidth="1.2" />
          <rect x="54" y="102" width="12" height="20" fill="#090A0F" stroke={`url(#${goldId})`} strokeWidth="1.2" />
        </g>
      );
    case 20: // O Jardim
      return (
        <g>
          <circle cx="60" cy="86" r="16" fill="#10B981" fillOpacity="0.18" stroke="#10B981" strokeWidth="1.8" />
          <path d="M60 66 L60 116 M36 86 L84 86" stroke={`url(#${goldId})`} strokeWidth="1.4" strokeDasharray="3 3" />
          <circle cx="40" cy="68" r="5" fill="#FB7185" opacity="0.65" />
          <circle cx="80" cy="68" r="5" fill="#A5B4FC" opacity="0.65" />
          <circle cx="40" cy="108" r="5" fill="#FDE68A" opacity="0.65" />
          <circle cx="80" cy="108" r="5" fill="#10B981" opacity="0.65" />
        </g>
      );
    case 21: // A Montanha
      return (
        <g>
          <polygon points="18,122 48,66 78,122" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <polygon points="46,122 76,58 102,122" fill="#090A0F" stroke="#6366F1" strokeWidth="1.8" />
          <polygon points="76,58 68,74 84,74" fill="#E2E8F0" opacity="0.7" />
        </g>
      );
    case 22: // Os Caminhos
      return (
        <g>
          <path d="M60 124 L60 94 L32 62" fill="none" stroke={`url(#${goldId})`} strokeWidth="3" strokeLinecap="round" />
          <path d="M60 94 L88 62" fill="none" stroke="#A5B4FC" strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="62" r="4" fill="#D4AF37" />
          <circle cx="88" cy="62" r="4" fill="#A5B4FC" />
        </g>
      );
    case 23: // Os Ratos
      return (
        <g>
          <ellipse cx="56" cy="92" rx="18" ry="11" fill="#1A1D2E" stroke="#A5B4FC" strokeWidth="1.8" />
          <circle cx="44" cy="80" r="6" fill="#1A1D2E" stroke="#A5B4FC" strokeWidth="1.5" />
          <circle cx="38" cy="90" r="2" fill="#FB7185" />
          <path d="M74 94 Q92 92 92 108" fill="none" stroke="#A5B4FC" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    case 24: // O Coração
      return (
        <g>
          <path
            d="M60 116 C38 98 28 84 34 70 C40 58 54 62 60 72 C66 62 80 58 86 70 C92 84 82 98 60 116 Z"
            fill="#FB7185"
            fillOpacity="0.28"
            stroke="#FB7185"
            strokeWidth="2.2"
          />
          <circle cx="60" cy="84" r="4" fill={`url(#${goldId})`} />
        </g>
      );
    case 25: // O Anel
      return (
        <g>
          <circle cx="60" cy="92" r="22" fill="none" stroke={`url(#${goldId})`} strokeWidth="4.5" />
          <polygon points="60,56 68,66 60,74 52,66" fill="#A5B4FC" stroke="#FDE68A" strokeWidth="1.4" />
        </g>
      );
    case 26: // Os Livros
      return (
        <g>
          <rect x="30" y="68" width="60" height="16" rx="2" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="1.6" />
          <rect x="34" y="86" width="56" height="16" rx="2" fill="#090A0F" stroke="#6366F1" strokeWidth="1.6" />
          <rect x="28" y="104" width="62" height="16" rx="2" fill="#1A1D2E" stroke="#10B981" strokeWidth="1.6" />
          <line x1="40" y1="68" x2="40" y2="84" stroke={`url(#${goldId})`} strokeWidth="1.4" />
        </g>
      );
    case 27: // A Carta
      return (
        <g>
          <rect x="26" y="68" width="68" height="44" rx="4" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <polyline points="26,70 60,94 94,70" fill="none" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <circle cx="60" cy="94" r="5" fill="#FB7185" stroke="#FDE68A" strokeWidth="1.2" />
        </g>
      );
    case 28: // O Homem / Cigano
      return (
        <g>
          <circle cx="60" cy="70" r="10" fill={`url(#${goldId})`} fillOpacity="0.3" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <path d="M40 120 C42 96, 78 96, 80 120 Z" fill="#6366F1" fillOpacity="0.25" stroke="#A5B4FC" strokeWidth="1.8" />
          <line x1="76" y1="60" x2="88" y2="48" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <polyline points="80,48 88,48 88,56" fill="none" stroke={`url(#${goldId})`} strokeWidth="1.8" />
        </g>
      );
    case 29: // A Mulher / Cigana
      return (
        <g>
          <circle cx="60" cy="70" r="10" fill="#FB7185" fillOpacity="0.25" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <path d="M40 120 L52 84 L68 84 L80 120 Z" fill={`url(#${goldId})`} fillOpacity="0.25" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <circle cx="84" cy="64" r="6" fill="none" stroke="#FB7185" strokeWidth="1.6" />
          <line x1="84" y1="70" x2="84" y2="80" stroke="#FB7185" strokeWidth="1.6" />
          <line x1="79" y1="75" x2="89" y2="75" stroke="#FB7185" strokeWidth="1.6" />
        </g>
      );
    case 30: // Os Lírios
      return (
        <g>
          <line x1="60" y1="122" x2="60" y2="76" stroke="#10B981" strokeWidth="2" />
          <path d="M60 90 C44 82, 42 66, 60 56 C78 66, 76 82, 60 90 Z" fill="#F8FAFC" fillOpacity="0.2" stroke="#E2E8F0" strokeWidth="1.8" />
          <path d="M60 90 C40 94, 34 80, 44 68" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
          <path d="M60 90 C80 94, 86 80, 76 68" fill="none" stroke="#E2E8F0" strokeWidth="1.5" />
        </g>
      );
    case 31: // O Sol
      return (
        <g>
          {Array.from({ length: 12 }).map((_, i) => {
            const rad = (i * 30 * Math.PI) / 180;
            return (
              <line
                key={i}
                x1={60 + Math.cos(rad) * 18}
                y1={88 + Math.sin(rad) * 18}
                x2={60 + Math.cos(rad) * 28}
                y2={88 + Math.sin(rad) * 28}
                stroke="#FDE68A"
                strokeWidth="2"
                strokeLinecap="round"
              />
            );
          })}
          <circle cx="60" cy="88" r="15" fill={`url(#${goldId})`} />
        </g>
      );
    case 32: // A Lua
      return (
        <g>
          <path d="M68 62 A24 24 0 1 0 68 114 A18 18 0 1 1 68 62 Z" fill={`url(#${goldId})`} />
          <circle cx="80" cy="76" r="2" fill="#FDE68A" />
          <circle cx="86" cy="96" r="1.5" fill="#A5B4FC" />
        </g>
      );
    case 33: // A Chave
      return (
        <g>
          <circle cx="44" cy="76" r="13" fill="none" stroke={`url(#${goldId})`} strokeWidth="2.8" />
          <circle cx="44" cy="76" r="5" fill="#D4AF37" />
          <line x1="54" y1="84" x2="88" y2="118" stroke={`url(#${goldId})`} strokeWidth="3" strokeLinecap="round" />
          <line x1="76" y1="106" x2="84" y2="98" stroke={`url(#${goldId})`} strokeWidth="2.4" />
          <line x1="82" y1="112" x2="90" y2="104" stroke={`url(#${goldId})`} strokeWidth="2.4" />
        </g>
      );
    case 34: // Os Peixes
      return (
        <g>
          <path d="M32 76 Q54 60 76 76 Q54 92 32 76 Z" fill="#10B981" fillOpacity="0.25" stroke="#10B981" strokeWidth="1.8" />
          <polygon points="76,76 88,68 88,84" fill="#10B981" />
          <path d="M44 104 Q66 88 88 104 Q66 120 44 104 Z" fill={`url(#${goldId})`} fillOpacity="0.25" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <polygon points="44,104 32,96 32,112" fill={`url(#${goldId})`} />
        </g>
      );
    case 35: // A Âncora
      return (
        <g>
          <circle cx="60" cy="60" r="6" fill="none" stroke={`url(#${goldId})`} strokeWidth="2" />
          <line x1="60" y1="66" x2="60" y2="116" stroke={`url(#${goldId})`} strokeWidth="2.4" />
          <line x1="46" y1="78" x2="74" y2="78" stroke={`url(#${goldId})`} strokeWidth="2.2" />
          <path d="M36 98 Q60 128 84 98" fill="none" stroke="#A5B4FC" strokeWidth="2.4" strokeLinecap="round" />
          <polygon points="36,98 32,106 42,104" fill="#A5B4FC" />
          <polygon points="84,98 88,106 78,104" fill="#A5B4FC" />
        </g>
      );
    case 36: // A Cruz
    default:
      return (
        <g>
          <line x1="60" y1="54" x2="60" y2="120" stroke={`url(#${goldId})`} strokeWidth="4" strokeLinecap="round" />
          <line x1="36" y1="78" x2="84" y2="78" stroke={`url(#${goldId})`} strokeWidth="4" strokeLinecap="round" />
          <circle cx="60" cy="78" r="10" fill="#6366F1" fillOpacity="0.25" stroke="#A5B4FC" strokeWidth="1.4" />
        </g>
      );
  }
}

export function LenormandCardArt({
  cardNumber,
  name,
  suit,
  size = "md",
  className,
}: LenormandCardArtProps) {
  const uid = useId().replace(/:/g, "");
  const goldId = `lenormand-gold-${uid}`;

  const normalized = Math.max(1, Math.min(36, Math.trunc(cardNumber) || 1));
  const resolvedSuit = suit || DEFAULT_SUITS[normalized] || "9 de Copas";
  const suitInfo = parseSuitInfo(resolvedSuit);

  return (
    <div
      className={cn(
        "relative select-none shrink-0 aspect-[2/3] rounded-xl overflow-hidden shadow-[0_8px_24px_rgba(0,0,0,0.5)]",
        SIZE_CLASSES[size],
        className
      )}
      aria-label={`Carta ${normalized} — ${name} (${resolvedSuit})`}
    >
      <svg
        viewBox="0 0 120 180"
        className="w-full h-full block"
        role="img"
        aria-label={`#${normalized} ${name}`}
      >
        <defs>
          <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#9A7B2C" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="120" height="180" rx="10" fill="#090A0F" />
        <rect
          x="5"
          y="5"
          width="110"
          height="170"
          rx="7"
          fill="#12141F"
          stroke={`url(#${goldId})`}
          strokeWidth="1.5"
        />

        {/* Topo: Número da Carta + Naipe Tradicional */}
        <rect
          x="12"
          y="12"
          width="28"
          height="18"
          rx="4"
          fill="#090A0F"
          stroke={`url(#${goldId})`}
          strokeWidth="0.9"
        />
        <text
          x="26"
          y="24.5"
          textAnchor="middle"
          fill="#D4AF37"
          fontSize="10"
          fontWeight="700"
          fontFamily="monospace"
        >
          {String(normalized).padStart(2, "0")}
        </text>

        <rect
          x="74"
          y="12"
          width="34"
          height="18"
          rx="4"
          fill="#090A0F"
          stroke={suitInfo.color}
          strokeOpacity="0.6"
          strokeWidth="0.9"
        />
        <text
          x="91"
          y="24.5"
          textAnchor="middle"
          fill={suitInfo.color}
          fontSize="10"
          fontWeight="700"
          fontFamily="serif"
        >
          {suitInfo.rank} {suitInfo.symbol}
        </text>

        {/* Área da Ilustração */}
        <rect
          x="12"
          y="36"
          width="96"
          height="110"
          rx="5"
          fill="#090A0F"
          stroke="#23273D"
          strokeWidth="1"
        />
        <circle cx="60" cy="88" r="34" fill="#D4AF37" fillOpacity="0.05" />
        {renderLenormandIllustration(normalized, goldId)}

        {/* Base: Nome da Carta */}
        <rect
          x="12"
          y="151"
          width="96"
          height="17"
          rx="3"
          fill="#090A0F"
          stroke={`url(#${goldId})`}
          strokeWidth="0.9"
        />
        <text
          x="60"
          y="162.5"
          textAnchor="middle"
          fill="#F4F4F5"
          fontSize={name.length > 14 ? "7.4" : "8.5"}
          fontWeight="600"
          fontFamily="serif"
          letterSpacing="0.4"
        >
          {name.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}
