import type {
  AnnualArcana,
  FamilyMemberArcanaSummary,
  FamilySystemicArcana,
  PersonalArcanaData,
} from "@/types";
function sumDigits(n: number): number {
  let num = Math.abs(Math.trunc(n));
  let total = 0;
  while (num > 0) {
    total += num % 10;
    num = Math.floor(num / 10);
  }
  return total;
}

function reduceToSingleDigit(n: number): number {
  let current = Math.abs(Math.trunc(n));
  if (current === 0) return 0;
  while (current > 9) {
    current = sumDigits(current);
  }
  return current;
}

export interface MajorArcanaInfo {
  number: number; // 1..22
  name: string;
  keywords: string[];
}

export const MAJOR_ARCANA_TABLE: Record<number, MajorArcanaInfo> = {
  1: {
    number: 1,
    name: "O Mago",
    keywords: ["iniciativa", "vontade", "manifestação", "habilidade"],
  },
  2: {
    number: 2,
    name: "A Sacerdotisa",
    keywords: ["intuição", "mistério", "sabedoria interior", "silêncio"],
  },
  3: {
    number: 3,
    name: "A Imperatriz",
    keywords: ["criatividade", "abundância", "fertilidade", "nutrição"],
  },
  4: {
    number: 4,
    name: "O Imperador",
    keywords: ["estrutura", "autoridade", "estabilidade", "proteção"],
  },
  5: {
    number: 5,
    name: "O Hierofante",
    keywords: ["tradição", "ensino", "ética", "propósito espiritual"],
  },
  6: {
    number: 6,
    name: "Os Enamorados",
    keywords: ["escolha", "harmonia", "vínculo", "alinhamento"],
  },
  7: {
    number: 7,
    name: "O Carro",
    keywords: ["direção", "vitória", "determinação", "movimento"],
  },
  8: {
    number: 8,
    name: "A Justiça",
    keywords: ["equilíbrio", "verdade", "causa e efeito", "clareza"],
  },
  9: {
    number: 9,
    name: "O Eremita",
    keywords: ["introspecção", "prudência", "busca interior", "maturidade"],
  },
  10: {
    number: 10,
    name: "A Roda da Fortuna",
    keywords: ["ciclos", "virada", "destino", "oportunidade"],
  },
  11: {
    number: 11,
    name: "A Força",
    keywords: ["coragem", "domínio interior", "compaixão", "vitalidade"],
  },
  12: {
    number: 12,
    name: "O Enforcado",
    keywords: ["nova perspectiva", "entrega", "pausa consciente", "transmutação"],
  },
  13: {
    number: 13,
    name: "A Morte",
    keywords: ["transformação", "renascimento", "encerramento", "desapego"],
  },
  14: {
    number: 14,
    name: "A Temperança",
    keywords: ["alquimia", "moderação", "cura", "integração"],
  },
  15: {
    number: 15,
    name: "O Diabo",
    keywords: ["magnetismo", "sombra", "desejo", "libertação de apegos"],
  },
  16: {
    number: 16,
    name: "A Torre",
    keywords: ["despertar", "revelação", "reconstrução", "verdade súbita"],
  },
  17: {
    number: 17,
    name: "A Estrela",
    keywords: ["esperança", "inspiração", "renovação", "guiança"],
  },
  18: {
    number: 18,
    name: "A Lua",
    keywords: ["inconsciente", "sonhos", "sensibilidade", "travessia"],
  },
  19: {
    number: 19,
    name: "O Sol",
    keywords: ["vitalidade", "sucesso", "clareza", "alegria"],
  },
  20: {
    number: 20,
    name: "O Julgamento",
    keywords: ["chamado", "despertar", "renovação", "propósito"],
  },
  21: {
    number: 21,
    name: "O Mundo",
    keywords: ["realização", "plenitude", "integração", "expansão"],
  },
  22: {
    number: 22,
    name: "O Louco",
    keywords: ["liberdade", "salto de fé", "potencial infinito", "novo ciclo"],
  },
};

/**
 * Reduz qualquer número inteiro positivo para a faixa dos 22 Arcanos Maiores (1 a 22).
 */
export function reduceToArcana(value: number): number {
  let current = Math.abs(Math.trunc(value));
  if (current === 0) return 22;

  while (current > 22) {
    current = sumDigits(current);
  }
  return current === 0 ? 22 : current;
}

export function getArcanaInfo(arcanaNumber: number): MajorArcanaInfo {
  const normalized = reduceToArcana(arcanaNumber);
  return MAJOR_ARCANA_TABLE[normalized];
}

function parseBirthDate(birthDate: string): {
  year: number;
  month: number;
  day: number;
} {
  const [yStr, mStr, dStr] = birthDate.split("-");
  const year = Number.parseInt(yStr, 10);
  const month = Number.parseInt(mStr, 10);
  const day = Number.parseInt(dStr, 10);
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    throw new Error(`Data de nascimento inválida para cálculo de Arcano: ${birthDate}`);
  }
  return { year, month, day };
}

/**
 * Calcula o Arcano Individual (1 a 22) a partir da data de nascimento (YYYY-MM-DD).
 */
export function calculateIndividualArcana(birthDate: string): MajorArcanaInfo {
  const { day, month, year } = parseBirthDate(birthDate);
  const raw = sumDigits(day) + sumDigits(month) + sumDigits(year);
  return getArcanaInfo(raw);
}

/**
 * Calcula o Arcano de um ano específico (ex: ano corrente ou ano seguinte) para uma data de nascimento.
 */
export function calculateYearArcana(
  birthDate: string,
  targetYear: number
): MajorArcanaInfo {
  const { day, month } = parseBirthDate(birthDate);
  const raw = sumDigits(day) + sumDigits(month) + sumDigits(targetYear);
  return getArcanaInfo(raw);
}

/**
 * Calcula o conjunto completo de Arcanos Pessoais:
 * - Arcano Individual (1 a 22)
 * - Arcano do Ano Corrente (dinâmico via new Date().getFullYear())
 * - Arcano do Ano Seguinte (currentYear + 1)
 */
export function calculatePersonalArcana(
  birthDate: string,
  currentYear: number = new Date().getFullYear()
): PersonalArcanaData {
  const nextYear = currentYear + 1;
  const birthInfo = calculateIndividualArcana(birthDate);
  const currentYearInfo = calculateYearArcana(birthDate, currentYear);
  const nextYearInfo = calculateYearArcana(birthDate, nextYear);

  return {
    birthArcana: birthInfo.number,
    birthArcanaName: birthInfo.name,
    birthArcanaKeywords: birthInfo.keywords,
    currentYear,
    yearArcana: currentYearInfo.number,
    yearArcanaName: currentYearInfo.name,
    yearArcanaKeywords: currentYearInfo.keywords,
    nextYear,
    nextYearArcana: nextYearInfo.number,
    nextYearArcanaName: nextYearInfo.name,
    nextYearArcanaKeywords: nextYearInfo.keywords,
    calculatedAt: new Date().toISOString(),
  };
}

/**
 * Monta o documento anual para a subcoleção `users/{uid}/annual_arcanas/{year}`.
 */
export function buildAnnualArcanaRecord(
  birthDate: string,
  year: number = new Date().getFullYear()
): AnnualArcana {
  const { day, month } = parseBirthDate(birthDate);
  const arcana = calculateYearArcana(birthDate, year);
  const personalYearNumber = reduceToSingleDigit(
    sumDigits(day) + sumDigits(month) + sumDigits(year)
  );

  return {
    year,
    arcanaNumber: arcana.number,
    arcanaName: arcana.name,
    personalYearNumber,
    themes: arcana.keywords,
    calculatedAt: new Date().toISOString(),
  };
}

/**
 * Calcula o Arcano Sistêmico de Família a partir da soma dos arcanos individuais dos membros.
 */
export function calculateFamilySystemicArcana(
  members: Array<{
    name: string;
    birthDate: string;
    relationship?: string;
  }>
): FamilySystemicArcana {
  if (members.length === 0) {
    throw new Error("Informe ao menos um membro para calcular o Arcano Sistêmico.");
  }

  const summaries: FamilyMemberArcanaSummary[] = members.map((member) => {
    const info = calculateIndividualArcana(member.birthDate);
    return {
      name: member.name.trim(),
      birthDate: member.birthDate,
      relationship: member.relationship?.trim(),
      individualArcana: info.number,
      arcanaName: info.name,
    };
  });

  const rawSum = summaries.reduce((acc, m) => acc + m.individualArcana, 0);
  const systemic = getArcanaInfo(rawSum);

  return {
    members: summaries,
    rawSum,
    systemicArcana: systemic.number,
    systemicArcanaName: systemic.name,
    keywords: systemic.keywords,
    calculatedAt: new Date().toISOString(),
  };
}
