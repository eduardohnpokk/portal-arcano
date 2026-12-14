import { GoogleGenAI, Type } from "@google/genai";
import type { OracleCastData, OracleInterpretation } from "@/types";

const ORACLE_SYSTEM_INSTRUCTION = [
  "Você é um intérprete técnico de oráculos tradicionais (Runas Elder Futhark, I Ching, Baralho Cigano Lenormand e Jogo de Búzios Merindilogun).",
  "REGRA INVIOLÁVEL: É estritamente proibido alterar, inventar ou suavizar o significado tradicional dos símbolos sorteados fornecidos no JSON de entrada.",
  "Sua única função é sintetizar os dados técnicos exatos recebidos dentro do contexto da pergunta do consulente.",
  "Responda em português brasileiro, de forma direta, lúcida e sem misticismo genérico ou placebo.",
  "Mantenha cada um dos 4 campos conciso (2 a 3 frases objetivas) para caber no limite de tokens.",
].join(" ");

function buildCompactOraclePayload(
  question: string,
  castData: OracleCastData
): Record<string, unknown> {
  switch (castData.system) {
    case "runas":
      return {
        oraculo: "Runas (Elder Futhark)",
        tiragem: castData.spreadType === "complete" ? "3 Runas" : "1 Runa",
        pergunta: question,
        simbolos: castData.runes.map((r) => ({
          posicao: r.position,
          runa: r.name,
          invertida: r.isReversed,
          elemento: r.element,
          base: r.isReversed ? r.shadowMeaning : r.lightMeaning,
        })),
      };

    case "iching":
      return {
        oraculo: "I Ching",
        tiragem:
          castData.spreadType === "complete"
            ? "Hexagrama + Mutações"
            : "Hexagrama Primário",
        pergunta: question,
        primario: {
          numero: castData.primaryHexagram.number,
          nome: `${castData.primaryHexagram.name} (${castData.primaryHexagram.pinyin})`,
          julgamento: castData.primaryHexagram.judgment,
          imagem: castData.primaryHexagram.image,
        },
        linhasMutantes: castData.changingLines,
        derivado: castData.derivedHexagram
          ? {
              numero: castData.derivedHexagram.number,
              nome: `${castData.derivedHexagram.name} (${castData.derivedHexagram.pinyin})`,
              julgamento: castData.derivedHexagram.judgment,
            }
          : null,
      };

    case "baralho_cigano":
      return {
        oraculo: "Baralho Cigano (Lenormand)",
        tiragem:
          castData.spreadType === "complete"
            ? "3 Cartas + Oculta"
            : "1 Carta",
        pergunta: question,
        cartas: castData.cards.map((c) => ({
          papel: c.role,
          carta: `${c.number}. ${c.name}`,
          polaridade: c.polarity,
          base: c.meaning,
        })),
        cartaOculta: castData.hiddenCard
          ? {
              carta: `${castData.hiddenCard.number}. ${castData.hiddenCard.name}`,
              base: castData.hiddenCard.meaning,
            }
          : null,
      };

    case "buzios":
      return {
        oraculo: "Jogo de Búzios (Merindilogun)",
        pergunta: question,
        abertos: castData.openCount,
        fechados: castData.closedCount,
        odu: `${castData.oduNumber} - ${castData.oduName}`,
        orixa: castData.orixa,
        polaridade: castData.polarityLabel,
        conselhoTradicional: castData.traditionalAdvice,
      };
  }
}

export async function interpretOracleCast(params: {
  question: string;
  castData: OracleCastData;
}): Promise<OracleInterpretation> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY não configurada no ambiente do servidor."
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  const compactPayload = buildCompactOraclePayload(
    params.question,
    params.castData
  );

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: JSON.stringify(compactPayload),
    config: {
      systemInstruction: ORACLE_SYSTEM_INSTRUCTION,
      temperature: 0.3,
      maxOutputTokens: 650,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          diagnostico: {
            type: Type.STRING,
            description: "Leitura direta do cenário atual segundo os símbolos sorteados.",
          },
          dinamicaOculta: {
            type: Type.STRING,
            description: "Forças subjacentes, polaridades, mutações ou carta/aspecto oculto.",
          },
          alerta: {
            type: Type.STRING,
            description: "Risco principal, sombra ou ponto de atenção indicado pela tiragem.",
          },
          acaoPratica: {
            type: Type.STRING,
            description: "Orientação objetiva e aplicável ao contexto da pergunta.",
          },
        },
        required: ["diagnostico", "dinamicaOculta", "alerta", "acaoPratica"],
      },
    },
  });

  const rawText = response.text?.trim();
  if (!rawText) {
    throw new Error("O Gemini retornou uma resposta vazia.");
  }

  const parsed = JSON.parse(rawText) as Partial<OracleInterpretation>;
  if (
    typeof parsed.diagnostico !== "string" ||
    typeof parsed.dinamicaOculta !== "string" ||
    typeof parsed.alerta !== "string" ||
    typeof parsed.acaoPratica !== "string"
  ) {
    throw new Error("Formato JSON inválido retornado pelo Gemini.");
  }

  return {
    diagnostico: parsed.diagnostico.trim(),
    dinamicaOculta: parsed.dinamicaOculta.trim(),
    alerta: parsed.alerta.trim(),
    acaoPratica: parsed.acaoPratica.trim(),
  };
}
