"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import type { AspectType, NatalChartData, PlanetPosition } from "@/types";

interface NatalWheelSVGProps {
  natalChart: NatalChartData;
  transitPlanets?: PlanetPosition[];
}

const SIGN_META = [
  { name: "Áries", glyph: "♈", element: "fire" },
  { name: "Touro", glyph: "♉", element: "earth" },
  { name: "Gêmeos", glyph: "♊", element: "air" },
  { name: "Câncer", glyph: "♋", element: "water" },
  { name: "Leão", glyph: "♌", element: "fire" },
  { name: "Virgem", glyph: "♍", element: "earth" },
  { name: "Libra", glyph: "♎", element: "air" },
  { name: "Escorpião", glyph: "♏", element: "water" },
  { name: "Sagitário", glyph: "♐", element: "fire" },
  { name: "Capricórnio", glyph: "♑", element: "earth" },
  { name: "Aquário", glyph: "♒", element: "air" },
  { name: "Peixes", glyph: "♓", element: "water" },
] as const;

const ELEMENT_COLOR: Record<string, string> = {
  fire: "#D4AF37",
  earth: "#10B981",
  air: "#6366F1",
  water: "#38BDF8",
};

const PLANET_GLYPHS: Record<string, string> = {
  Sol: "☉",
  Lua: "☽",
  Mercúrio: "☿",
  Vênus: "♀",
  Marte: "♂",
  Júpiter: "♃",
  Saturno: "♄",
  Urano: "♅",
  Netuno: "♆",
  Plutão: "♇",
};

const ASPECT_STROKE: Record<AspectType, string> = {
  conjuncao: "#D4AF37",
  trigono: "#10B981",
  sextil: "#6366F1",
  quadratura: "#F43F5E",
  oposicao: "#FB7185",
};

const CX = 300;
const CY = 300;
const R_OUTER = 274;
const R_SIGN_INNER = 230;
const R_TRANSIT = 252;
const R_HOUSE_OUTER = 230;
const R_PLANET = 190;
const R_ASPECT = 148;
const R_HOUSE_NUM = 160;

function normalize360(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

/**
 * Converte longitude eclíptica em coordenadas SVG (Ascendente ou 0° Áries às 9h, sentido anti-horário).
 */
function eclipticToSvgAngleDeg(longitude: number, referenceLon: number): number {
  const rel = normalize360(longitude - referenceLon);
  return 180 - rel;
}

function polarToCartesian(radius: number, svgAngleDeg: number) {
  const rad = (svgAngleDeg * Math.PI) / 180;
  return {
    x: CX + radius * Math.cos(rad),
    y: CY + radius * Math.sin(rad),
  };
}

function describeAnnularSector(
  rOuter: number,
  rInner: number,
  startDeg: number,
  endDeg: number
): string {
  const p1 = polarToCartesian(rOuter, startDeg);
  const p2 = polarToCartesian(rOuter, endDeg);
  const p3 = polarToCartesian(rInner, endDeg);
  const p4 = polarToCartesian(rInner, startDeg);
  // Anti-horário (startDeg > endDeg em 30 graus) => sweep = 0 no arco externo, sweep = 1 no interno
  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 0 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 1 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

/**
 * Resolve colisões angulares entre planetas próximos para manter legibilidade dos glifos.
 */
function layoutPlanetAngles(
  planets: PlanetPosition[],
  minSepDeg = 9.5
): Map<string, number> {
  const sorted = [...planets].sort((a, b) => a.longitude - b.longitude);
  const placed = sorted.map((p) => ({
    body: p.body,
    lon: normalize360(p.longitude),
  }));

  for (let pass = 0; pass < 8; pass++) {
    for (let i = 0; i < placed.length; i++) {
      const nextIdx = (i + 1) % placed.length;
      let diff = normalize360(placed[nextIdx].lon - placed[i].lon);
      if (diff === 0 && placed.length > 1) diff = 0.01;
      if (diff < minSepDeg && placed.length > 1) {
        const push = (minSepDeg - diff) / 2;
        placed[i].lon = normalize360(placed[i].lon - push);
        placed[nextIdx].lon = normalize360(placed[nextIdx].lon + push);
      }
    }
  }

  const map = new Map<string, number>();
  for (const item of placed) {
    map.set(item.body, item.lon);
  }
  return map;
}

export function NatalWheelSVG({
  natalChart,
  transitPlanets = [],
}: NatalWheelSVGProps) {
  const [selectedBody, setSelectedBody] = useState<string | null>("Sol");
  const [showTransits, setShowTransits] = useState(false);

  const hasHouses =
    !natalChart.birthTimeUnknown &&
    Array.isArray(natalChart.houses) &&
    natalChart.houses.length === 12 &&
    typeof natalChart.ascendantLongitude === "number";

  const referenceLon = hasHouses ? (natalChart.ascendantLongitude as number) : 0;

  const natalDisplayLons = useMemo(
    () => layoutPlanetAngles(natalChart.planets, 10),
    [natalChart.planets]
  );

  const transitDisplayLons = useMemo(
    () => layoutPlanetAngles(transitPlanets, 9),
    [transitPlanets]
  );

  const planetByName = useMemo(() => {
    const map = new Map<string, PlanetPosition>();
    for (const p of natalChart.planets) {
      map.set(p.body, p);
    }
    return map;
  }, [natalChart.planets]);

  const aspects = useMemo(
    () => natalChart.aspects ?? [],
    [natalChart.aspects]
  );

  const selectedPlanet = selectedBody
    ? planetByName.get(selectedBody) ?? null
    : null;

  const selectedAspects = useMemo(() => {
    if (!selectedBody) return [];
    return aspects.filter(
      (a) => a.bodyA === selectedBody || a.bodyB === selectedBody
    );
  }, [aspects, selectedBody]);

  return (
    <div className="bg-[#12141F] border border-[#23273D] rounded-2xl p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-serif text-lg sm:text-xl text-[#D4AF37]">
            Roda Zodiacal Natal
          </h2>
          <p className="text-xs text-zinc-400">
            {hasHouses
              ? `Sistema de casas ${
                  natalChart.houseSystem === "equal" ? "Iguais" : "Placidus"
                } · Clique em um planeta para inspecionar seus aspectos`
              : "Hora de nascimento desconhecida · Roda orientada em 0° Áries"}
          </p>
        </div>

        {transitPlanets.length > 0 && (
          <button
            type="button"
            onClick={() => setShowTransits((prev) => !prev)}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer",
              showTransits
                ? "bg-[#6366F1]/20 border-[#6366F1]/60 text-[#A5B4FC]"
                : "bg-[#090A0F] border-[#23273D] text-zinc-300 hover:border-[#6366F1]/40"
            )}
          >
            {showTransits ? "Ocultar Trânsitos de Hoje" : "Sobrepor Trânsitos de Hoje"}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-center">
        {/* SVG Wheel */}
        <div className="xl:col-span-7 flex justify-center">
          <svg
            viewBox="0 0 600 600"
            className="w-full max-w-[480px] h-auto select-none"
            role="img"
            aria-label="Roda Zodiacal Natal Interativa"
          >
            <defs>
              <radialGradient id="wheelBg" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#171A2B" />
                <stop offset="100%" stopColor="#090A0F" />
              </radialGradient>
            </defs>

            {/* Fundo do disco */}
            <circle
              cx={CX}
              cy={CY}
              r={R_OUTER}
              fill="url(#wheelBg)"
              stroke="#23273D"
              strokeWidth={1.5}
            />

            {/* 12 Setores Zodiacais */}
            {SIGN_META.map((sign, idx) => {
              const startLon = idx * 30;
              const endLon = (idx + 1) * 30;
              const startSvg = eclipticToSvgAngleDeg(startLon, referenceLon);
              const endSvg = eclipticToSvgAngleDeg(endLon, referenceLon);
              const midSvg = eclipticToSvgAngleDeg(startLon + 15, referenceLon);
              const glyphPos = polarToCartesian(
                (R_OUTER + R_SIGN_INNER) / 2,
                midSvg
              );
              const color = ELEMENT_COLOR[sign.element];

              return (
                <g key={sign.name}>
                  <path
                    d={describeAnnularSector(
                      R_OUTER,
                      R_SIGN_INNER,
                      startSvg,
                      endSvg
                    )}
                    fill={color}
                    fillOpacity={0.07}
                    stroke="#23273D"
                    strokeWidth={1}
                  />
                  <text
                    x={glyphPos.x}
                    y={glyphPos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={color}
                    fontSize={16}
                    fontWeight={600}
                  >
                    <title>{sign.name}</title>
                    {sign.glyph}
                  </text>
                </g>
              );
            })}

            {/* Círculos estruturais */}
            <circle
              cx={CX}
              cy={CY}
              r={R_SIGN_INNER}
              fill="none"
              stroke="#23273D"
              strokeWidth={1.25}
            />
            <circle
              cx={CX}
              cy={CY}
              r={R_ASPECT}
              fill="#090A0F"
              fillOpacity={0.75}
              stroke="#23273D"
              strokeWidth={1.25}
            />

            {/* Cúspides das 12 Casas */}
            {hasHouses &&
              natalChart.houses?.map((cusp, idx) => {
                const svgAngle = eclipticToSvgAngleDeg(
                  cusp.longitude,
                  referenceLon
                );
                const isAngle =
                  cusp.house === 1 ||
                  cusp.house === 4 ||
                  cusp.house === 7 ||
                  cusp.house === 10;
                const pOut = polarToCartesian(R_HOUSE_OUTER, svgAngle);
                const pIn = polarToCartesian(R_ASPECT, svgAngle);

                const nextCusp =
                  natalChart.houses![(idx + 1) % natalChart.houses!.length];
                const span = normalize360(nextCusp.longitude - cusp.longitude);
                const midLon = normalize360(cusp.longitude + span / 2);
                const numPos = polarToCartesian(
                  R_HOUSE_NUM,
                  eclipticToSvgAngleDeg(midLon, referenceLon)
                );

                return (
                  <g key={cusp.house}>
                    <line
                      x1={pIn.x}
                      y1={pIn.y}
                      x2={pOut.x}
                      y2={pOut.y}
                      stroke={isAngle ? "#D4AF37" : "#23273D"}
                      strokeWidth={isAngle ? 1.6 : 0.9}
                      strokeDasharray={isAngle ? undefined : "3 3"}
                    />
                    <text
                      x={numPos.x}
                      y={numPos.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#71717A"
                      fontSize={9}
                      fontFamily="var(--font-jetbrains-mono), monospace"
                    >
                      {cusp.house}
                    </text>
                  </g>
                );
              })}

            {/* Marcadores de ASC e MC quando disponíveis */}
            {hasHouses && (
              <>
                <text
                  x={CX - R_OUTER - 14}
                  y={CY}
                  textAnchor="end"
                  dominantBaseline="central"
                  fill="#D4AF37"
                  fontSize={10}
                  fontWeight={700}
                  fontFamily="var(--font-jetbrains-mono), monospace"
                >
                  ASC
                </text>
                {typeof natalChart.midheavenLongitude === "number" && (
                  (() => {
                    const mcPos = polarToCartesian(
                      R_OUTER + 12,
                      eclipticToSvgAngleDeg(
                        natalChart.midheavenLongitude,
                        referenceLon
                      )
                    );
                    return (
                      <text
                        x={mcPos.x}
                        y={mcPos.y}
                        textAnchor="middle"
                        dominantBaseline="central"
                        fill="#D4AF37"
                        fontSize={10}
                        fontWeight={700}
                        fontFamily="var(--font-jetbrains-mono), monospace"
                      >
                        MC
                      </text>
                    );
                  })()
                )}
              </>
            )}

            {/* Linhas de Aspectos Natais */}
            {aspects.map((asp, i) => {
              const pA = planetByName.get(asp.bodyA);
              const pB = planetByName.get(asp.bodyB);
              if (!pA || !pB) return null;

              const posA = polarToCartesian(
                R_ASPECT - 3,
                eclipticToSvgAngleDeg(pA.longitude, referenceLon)
              );
              const posB = polarToCartesian(
                R_ASPECT - 3,
                eclipticToSvgAngleDeg(pB.longitude, referenceLon)
              );

              const isHighlighted =
                !selectedBody ||
                asp.bodyA === selectedBody ||
                asp.bodyB === selectedBody;

              return (
                <line
                  key={`${asp.bodyA}-${asp.bodyB}-${asp.type}-${i}`}
                  x1={posA.x}
                  y1={posA.y}
                  x2={posB.x}
                  y2={posB.y}
                  stroke={ASPECT_STROKE[asp.type]}
                  strokeWidth={isHighlighted ? 1.5 : 0.7}
                  strokeOpacity={isHighlighted ? 0.85 : 0.16}
                  strokeDasharray={asp.applying ? undefined : "4 3"}
                >
                  <title>
                    {`${asp.bodyA} ${asp.label} ${asp.bodyB} (Orbe ${asp.orb}° · ${
                      asp.applying ? "Aplicativo" : "Separativo"
                    })`}
                  </title>
                </line>
              );
            })}

            {/* Planetas Natais */}
            {natalChart.planets.map((planet) => {
              const exactAngle = eclipticToSvgAngleDeg(
                planet.longitude,
                referenceLon
              );
              const displayLon =
                natalDisplayLons.get(planet.body) ?? planet.longitude;
              const displayAngle = eclipticToSvgAngleDeg(
                displayLon,
                referenceLon
              );

              const tickOut = polarToCartesian(R_SIGN_INNER, exactAngle);
              const tickIn = polarToCartesian(R_SIGN_INNER - 8, exactAngle);
              const nodePos = polarToCartesian(R_PLANET, displayAngle);
              const isSelected = selectedBody === planet.body;

              return (
                <g
                  key={planet.body}
                  onClick={() =>
                    setSelectedBody((prev) =>
                      prev === planet.body ? null : planet.body
                    )
                  }
                  className="cursor-pointer"
                >
                  <line
                    x1={tickOut.x}
                    y1={tickOut.y}
                    x2={tickIn.x}
                    y2={tickIn.y}
                    stroke="#D4AF37"
                    strokeWidth={1.2}
                    strokeOpacity={0.75}
                  />
                  <circle
                    cx={nodePos.x}
                    cy={nodePos.y}
                    r={isSelected ? 14 : 11.5}
                    fill={isSelected ? "#D4AF37" : "#12141F"}
                    stroke={isSelected ? "#FDE68A" : "#D4AF37"}
                    strokeWidth={isSelected ? 1.8 : 1}
                  />
                  <text
                    x={nodePos.x}
                    y={nodePos.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={isSelected ? "#090A0F" : "#F3F4F6"}
                    fontSize={13}
                    fontWeight={600}
                  >
                    <title>
                      {`${planet.body} em ${planet.sign} ${Math.floor(
                        planet.degree
                      )}°${String(planet.minute ?? 0).padStart(2, "0")}'${
                        planet.retrograde ? " (Retrógrado)" : ""
                      }`}
                    </title>
                    {PLANET_GLYPHS[planet.body] ?? planet.body[0]}
                  </text>
                  {planet.retrograde && (
                    <text
                      x={nodePos.x + 11}
                      y={nodePos.y + 8}
                      fill="#F43F5E"
                      fontSize={8}
                      fontWeight={700}
                    >
                      R
                    </text>
                  )}
                </g>
              );
            })}

            {/* Planetas em Trânsito (anel externo opcional) */}
            {showTransits &&
              transitPlanets.map((tp) => {
                const displayLon =
                  transitDisplayLons.get(tp.body) ?? tp.longitude;
                const pos = polarToCartesian(
                  R_TRANSIT,
                  eclipticToSvgAngleDeg(displayLon, referenceLon)
                );
                return (
                  <g key={`transit-${tp.body}`}>
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={9}
                      fill="#1E1B4B"
                      stroke="#6366F1"
                      strokeWidth={1}
                    />
                    <text
                      x={pos.x}
                      y={pos.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#C7D2FE"
                      fontSize={10}
                    >
                      <title>
                        {`Trânsito: ${tp.body} em ${tp.sign} ${Math.floor(
                          tp.degree
                        )}°`}
                      </title>
                      {PLANET_GLYPHS[tp.body] ?? tp.body[0]}
                    </text>
                  </g>
                );
              })}

            {/* Centro sutil */}
            <circle cx={CX} cy={CY} r={3} fill="#D4AF37" fillOpacity={0.6} />
          </svg>
        </div>

        {/* Painel de Inspeção Interativa */}
        <div className="xl:col-span-5 space-y-4">
          <div className="rounded-xl bg-[#090A0F] border border-[#23273D] p-4">
            <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
              Inspetor Planetário
            </p>
            {selectedPlanet ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-full bg-[#12141F] border border-[#D4AF37]/40 text-[#D4AF37] flex items-center justify-center text-lg">
                      {PLANET_GLYPHS[selectedPlanet.body] ?? "•"}
                    </span>
                    <div>
                      <h3 className="font-serif text-base text-zinc-100">
                        {selectedPlanet.body} em {selectedPlanet.sign}
                      </h3>
                      <p className="text-xs font-mono text-zinc-400">
                        {Math.floor(selectedPlanet.degree)}°
                        {String(selectedPlanet.minute ?? 0).padStart(2, "0")}′
                        {selectedPlanet.house
                          ? ` · Casa ${selectedPlanet.house}`
                          : ""}
                        {selectedPlanet.retrograde ? " · Retrógrado (℞)" : " · Direto"}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
                    Aspectos Natais ({selectedAspects.length})
                  </p>
                  {selectedAspects.length === 0 ? (
                    <p className="text-xs text-zinc-500">
                      Nenhum aspecto maior dentro do orbe para {selectedPlanet.body}.
                    </p>
                  ) : (
                    <ul className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {selectedAspects.map((asp, idx) => {
                        const other =
                          asp.bodyA === selectedPlanet.body
                            ? asp.bodyB
                            : asp.bodyA;
                        return (
                          <li
                            key={`${asp.bodyA}-${asp.bodyB}-${idx}`}
                            className="flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg bg-[#12141F] border border-[#23273D]"
                          >
                            <span className="text-zinc-200">
                              <span
                                className="inline-block w-2 h-2 rounded-full mr-2"
                                style={{
                                  backgroundColor: ASPECT_STROKE[asp.type],
                                }}
                              />
                              {asp.label} com <strong>{other}</strong>
                            </span>
                            <span className="font-mono text-[11px] text-zinc-400">
                              {asp.orb.toFixed(2)}° ·{" "}
                              <span
                                className={
                                  asp.applying
                                    ? "text-[#10B981]"
                                    : "text-zinc-400"
                                }
                              >
                                {asp.applying ? "Aplic." : "Separ."}
                              </span>
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs text-zinc-400">
                Clique em qualquer planeta na roda zodiacal para inspecionar seu
                grau exato, casa e aspectos aplicativos/separativos.
              </p>
            )}
          </div>

          {/* Legenda */}
          <div className="rounded-xl bg-[#090A0F] border border-[#23273D] p-3.5">
            <p className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 mb-2">
              Legenda de Aspectos
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] text-zinc-300">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[#D4AF37]" /> Conjunção (0°)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[#10B981]" /> Trígono (120°)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[#6366F1]" /> Sextil (60°)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[#F43F5E]" /> Quadratura (90°)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[#FB7185]" /> Oposição (180°)
              </span>
              <span className="flex items-center gap-1.5 text-zinc-400">
                Linha tracejada = Separativo
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
