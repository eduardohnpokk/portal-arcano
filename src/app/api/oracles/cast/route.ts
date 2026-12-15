import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { isMasterEmail, isPremiumOrMaster } from "@/lib/auth/master";
import { castOracle } from "@/engines/oracles.engine";
import { interpretOracleCast } from "@/lib/gemini/client";
import type {
  OracleReading,
  OracleSpreadType,
  OracleSystem,
  UserDocument,
} from "@/types";

const FREE_DAILY_LIMIT = 1;
const PREMIUM_DAILY_LIMIT = 20;
const MASTER_SILENT_DAILY_LIMIT = 25;

export const maxDuration = 60;

const ALLOWED_SYSTEMS: OracleSystem[] = [
  "runas",
  "iching",
  "baralho_cigano",
  "buzios",
];

function getTodayDateBR(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

async function authenticateRequest(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return null;
  }
  const idToken = authHeader.slice("Bearer ".length).trim();
  if (!idToken) return null;
  const adminAuth = await getAdminAuth();
  return adminAuth.verifyIdToken(idToken);
}

function resolveQuotaState(userDoc: UserDocument, isMaster: boolean, isPremium: boolean) {
  const today = getTodayDateBR();
  const rawQuotas = userDoc.quotas ?? {
    lastResetDate: today,
    oraclesUsedToday: 0,
    streakDays: 0,
  };
  const needsReset = rawQuotas.lastResetDate !== today;
  const usedToday = needsReset ? 0 : Number(rawQuotas.oraclesUsedToday ?? 0);
  const dailyLimit = isMaster
    ? null
    : isPremium
      ? PREMIUM_DAILY_LIMIT
      : FREE_DAILY_LIMIT;
  const remaining =
    dailyLimit === null ? null : Math.max(0, dailyLimit - usedToday);

  return {
    today,
    needsReset,
    usedToday,
    dailyLimit,
    remaining,
    streakDays: Number(rawQuotas.streakDays ?? 0),
  };
}

export async function GET(request: NextRequest) {
  try {
    const decoded = await authenticateRequest(request);
    if (!decoded) {
      return NextResponse.json(
        { ok: false, error: "Token de autenticação ausente ou inválido." },
        { status: 401 }
      );
    }

    const uid = decoded.uid;
    const email = decoded.email ?? "";
    const adminDb = await getAdminDb();
    const userRef = adminDb.collection("users").doc(uid);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return NextResponse.json(
        { ok: false, error: "Perfil de usuário não encontrado." },
        { status: 404 }
      );
    }

    const userDoc = userSnap.data() as UserDocument;
    const isMaster = isMasterEmail(email) || userDoc.role === "master";
    const isPremium = isMaster || isPremiumOrMaster(userDoc);
    const quota = resolveQuotaState(userDoc, isMaster, isPremium);

    if (quota.needsReset) {
      await userRef.update({
        "quotas.lastResetDate": quota.today,
        "quotas.oraclesUsedToday": 0,
      });
    }

    const readingsSnap = await userRef
      .collection("oracle_readings")
      .orderBy("createdAt", "desc")
      .limit(15)
      .get();

    const readings: OracleReading[] = readingsSnap.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<OracleReading, "id">),
    }));

    return NextResponse.json(
      {
        ok: true,
        quota: {
          usedToday: quota.usedToday,
          dailyLimit: quota.dailyLimit,
          remaining: quota.remaining,
          lastResetDate: quota.today,
        },
        readings,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro em GET /api/oracles/cast:", error);
    return NextResponse.json(
      { ok: false, error: "Falha ao carregar histórico de oráculos." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const decoded = await authenticateRequest(request);
    if (!decoded) {
      return NextResponse.json(
        { ok: false, error: "Token de autenticação ausente ou inválido." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      system?: OracleSystem;
      spreadType?: OracleSpreadType;
      question?: string;
    };

    const system = body.system;
    const spreadType: OracleSpreadType =
      body.spreadType === "complete" ? "complete" : "simple";
    const question = typeof body.question === "string" ? body.question.trim() : "";

    if (!system || !ALLOWED_SYSTEMS.includes(system)) {
      return NextResponse.json(
        { ok: false, error: "Sistema oracular inválido." },
        { status: 400 }
      );
    }

    if (question.length < 3 || question.length > 400) {
      return NextResponse.json(
        {
          ok: false,
          error: "Escreva uma pergunta objetiva entre 3 e 400 caracteres.",
        },
        { status: 400 }
      );
    }

    const uid = decoded.uid;
    const email = decoded.email ?? "";
    const adminDb = await getAdminDb();
    const userRef = adminDb.collection("users").doc(uid);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return NextResponse.json(
        { ok: false, error: "Perfil de usuário não encontrado." },
        { status: 404 }
      );
    }

    const userDoc = userSnap.data() as UserDocument;
    const isMaster = isMasterEmail(email) || userDoc.role === "master";
    const isPremium = isMaster || isPremiumOrMaster(userDoc);

    if (!isPremium && spreadType === "complete") {
      return NextResponse.json(
        {
          ok: false,
          error:
            "A tiragem completa é exclusiva para assinantes Premium e Master.",
        },
        { status: 403 }
      );
    }

    const quota = resolveQuotaState(userDoc, isMaster, isPremium);
    if (isMaster && quota.usedToday >= MASTER_SILENT_DAILY_LIMIT) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Você atingiu o teto diário de uso justo (25 consultas oraculares hoje) para proteção da cota do oráculo. O contador reinicia automaticamente amanhã.",
        },
        { status: 429 }
      );
    }

    if (
      !isMaster &&
      quota.dailyLimit !== null &&
      quota.usedToday >= quota.dailyLimit
    ) {
      return NextResponse.json(
        {
          ok: false,
          error:
            isPremium
              ? "Você atingiu o limite diário de 20 consultas oraculares."
              : "Você atingiu o limite gratuito de 1 consulta diária. Faça upgrade para o Premium para até 20 consultas por dia.",
        },
        { status: 429 }
      );
    }

    // 1. Sorteio criptográfico real no servidor
    const { castData, drawnSymbols } = castOracle(system, spreadType);

    // 2. Síntese objetiva via Gemini 3.5 Flash Lite (Zero Placebo)
    const interpretation = await interpretOracleCast({
      question,
      castData,
    });

    const createdAt = new Date().toISOString();
    const readingPayload: Omit<OracleReading, "id"> = {
      system,
      spreadType,
      question,
      drawnSymbols,
      castData,
      interpretation,
      notes: "",
      createdAt,
    };

    const readingRef = userRef.collection("oracle_readings").doc();
    const nextUsed = quota.usedToday + 1;

    const batch = adminDb.batch();
    batch.set(readingRef, readingPayload);
    batch.update(userRef, {
      "quotas.lastResetDate": quota.today,
      "quotas.oraclesUsedToday": nextUsed,
      updatedAt: createdAt,
    });
    await batch.commit();

    const reading: OracleReading = {
      id: readingRef.id,
      ...readingPayload,
    };

    return NextResponse.json(
      {
        ok: true,
        reading,
        quota: {
          usedToday: nextUsed,
          dailyLimit: quota.dailyLimit,
          remaining:
            quota.dailyLimit === null
              ? null
              : Math.max(0, quota.dailyLimit - nextUsed),
          lastResetDate: quota.today,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro em POST /api/oracles/cast:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Falha ao realizar consulta oracular.",
      },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const decoded = await authenticateRequest(request);
    if (!decoded) {
      return NextResponse.json(
        { ok: false, error: "Token de autenticação ausente ou inválido." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      readingId?: string;
      notes?: string;
    };

    const readingId =
      typeof body.readingId === "string" ? body.readingId.trim() : "";
    const notes = typeof body.notes === "string" ? body.notes.slice(0, 2000) : "";

    if (!readingId) {
      return NextResponse.json(
        { ok: false, error: "ID da leitura é obrigatório." },
        { status: 400 }
      );
    }

    const readingRef = (await getAdminDb())
      .collection("users")
      .doc(decoded.uid)
      .collection("oracle_readings")
      .doc(readingId);

    const snap = await readingRef.get();
    if (!snap.exists) {
      return NextResponse.json(
        { ok: false, error: "Leitura não encontrada." },
        { status: 404 }
      );
    }

    await readingRef.update({ notes });

    return NextResponse.json({ ok: true, readingId, notes }, { status: 200 });
  } catch (error) {
    console.error("Erro em PATCH /api/oracles/cast:", error);
    return NextResponse.json(
      { ok: false, error: "Falha ao salvar anotações pessoais." },
      { status: 500 }
    );
  }
}
