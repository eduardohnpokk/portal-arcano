"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export interface TarotCardArtProps {
  arcanaNumber: number;
  title: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const ROMAN_MAP: Record<number, string> = {
  0: "0",
  1: "I",
  2: "II",
  3: "III",
  4: "IV",
  5: "V",
  6: "VI",
  7: "VII",
  8: "VIII",
  9: "IX",
  10: "X",
  11: "XI",
  12: "XII",
  13: "XIII",
  14: "XIV",
  15: "XV",
  16: "XVI",
  17: "XVII",
  18: "XVIII",
  19: "XIX",
  20: "XX",
  21: "XXI",
  22: "XXII",
};

const SIZE_CLASSES: Record<"sm" | "md" | "lg", string> = {
  sm: "w-20",
  md: "w-36",
  lg: "w-52 sm:w-56",
};

function normalizeArcanaNumber(n: number): number {
  const num = Math.trunc(n);
  if (num === 0) return 22;
  if (num < 1 || num > 22) return ((Math.abs(num) - 1) % 22) + 1;
  return num;
}

function renderArcanaIllustration(num: number, goldId: string, indigoId: string) {
  switch (num) {
    case 1: // O Mago
      return (
        <g>
          {/* Lemniscata */}
          <path
            d="M42 54 C42 46, 54 46, 60 54 C66 62, 78 62, 78 54 C78 46, 66 46, 60 54 C54 62, 42 62, 42 54 Z"
            fill="none"
            stroke={`url(#${goldId})`}
            strokeWidth="2.2"
          />
          {/* Bastão erguido */}
          <line x1="60" y1="68" x2="60" y2="112" stroke={`url(#${goldId})`} strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="60" cy="66" r="4" fill="#FDE68A" />
          {/* Mesa do Altar */}
          <rect x="24" y="114" width="72" height="5" rx="2" fill={`url(#${goldId})`} />
          <line x1="34" y1="119" x2="34" y2="138" stroke={`url(#${goldId})`} strokeWidth="2" />
          <line x1="86" y1="119" x2="86" y2="138" stroke={`url(#${goldId})`} strokeWidth="2" />
          {/* 4 Elementos na mesa */}
          <path d="M32 108 L38 96" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
          <path d="M46 102 Q50 110 54 102 Z" fill="none" stroke="#A5B4FC" strokeWidth="1.8" />
          <line x1="70" y1="95" x2="70" y2="110" stroke="#E2E8F0" strokeWidth="1.8" />
          <line x1="66" y1="106" x2="74" y2="106" stroke="#E2E8F0" strokeWidth="1.6" />
          <circle cx="85" cy="104" r="5" fill="none" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <polygon points="85,100 88,107 82,107" fill={`url(#${goldId})`} />
        </g>
      );

    case 2: // A Sacerdotisa
      return (
        <g>
          {/* Pilares B e J */}
          <rect x="22" y="54" width="11" height="82" rx="1.5" fill="#1A1D2E" stroke="#6366F1" strokeWidth="1.5" />
          <rect x="87" y="54" width="11" height="82" rx="1.5" fill={`url(#${goldId})`} fillOpacity="0.25" stroke={`url(#${goldId})`} strokeWidth="1.5" />
          <text x="27.5" y="100" textAnchor="middle" fill="#A5B4FC" fontSize="8" fontFamily="serif">B</text>
          <text x="92.5" y="100" textAnchor="middle" fill="#D4AF37" fontSize="8" fontFamily="serif">J</text>
          {/* Véu e Romãs */}
          <path d="M33 62 Q60 72 87 62" fill="none" stroke="#6366F1" strokeWidth="1.5" strokeDasharray="3 2" />
          {/* Coroa lunar tríplice */}
          <circle cx="60" cy="64" r="7" fill={`url(#${goldId})`} />
          <path d="M45 64 A8 8 0 0 1 51 56 A6 6 0 0 0 45 64 Z" fill="#D4AF37" />
          <path d="M75 64 A8 8 0 0 0 69 56 A6 6 0 0 1 75 64 Z" fill="#D4AF37" />
          {/* Silhueta e Pergaminho */}
          <path d="M46 136 L52 84 L68 84 L74 136 Z" fill={`url(#${indigoId})`} stroke={`url(#${goldId})`} strokeWidth="1.4" />
          <rect x="52" y="96" width="16" height="22" rx="2" fill="#090A0F" stroke={`url(#${goldId})`} strokeWidth="1.4" />
          <line x1="56" y1="103" x2="64" y2="103" stroke="#D4AF37" strokeWidth="1.2" />
          <line x1="56" y1="109" x2="64" y2="109" stroke="#D4AF37" strokeWidth="1.2" />
          {/* Crescente aos pés */}
          <path d="M44 132 Q60 144 76 132 Q60 138 44 132 Z" fill={`url(#${goldId})`} />
        </g>
      );

    case 3: // A Imperatriz
      return (
        <g>
          {/* Coroa de estrelas */}
          {[0, 1, 2, 3, 4].map((i) => {
            const angle = (-150 + i * 30) * (Math.PI / 180);
            const cx = 60 + Math.cos(angle) * 26;
            const cy = 68 + Math.sin(angle) * 16;
            return <circle key={i} cx={cx} cy={cy} r="2" fill="#FDE68A" />;
          })}
          {/* Símbolo de Vênus */}
          <circle cx="60" cy="76" r="14" fill={`url(#${indigoId})`} stroke={`url(#${goldId})`} strokeWidth="2.2" />
          <line x1="60" y1="90" x2="60" y2="112" stroke={`url(#${goldId})`} strokeWidth="2.2" />
          <line x1="50" y1="101" x2="70" y2="101" stroke={`url(#${goldId})`} strokeWidth="2.2" />
          {/* Trigo / Botânica */}
          <path d="M28 136 Q34 112 42 98" fill="none" stroke="#10B981" strokeWidth="1.8" />
          <path d="M92 136 Q86 112 78 98" fill="none" stroke="#10B981" strokeWidth="1.8" />
          <ellipse cx="36" cy="108" rx="3" ry="6" transform="rotate(-25 36 108)" fill="#D4AF37" opacity="0.8" />
          <ellipse cx="84" cy="108" rx="3" ry="6" transform="rotate(25 84 108)" fill="#D4AF37" opacity="0.8" />
          {/* Escudo com coração */}
          <path d="M51 118 L69 118 L66 135 L60 139 L54 135 Z" fill="#12141F" stroke={`url(#${goldId})`} strokeWidth="1.5" />
          <path d="M60 131 C56 127 54 124 56 122 C58 120 60 123 60 123 C60 123 62 120 64 122 C66 124 64 127 60 131 Z" fill="#10B981" />
        </g>
      );

    case 4: // O Imperador
      return (
        <g>
          {/* Montanhas ao fundo */}
          <polygon points="18,136 42,84 66,136" fill="#1A1D2E" stroke="#6366F1" strokeWidth="1.2" />
          <polygon points="54,136 78,80 102,136" fill="#1A1D2E" stroke="#6366F1" strokeWidth="1.2" />
          {/* Trono */}
          <rect x="34" y="64" width="52" height="72" rx="3" fill="#090A0F" stroke={`url(#${goldId})`} strokeWidth="2" />
          {/* Chifres de Áries */}
          <path d="M34 68 C24 62, 24 76, 32 76" fill="none" stroke={`url(#${goldId})`} strokeWidth="2.2" />
          <path d="M86 68 C96 62, 96 76, 88 76" fill="none" stroke={`url(#${goldId})`} strokeWidth="2.2" />
          {/* Coroa */}
          <polygon points="44,60 48,48 54,56 60,46 66,56 72,48 76,60" fill={`url(#${goldId})`} />
          {/* Cetro Ankh + Orbe */}
          <circle cx="48" cy="90" r="6" fill="none" stroke={`url(#${goldId})`} strokeWidth="2" />
          <line x1="48" y1="96" x2="48" y2="122" stroke={`url(#${goldId})`} strokeWidth="2.2" />
          <line x1="41" y1="104" x2="55" y2="104" stroke={`url(#${goldId})`} strokeWidth="2" />
          <circle cx="72" cy="108" r="8" fill={`url(#${indigoId})`} stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <line x1="72" y1="95" x2="72" y2="100" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <line x1="69" y1="97.5" x2="75" y2="97.5" stroke={`url(#${goldId})`} strokeWidth="1.5" />
        </g>
      );

    case 5: // O Hierofante
      return (
        <g>
          {/* Pilares */}
          <line x1="26" y1="54" x2="26" y2="136" stroke="#6366F1" strokeWidth="3" />
          <line x1="94" y1="54" x2="94" y2="136" stroke="#6366F1" strokeWidth="3" />
          {/* Coroa Tríplice */}
          <ellipse cx="60" cy="54" rx="11" ry="4" fill={`url(#${goldId})`} />
          <ellipse cx="60" cy="61" rx="14" ry="4" fill={`url(#${goldId})`} />
          <ellipse cx="60" cy="68" rx="17" ry="4" fill={`url(#${goldId})`} />
          {/* Cruz Papal */}
          <line x1="60" y1="74" x2="60" y2="120" stroke={`url(#${goldId})`} strokeWidth="2.4" />
          <line x1="53" y1="81" x2="67" y2="81" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <line x1="50" y1="88" x2="70" y2="88" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <line x1="54" y1="95" x2="66" y2="95" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          {/* Chaves Cruzadas */}
          <line x1="44" y1="136" x2="76" y2="116" stroke="#A5B4FC" strokeWidth="2.2" />
          <line x1="76" y1="136" x2="44" y2="116" stroke={`url(#${goldId})`} strokeWidth="2.2" />
          <circle cx="43" cy="136" r="4" fill="none" stroke="#A5B4FC" strokeWidth="1.8" />
          <circle cx="77" cy="136" r="4" fill="none" stroke={`url(#${goldId})`} strokeWidth="1.8" />
        </g>
      );

    case 6: // Os Enamorados
      return (
        <g>
          {/* Sol radiante / Anjo superior */}
          <circle cx="60" cy="62" r="10" fill={`url(#${goldId})`} />
          <path d="M30 62 Q45 50 56 62 M90 62 Q75 50 64 62" fill="none" stroke="#A5B4FC" strokeWidth="2" />
          {[0, 1, 2, 3, 4].map((i) => {
            const x2 = 42 + i * 9;
            return <line key={i} x1="60" y1="68" x2={x2} y2="86" stroke="#D4AF37" strokeWidth="1" opacity="0.65" />;
          })}
          {/* Duas figuras / chamas em união */}
          <path d="M38 134 C34 114, 42 96, 48 96 C54 96, 54 114, 50 134 Z" fill={`url(#${indigoId})`} stroke="#A5B4FC" strokeWidth="1.5" />
          <path d="M82 134 C86 114, 78 96, 72 96 C66 96, 66 114, 70 134 Z" fill={`url(#${goldId})`} fillOpacity="0.35" stroke={`url(#${goldId})`} strokeWidth="1.5" />
          {/* Coração / Vínculo central */}
          <path d="M60 116 C54 109 50 104 54 100 C57 97 60 101 60 101 C60 101 63 97 66 100 C70 104 66 109 60 116 Z" fill="#10B981" />
        </g>
      );

    case 7: // O Carro
      return (
        <g>
          {/* Dossel estrelado */}
          <path d="M24 58 L60 48 L96 58" fill="none" stroke={`url(#${goldId})`} strokeWidth="2" />
          <circle cx="44" cy="58" r="1.5" fill="#FDE68A" />
          <circle cx="60" cy="54" r="1.8" fill="#FDE68A" />
          <circle cx="76" cy="58" r="1.5" fill="#FDE68A" />
          {/* Corpo do Carro */}
          <rect x="34" y="72" width="52" height="44" rx="4" fill="#12141F" stroke={`url(#${goldId})`} strokeWidth="2" />
          {/* Disco solar alado */}
          <circle cx="60" cy="94" r="8" fill={`url(#${goldId})`} />
          <path d="M40 94 Q50 86 54 94 M80 94 Q70 86 66 94" fill="none" stroke="#A5B4FC" strokeWidth="1.8" />
          {/* Rodas */}
          <circle cx="28" cy="108" r="9" fill="none" stroke={`url(#${goldId})`} strokeWidth="2" />
          <circle cx="92" cy="108" r="9" fill="none" stroke={`url(#${goldId})`} strokeWidth="2" />
          {/* Esfinges / Crescentes opostos na base */}
          <circle cx="40" cy="130" r="8" fill="#090A0F" stroke="#A5B4FC" strokeWidth="1.6" />
          <circle cx="80" cy="130" r="8" fill={`url(#${goldId})`} fillOpacity="0.85" />
        </g>
      );

    case 8: // A Justiça
      return (
        <g>
          {/* Espada vertical */}
          <line x1="60" y1="48" x2="60" y2="132" stroke="#E2E8F0" strokeWidth="2.6" />
          <polygon points="60,44 56,52 64,52" fill="#E2E8F0" />
          <line x1="48" y1="118" x2="72" y2="118" stroke={`url(#${goldId})`} strokeWidth="2.6" />
          {/* Travessão da Balança */}
          <line x1="28" y1="74" x2="92" y2="74" stroke={`url(#${goldId})`} strokeWidth="2.4" />
          {/* Prato esquerdo */}
          <line x1="32" y1="74" x2="24" y2="100" stroke="#A5B4FC" strokeWidth="1.2" />
          <line x1="32" y1="74" x2="40" y2="100" stroke="#A5B4FC" strokeWidth="1.2" />
          <path d="M22 100 Q32 110 42 100 Z" fill={`url(#${goldId})`} />
          {/* Prato direito */}
          <line x1="88" y1="74" x2="80" y2="100" stroke="#A5B4FC" strokeWidth="1.2" />
          <line x1="88" y1="74" x2="96" y2="100" stroke="#A5B4FC" strokeWidth="1.2" />
          <path d="M78 100 Q88 110 98 100 Z" fill={`url(#${goldId})`} />
        </g>
      );

    case 9: // O Eremita
      return (
        <g>
          {/* Pico da montanha */}
          <polygon points="18,138 60,110 102,138" fill="#1A1D2E" stroke="#6366F1" strokeWidth="1.4" />
          {/* Manto / Silhueta */}
          <path d="M44 126 L52 72 Q60 62 68 72 L76 126 Z" fill="#090A0F" stroke={`url(#${goldId})`} strokeWidth="1.6" />
          {/* Cajado */}
          <line x1="40" y1="68" x2="40" y2="130" stroke={`url(#${goldId})`} strokeWidth="2" />
          {/* Lanterna com estrela de 6 pontas */}
          <line x1="74" y1="74" x2="84" y2="74" stroke={`url(#${goldId})`} strokeWidth="1.6" />
          <polygon points="84,74 78,88 90,88" fill="#D4AF37" fillOpacity="0.25" stroke={`url(#${goldId})`} strokeWidth="1.5" />
          <circle cx="84" cy="83" r="6" fill="#FDE68A" opacity="0.35" />
          <circle cx="84" cy="83" r="2.5" fill="#FDE68A" />
        </g>
      );

    case 10: // A Roda da Fortuna
      return (
        <g>
          {/* Nuvens nos cantos */}
          <circle cx="24" cy="56" r="5" fill="#6366F1" opacity="0.35" />
          <circle cx="96" cy="56" r="5" fill="#6366F1" opacity="0.35" />
          <circle cx="24" cy="130" r="5" fill="#10B981" opacity="0.35" />
          <circle cx="96" cy="130" r="5" fill="#D4AF37" opacity="0.35" />
          {/* Roda */}
          <circle cx="60" cy="93" r="32" fill="#090A0F" stroke={`url(#${goldId})`} strokeWidth="2.5" />
          <circle cx="60" cy="93" r="22" fill="none" stroke="#6366F1" strokeWidth="1.4" />
          <circle cx="60" cy="93" r="7" fill={`url(#${goldId})`} />
          {[0, 45, 90, 135].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const dx = Math.cos(rad) * 30;
            const dy = Math.sin(rad) * 30;
            return (
              <line
                key={deg}
                x1={60 - dx}
                y1={93 - dy}
                x2={60 + dx}
                y2={93 + dy}
                stroke={`url(#${goldId})`}
                strokeWidth="1.4"
              />
            );
          })}
        </g>
      );

    case 11: // A Força
      return (
        <g>
          {/* Lemniscata */}
          <path
            d="M44 54 C44 47, 54 47, 60 54 C66 61, 76 61, 76 54 C76 47, 66 47, 60 54 C54 61, 44 61, 44 54 Z"
            fill="none"
            stroke={`url(#${goldId})`}
            strokeWidth="2"
          />
          {/* Juba / Sol do Leão */}
          <circle cx="60" cy="98" r="24" fill={`url(#${goldId})`} fillOpacity="0.2" stroke={`url(#${goldId})`} strokeWidth="2" strokeDasharray="5 3" />
          <circle cx="60" cy="98" r="15" fill="#12141F" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          {/* Olhos e Focinho estilizados */}
          <circle cx="54" cy="94" r="1.8" fill="#FDE68A" />
          <circle cx="66" cy="94" r="1.8" fill="#FDE68A" />
          <polygon points="60,99 56,104 64,104" fill="#D4AF37" />
          {/* Guirlanda de flores */}
          <path d="M36 124 Q60 138 84 124" fill="none" stroke="#10B981" strokeWidth="2.5" />
          <circle cx="48" cy="129" r="2.5" fill="#A5B4FC" />
          <circle cx="60" cy="131" r="2.5" fill="#FDE68A" />
          <circle cx="72" cy="129" r="2.5" fill="#A5B4FC" />
        </g>
      );

    case 12: // O Enforcado
      return (
        <g>
          {/* Árvore em T */}
          <line x1="26" y1="54" x2="94" y2="54" stroke={`url(#${goldId})`} strokeWidth="4" strokeLinecap="round" />
          <circle cx="32" cy="50" r="4" fill="#10B981" opacity="0.7" />
          <circle cx="88" cy="50" r="4" fill="#10B981" opacity="0.7" />
          {/* Corda e perna dobrada */}
          <line x1="60" y1="54" x2="60" y2="96" stroke="#A5B4FC" strokeWidth="2" />
          <path d="M60 72 L74 82 L60 92" fill="none" stroke={`url(#${goldId})`} strokeWidth="2.2" />
          {/* Tronco invertido */}
          <polygon points="48,92 72,92 64,116 56,116" fill={`url(#${indigoId})`} stroke={`url(#${goldId})`} strokeWidth="1.5" />
          {/* Cabeça com Auréola */}
          <circle cx="60" cy="126" r="12" fill="#FDE68A" opacity="0.25" />
          <circle cx="60" cy="126" r="7" fill={`url(#${goldId})`} />
        </g>
      );

    case 13: // A Morte
      return (
        <g>
          {/* Sol nascendo entre torres */}
          <rect x="24" y="98" width="12" height="38" fill="#1A1D2E" stroke="#6366F1" strokeWidth="1.2" />
          <rect x="84" y="98" width="12" height="38" fill="#1A1D2E" stroke="#6366F1" strokeWidth="1.2" />
          <path d="M44 136 A16 16 0 0 1 76 136 Z" fill={`url(#${goldId})`} />
          {/* Rosa Mística de 5 pétalas */}
          <circle cx="60" cy="72" r="16" fill="#090A0F" stroke="#E2E8F0" strokeWidth="1.8" />
          <circle cx="60" cy="72" r="6" fill={`url(#${goldId})`} />
          {[0, 72, 144, 216, 288].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={60 + Math.cos(rad) * 10}
                cy={72 + Math.sin(rad) * 10}
                r="4"
                fill="none"
                stroke="#E2E8F0"
                strokeWidth="1.3"
              />
            );
          })}
          {/* Foice lunar */}
          <path d="M36 52 Q66 44 84 68 Q62 56 36 52 Z" fill="#A5B4FC" opacity="0.8" />
        </g>
      );

    case 14: // A Temperança
      return (
        <g>
          {/* Triângulo no quadrado (símbolo alquímico) */}
          <rect x="52" y="50" width="16" height="16" fill="none" stroke={`url(#${goldId})`} strokeWidth="1.6" />
          <polygon points="60,52 54,64 66,64" fill={`url(#${goldId})`} />
          {/* Dois cálices */}
          <path d="M30 78 L46 78 L41 92 L35 92 Z" fill={`url(#${goldId})`} />
          <path d="M74 108 L90 108 L85 122 L79 122 Z" fill={`url(#${goldId})`} />
          {/* Fluxo alquímico entre os cálices */}
          <path d="M43 84 C58 84, 62 114, 77 114" fill="none" stroke="#6366F1" strokeWidth="3" />
          <path d="M43 84 C58 84, 62 114, 77 114" fill="none" stroke="#10B981" strokeWidth="1.5" strokeDasharray="3 3" />
          {/* Água na base */}
          <path d="M22 132 Q40 126 60 132 T98 132" fill="none" stroke="#A5B4FC" strokeWidth="1.8" />
        </g>
      );

    case 15: // O Diabo
      return (
        <g>
          {/* Pentagrama invertido */}
          <circle cx="60" cy="78" r="24" fill="#090A0F" stroke="#6366F1" strokeWidth="1.6" />
          <polygon
            points="60,100 46,62 80,84 40,84 74,62"
            fill="none"
            stroke={`url(#${goldId})`}
            strokeWidth="1.8"
          />
          {/* Chifres / Asas sombrias */}
          <path d="M36 62 C26 52, 24 68, 34 74" fill="none" stroke={`url(#${goldId})`} strokeWidth="2.2" />
          <path d="M84 62 C94 52, 96 68, 86 74" fill="none" stroke={`url(#${goldId})`} strokeWidth="2.2" />
          {/* Correntes soltas */}
          <ellipse cx="44" cy="124" rx="8" ry="4" fill="none" stroke="#A5B4FC" strokeWidth="1.8" />
          <ellipse cx="56" cy="128" rx="8" ry="4" fill="none" stroke="#A5B4FC" strokeWidth="1.8" />
          <ellipse cx="76" cy="124" rx="8" ry="4" fill="none" stroke="#A5B4FC" strokeWidth="1.8" />
        </g>
      );

    case 16: // A Torre
      return (
        <g>
          {/* Torre */}
          <polygon points="44,136 48,74 72,74 76,136" fill="#1A1D2E" stroke={`url(#${goldId})`} strokeWidth="1.8" />
          <rect x="55" y="92" width="10" height="14" rx="1" fill="#090A0F" stroke="#D4AF37" strokeWidth="1.2" />
          {/* Coroa caindo */}
          <polygon points="68,62 72,54 78,60 84,54 86,64" fill={`url(#${goldId})`} transform="rotate(22 77 59)" />
          {/* Raio dourado */}
          <polyline points="26,46 52,66 44,72 68,90" fill="none" stroke="#FDE68A" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Fagulhas */}
          <circle cx="32" cy="86" r="2" fill="#FDE68A" />
          <circle cx="88" cy="84" r="2" fill="#FDE68A" />
          <circle cx="38" cy="108" r="1.8" fill="#D4AF37" />
        </g>
      );

    case 17: // A Estrela
      return (
        <g>
          {/* Grande Estrela de 8 pontas */}
          <polygon
            points="60,46 64,60 78,64 64,68 60,82 56,68 42,64 56,60"
            fill={`url(#${goldId})`}
          />
          {/* 7 Estrelas menores */}
          {[
            [30, 56],
            [90, 56],
            [26, 78],
            [94, 78],
            [40, 88],
            [80, 88],
            [60, 96],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="2.2" fill="#FDE68A" />
          ))}
          {/* Águas vertidas */}
          <path d="M44 108 Q40 122 32 132" fill="none" stroke="#A5B4FC" strokeWidth="2" />
          <path d="M76 108 Q80 122 88 132" fill="none" stroke="#10B981" strokeWidth="2" />
          <path d="M22 134 Q60 126 98 134" fill="none" stroke="#6366F1" strokeWidth="2" />
        </g>
      );

    case 18: // A Lua
      return (
        <g>
          {/* Lua cheia com crescente */}
          <circle cx="60" cy="66" r="16" fill={`url(#${goldId})`} fillOpacity="0.25" stroke={`url(#${goldId})`} strokeWidth="2" />
          <path d="M62 52 A14 14 0 1 0 62 80 A10 10 0 1 1 62 52 Z" fill={`url(#${goldId})`} />
          {/* Torres gêmeas */}
          <rect x="22" y="88" width="12" height="46" fill="#1A1D2E" stroke="#6366F1" strokeWidth="1.4" />
          <rect x="86" y="88" width="12" height="46" fill="#1A1D2E" stroke="#6366F1" strokeWidth="1.4" />
          {/* Caminho sinuoso */}
          <path d="M60 136 Q48 120 60 106 Q70 96 60 88" fill="none" stroke={`url(#${goldId})`} strokeWidth="2" />
          {/* Lago na base */}
          <ellipse cx="60" cy="134" rx="24" ry="5" fill="#6366F1" fillOpacity="0.3" stroke="#A5B4FC" strokeWidth="1.2" />
        </g>
      );

    case 19: // O Sol
      return (
        <g>
          {/* Raios solares */}
          {Array.from({ length: 12 }).map((_, i) => {
            const rad = (i * 30 * Math.PI) / 180;
            const x1 = 60 + Math.cos(rad) * 20;
            const y1 = 80 + Math.sin(rad) * 20;
            const x2 = 60 + Math.cos(rad) * 32;
            const y2 = 80 + Math.sin(rad) * 32;
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i % 2 === 0 ? "#FDE68A" : "#D4AF37"}
                strokeWidth={i % 2 === 0 ? "2.2" : "1.4"}
                strokeLinecap="round"
              />
            );
          })}
          {/* Disco Solar */}
          <circle cx="60" cy="80" r="18" fill={`url(#${goldId})`} />
          <circle cx="60" cy="80" r="12" fill="#090A0F" fillOpacity="0.25" />
          {/* Muro e Girassóis */}
          <line x1="22" y1="126" x2="98" y2="126" stroke={`url(#${goldId})`} strokeWidth="2" />
          <circle cx="36" cy="120" r="5" fill="#D4AF37" />
          <circle cx="84" cy="120" r="5" fill="#D4AF37" />
        </g>
      );

    case 20: // O Julgamento
      return (
        <g>
          {/* Trombeta alada */}
          <path d="M30 62 Q45 50 56 62 M90 62 Q75 50 64 62" fill="none" stroke="#A5B4FC" strokeWidth="2" />
          <polygon points="58,58 62,58 66,86 54,86" fill={`url(#${goldId})`} />
          {/* Bandeira com cruz */}
          <rect x="48" y="88" width="24" height="16" fill="#090A0F" stroke={`url(#${goldId})`} strokeWidth="1.5" />
          <line x1="60" y1="90" x2="60" y2="102" stroke="#D4AF37" strokeWidth="2" />
          <line x1="54" y1="96" x2="66" y2="96" stroke="#D4AF37" strokeWidth="2" />
          {/* Ondas sonoras / Despertar */}
          <path d="M38 114 Q60 104 82 114" fill="none" stroke="#10B981" strokeWidth="1.6" />
          <path d="M28 126 Q60 114 92 126" fill="none" stroke="#A5B4FC" strokeWidth="1.6" />
          <path d="M22 136 Q60 124 98 136" fill="none" stroke={`url(#${goldId})`} strokeWidth="1.6" />
        </g>
      );

    case 21: // O Mundo
      return (
        <g>
          {/* 4 Cantos Elementais */}
          <circle cx="24" cy="54" r="4" fill="#D4AF37" opacity="0.7" />
          <circle cx="96" cy="54" r="4" fill="#A5B4FC" opacity="0.7" />
          <circle cx="24" cy="132" r="4" fill="#10B981" opacity="0.7" />
          <circle cx="96" cy="132" r="4" fill="#6366F1" opacity="0.7" />
          {/* Guirlanda Oval */}
          <ellipse cx="60" cy="93" rx="24" ry="36" fill="none" stroke="#10B981" strokeWidth="4" strokeDasharray="6 3" />
          <ellipse cx="60" cy="93" rx="24" ry="36" fill="none" stroke={`url(#${goldId})`} strokeWidth="1.4" />
          {/* Figura cósmica central */}
          <circle cx="60" cy="76" r="5" fill={`url(#${goldId})`} />
          <path d="M60 82 L60 104 M48 90 L72 86 M60 104 L52 118 M60 104 L68 112" stroke="#FDE68A" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );

    case 22: // O Louco (0 / XXII)
    default:
      return (
        <g>
          {/* Sol no canto */}
          <circle cx="88" cy="56" r="9" fill="#FDE68A" />
          <circle cx="88" cy="56" r="14" fill="none" stroke={`url(#${goldId})`} strokeWidth="1.2" strokeDasharray="3 3" />
          {/* Penhasco */}
          <polygon points="18,138 18,118 66,124 54,138" fill="#1A1D2E" stroke="#6366F1" strokeWidth="1.5" />
          {/* Viajante */}
          <circle cx="54" cy="76" r="6" fill={`url(#${goldId})`} />
          <path d="M54 83 L50 108 L62 108 Z" fill={`url(#${indigoId})`} stroke={`url(#${goldId})`} strokeWidth="1.5" />
          {/* Bastão e trouxa */}
          <line x1="34" y1="68" x2="72" y2="92" stroke={`url(#${goldId})`} strokeWidth="2" />
          <circle cx="34" cy="72" r="5" fill="#10B981" opacity="0.8" />
          {/* Rosa branca */}
          <circle cx="68" cy="98" r="3.5" fill="#F8FAFC" />
        </g>
      );
  }
}

export function TarotCardArt({
  arcanaNumber,
  title,
  size = "md",
  className,
}: TarotCardArtProps) {
  const uid = useId().replace(/:/g, "");
  const goldId = `tarot-gold-${uid}`;
  const indigoId = `tarot-indigo-${uid}`;

  const normalized = normalizeArcanaNumber(arcanaNumber);
  const roman =
    arcanaNumber === 0 ? "0 / XXII" : ROMAN_MAP[normalized] ?? String(normalized);

  return (
    <div
      className={cn(
        "relative select-none shrink-0 aspect-[2/3] rounded-xl overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.55)]",
        SIZE_CLASSES[size],
        className
      )}
      aria-label={`Carta ${roman} — ${title}`}
    >
      <svg
        viewBox="0 0 120 180"
        className="w-full h-full block"
        role="img"
        aria-label={`${roman} ${title}`}
      >
        <defs>
          <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#D4AF37" />
            <stop offset="100%" stopColor="#9A7B2C" />
          </linearGradient>
          <linearGradient id={indigoId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#12141F" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Fundo Obsidiana */}
        <rect x="0" y="0" width="120" height="180" rx="10" fill="#090A0F" />
        {/* Moldura Interna */}
        <rect
          x="5"
          y="5"
          width="110"
          height="170"
          rx="7"
          fill="#12141F"
          stroke={`url(#${goldId})`}
          strokeWidth="1.6"
        />
        <rect
          x="9"
          y="9"
          width="102"
          height="162"
          rx="5"
          fill="none"
          stroke={`url(#${goldId})`}
          strokeWidth="0.7"
          strokeOpacity="0.6"
        />

        {/* Ornamentos dos cantos */}
        <circle cx="13" cy="13" r="1.5" fill="#D4AF37" />
        <circle cx="107" cy="13" r="1.5" fill="#D4AF37" />
        <circle cx="13" cy="167" r="1.5" fill="#D4AF37" />
        <circle cx="107" cy="167" r="1.5" fill="#D4AF37" />

        {/* Cartucho Superior: Algarismo Romano */}
        <rect
          x="26"
          y="13"
          width="68"
          height="18"
          rx="4"
          fill="#090A0F"
          stroke={`url(#${goldId})`}
          strokeWidth="1"
        />
        <text
          x="60"
          y="25.5"
          textAnchor="middle"
          fill="#D4AF37"
          fontSize="10"
          fontWeight="700"
          fontFamily="serif"
          letterSpacing="1.5"
        >
          {roman}
        </text>

        {/* Campo Central da Ilustração */}
        <rect
          x="14"
          y="36"
          width="92"
          height="110"
          rx="4"
          fill="#090A0F"
          stroke="#23273D"
          strokeWidth="1"
        />
        {/* Halo sutil de fundo */}
        <circle cx="60" cy="91" r="36" fill="#6366F1" fillOpacity="0.08" />

        {renderArcanaIllustration(normalized, goldId, indigoId)}

        {/* Cartucho Inferior: Nome do Arcano */}
        <rect
          x="14"
          y="150"
          width="92"
          height="17"
          rx="3"
          fill="#090A0F"
          stroke={`url(#${goldId})`}
          strokeWidth="0.9"
        />
        <text
          x="60"
          y="161.5"
          textAnchor="middle"
          fill="#F4F4F5"
          fontSize={title.length > 15 ? "7.2" : "8.2"}
          fontWeight="600"
          fontFamily="serif"
          letterSpacing="0.4"
        >
          {title.toUpperCase()}
        </text>
      </svg>
    </div>
  );
}
