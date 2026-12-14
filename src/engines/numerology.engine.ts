import type {
  InvertedTriangleData,
  NumerologyCycles,
  NumerologyData,
  NumerologySystemResult,
  TriangleSequence,
} from "@/types";

const CABALISTIC_BASE_TABLE: Record<string, number> = {
  A: 1,
  I: 1,
  Q: 1,
  J: 1,
  Y: 1,
  B: 2,
  K: 2,
  R: 2,
  C: 3,
  G: 3,
  L: 3,
  S: 3,
  D: 4,
  M: 4,
  T: 4,
  E: 5,
  H: 5,
  N: 5,
  U: 6,
  V: 6,
  W: 6,
  X: 6,
  O: 7,
  Z: 7,
  F: 8,
  P: 8,
};

const PYTHAGOREAN_TABLE: Record<string, number> = {
  A: 1,
  J: 1,
  S: 1,
  B: 2,
  K: 2,
  T: 2,
  C: 3,
  L: 3,
  U: 3,
  D: 4,
  M: 4,
  V: 4,
  E: 5,
  N: 5,
  W: 5,
  F: 6,
  O: 6,
  X: 6,
  G: 7,
  P: 7,
  Y: 7,
  H: 8,
  Q: 8,
  Z: 8,
  I: 9,
  R: 9,
};

const VOWELS = new Set(["A", "E", "I", "O", "U", "Y"]);
const KARMIC_DEBT_NUMBERS = new Set([13, 14, 16, 19]);

export function sumDigits(n: number): number {
  let num = Math.abs(Math.trunc(n));
  let total = 0;
  while (num > 0) {
    total += num % 10;
    num = Math.floor(num / 10);
  }
  return total;
}

export function reduceToSingleDigit(n: number): number {
  let current = Math.abs(Math.trunc(n));
  if (current === 0) return 0;
  while (current > 9) {
    current = sumDigits(current);
  }
  return current;
}

export function reduceNumberWithMasters(
  n: number,
  masters: readonly number[] = [11, 22]
): { value: number; karmicDebtsFound: number[] } {
  let current = Math.abs(Math.trunc(n));
  const debts: number[] = [];

  if (KARMIC_DEBT_NUMBERS.has(current)) {
    debts.push(current);
  }

  while (current > 9 && !masters.includes(current)) {
    current = sumDigits(current);
    if (KARMIC_DEBT_NUMBERS.has(current)) {
      debts.push(current);
    }
  }

  return { value: current, karmicDebtsFound: debts };
}

interface ParsedLetter {
  raw: string;
  base: string;
  isVowel: boolean;
  cabalisticRawValue: number;
  cabalisticDigit: number;
  pythagoreanDigit: number;
}

/**
 * Converte uma letra do português (preservando acento agudo, circunflexo, til, crase, trema e cedilha)
 * nos valores das tabelas Cabalística e Pitagórica.
 *
 * Regras oficiais de acentuação PT-BR na Numerologia Cabalística:
 * - Acento agudo (´): +2
 * - Til (~): +3
 * - Cedilha (ç): +3 (C=3 -> Ç=6)
 * - Acento circunflexo (^): +7
 * - Acento grave / crase (`) ou trema (¨): x2
 */
function parsePortugueseLetters(fullName: string): ParsedLetter[] {
  const letters: ParsedLetter[] = [];
  const normalizedNfc = fullName.normalize("NFC").trim();

  for (const ch of normalizedNfc) {
    const decomposed = ch.normalize("NFD");
    const base = decomposed[0]?.toUpperCase() ?? "";

    if (!/^[A-Z]$/.test(base)) {
      continue;
    }

    const combiningMarks = decomposed.slice(1);
    const cabBase = CABALISTIC_BASE_TABLE[base];
    const pythBase = PYTHAGOREAN_TABLE[base];
    if (!cabBase || !pythBase) continue;

    let cabVal = cabBase;
    for (const mark of combiningMarks) {
      if (mark === "\u0301") {
        // Acento agudo (´)
        cabVal += 2;
      } else if (mark === "\u0303") {
        // Til (~)
        cabVal += 3;
      } else if (mark === "\u0327") {
        // Cedilha (¸)
        cabVal += 3;
      } else if (mark === "\u0302") {
        // Acento circunflexo (^)
        cabVal += 7;
      } else if (mark === "\u0300" || mark === "\u0308") {
        // Crase (`) ou Trema (¨)
        cabVal *= 2;
      }
    }

    letters.push({
      raw: ch,
      base,
      isVowel: VOWELS.has(base),
      cabalisticRawValue: cabVal,
      cabalisticDigit: reduceToSingleDigit(cabVal),
      pythagoreanDigit: pythBase,
    });
  }

  return letters;
}

function parseBirthDateParts(birthDate: string): {
  year: number;
  month: number;
  day: number;
} {
  const [yStr, mStr, dStr] = birthDate.split("-");
  const year = Number.parseInt(yStr, 10);
  const month = Number.parseInt(mStr, 10);
  const day = Number.parseInt(dStr, 10);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    throw new Error(`Data de nascimento inválida: ${birthDate}`);
  }
  return { year, month, day };
}

/**
 * Constrói o Triângulo Invertido da Vida (Numerologia Cabalística) e detecta
 * sequências repetidas (>= 3 dígitos idênticos consecutivos em qualquer linha).
 */
export function buildInvertedTriangle(baseRow: number[]): InvertedTriangleData {
  if (baseRow.length === 0) {
    return {
      baseRow: [],
      rows: [],
      apex: 0,
      sequences: [],
    };
  }

  const rows: number[][] = [baseRow.slice()];
  let current = baseRow.slice();

  while (current.length > 1) {
    const nextRow: number[] = [];
    for (let i = 0; i < current.length - 1; i++) {
      const pairSum = current[i] + current[i + 1];
      nextRow.push(pairSum > 9 ? pairSum - 9 : pairSum);
    }
    rows.push(nextRow);
    current = nextRow;
  }

  const sequences: TriangleSequence[] = [];
  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const row = rows[rowIndex];
    let i = 0;
    while (i < row.length) {
      let j = i + 1;
      while (j < row.length && row[j] === row[i]) {
        j++;
      }
      const len = j - i;
      if (len >= 3) {
        sequences.push({
          digit: row[i],
          sequence: String(row[i]).repeat(len),
          length: len,
          rowIndex,
          startIndex: i,
        });
      }
      i = j;
    }
  }

  return {
    baseRow: rows[0],
    rows,
    apex: rows[rows.length - 1][0] ?? 0,
    sequences,
  };
}

/**
 * Calcula ciclos dinâmicos: Ano Pessoal, Mês Pessoal e Dia Pessoal.
 */
export function calculateNumerologyCycles(
  birthDate: string,
  referenceDate: Date = new Date()
): NumerologyCycles {
  const { month: birthMonth, day: birthDay } = parseBirthDateParts(birthDate);
  const refYear = referenceDate.getFullYear();
  const refMonth = referenceDate.getMonth() + 1;
  const refDay = referenceDate.getDate();

  const personalYear = reduceToSingleDigit(
    sumDigits(birthDay) + sumDigits(birthMonth) + sumDigits(refYear)
  );
  const personalMonth = reduceToSingleDigit(personalYear + refMonth);
  const personalDay = reduceToSingleDigit(personalMonth + refDay);

  const isoDate = `${refYear}-${String(refMonth).padStart(2, "0")}-${String(
    refDay
  ).padStart(2, "0")}`;

  return {
    personalYear,
    personalMonth,
    personalDay,
    referenceDate: isoDate,
  };
}

function computeSystem(
  letters: ParsedLetter[],
  birthDate: string,
  mode: "cabalistic" | "pythagorean"
): NumerologySystemResult {
  const masters = mode === "cabalistic" ? [11, 22] : [11, 22, 33];
  const { year, month, day } = parseBirthDateParts(birthDate);

  let vowelSum = 0;
  let consonantSum = 0;
  let totalSum = 0;
  const presentDigits = new Set<number>();

  for (const letter of letters) {
    const val =
      mode === "cabalistic" ? letter.cabalisticDigit : letter.pythagoreanDigit;
    presentDigits.add(val);
    totalSum += val;
    if (letter.isVowel) {
      vowelSum += val;
    } else {
      consonantSum += val;
    }
  }

  const motivationRes = reduceNumberWithMasters(vowelSum, masters);
  const impressionRes = reduceNumberWithMasters(consonantSum, masters);
  const expressionRes = reduceNumberWithMasters(totalSum, masters);

  const destinySum = sumDigits(day) + sumDigits(month) + sumDigits(year);
  const destinyRes = reduceNumberWithMasters(destinySum, masters);

  // Lições Cármicas: dígitos de 1 a 9 ausentes no nome de nascimento
  const karmicLessons: number[] = [];
  for (let d = 1; d <= 9; d++) {
    if (!presentDigits.has(d)) {
      karmicLessons.push(d);
    }
  }

  // Dívidas Cármicas: 13, 14, 16, 19 no dia de nascimento ou nas somas-chave
  const debtSet = new Set<number>();
  if (KARMIC_DEBT_NUMBERS.has(day)) {
    debtSet.add(day);
  }
  for (const d of [
    ...motivationRes.karmicDebtsFound,
    ...impressionRes.karmicDebtsFound,
    ...expressionRes.karmicDebtsFound,
    ...destinyRes.karmicDebtsFound,
  ]) {
    debtSet.add(d);
  }

  return {
    motivation: motivationRes.value,
    impression: impressionRes.value,
    expression: expressionRes.value,
    destiny: destinyRes.value,
    karmicLessons,
    karmicDebts: Array.from(debtSet).sort((a, b) => a - b),
  };
}

/**
 * Calcula o Mapa Numerológico completo (Cabalística PT-BR + Pitagórica + Triângulo Invertido + Ciclos).
 */
export function calculateNumerology(
  fullNameBirth: string,
  birthDate: string,
  referenceDate: Date = new Date()
): NumerologyData {
  const letters = parsePortugueseLetters(fullNameBirth);
  const cabalistic = computeSystem(letters, birthDate, "cabalistic");
  const pythagorean = computeSystem(letters, birthDate, "pythagorean");
  const invertedTriangle = buildInvertedTriangle(
    letters.map((l) => l.cabalisticDigit)
  );
  const cycles = calculateNumerologyCycles(birthDate, referenceDate);

  return {
    lifePath: cabalistic.destiny,
    destinyNumber: cabalistic.expression,
    soulUrge: cabalistic.motivation,
    personalityNumber: cabalistic.impression,
    personalYear: cycles.personalYear,
    personalMonth: cycles.personalMonth,
    personalDay: cycles.personalDay,
    cabalistic,
    pythagorean,
    invertedTriangle,
    cycles,
    calculatedAt: new Date().toISOString(),
  };
}
