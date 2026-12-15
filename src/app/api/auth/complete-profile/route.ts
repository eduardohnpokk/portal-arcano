import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { isMasterEmail } from "@/lib/auth/master";
import {
  calculateNatalChart,
  resolveBirthLocation,
} from "@/engines/astronomy.engine";
import { calculateNumerology } from "@/engines/numerology.engine";
import {
  buildAnnualArcanaRecord,
  calculatePersonalArcana,
} from "@/engines/arcanos.engine";
import type {
  CompleteProfilePayload,
  ComputedCore,
  SubscriptionTier,
  UserDocument,
  UserRole,
} from "@/types";

interface CompleteProfileResponse {
  ok: boolean;
  uid: string;
  role: UserRole;
  subscriptionTier: SubscriptionTier;
  profileLocked: boolean;
  location: {
    latitude: number;
    longitude: number;
    timezone: string;
  };
  computed_core: ComputedCore;
  message: string;
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { ok: false, error: "Token de autenticação ausente." },
        { status: 401 }
      );
    }

    const [adminAuth, adminDb] = await Promise.all([
      getAdminAuth(),
      getAdminDb(),
    ]);
    const idToken = authHeader.slice("Bearer ".length).trim();
    const decoded = await adminAuth.verifyIdToken(idToken);
    const uid = decoded.uid;
    const email = decoded.email ?? "";

    const body = (await request.json()) as Partial<CompleteProfilePayload>;

    if (
      !body.fullNameBirth?.trim() ||
      !body.displayName?.trim() ||
      !body.birthDate ||
      !body.birthCity?.trim() ||
      !body.birthState?.trim() ||
      !body.birthCountry?.trim()
    ) {
      return NextResponse.json(
        { ok: false, error: "Dados natais obrigatórios incompletos." },
        { status: 400 }
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(body.birthDate.trim())) {
      return NextResponse.json(
        { ok: false, error: "Formato de data de nascimento inválido (use YYYY-MM-DD)." },
        { status: 400 }
      );
    }

    const birthTimeUnknown = Boolean(body.birthTimeUnknown);
    const normalizedBirthTime = birthTimeUnknown
      ? null
      : body.birthTime?.trim() ?? null;

    if (!birthTimeUnknown && (!normalizedBirthTime || !/^\d{2}:\d{2}$/.test(normalizedBirthTime))) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Informe a hora de nascimento (HH:mm) ou marque 'Não sei minha hora de nascimento'.",
        },
        { status: 400 }
      );
    }

    const isMaster = isMasterEmail(email);
    const userRef = adminDb.collection("users").doc(uid);
    const existingSnap = await userRef.get();
    const existingData = existingSnap.exists
      ? (existingSnap.data() as Partial<UserDocument>)
      : null;

    if (!isMaster && existingData?.profile?.profileLocked) {
      return NextResponse.json(
        {
          ok: false,
          error: "Perfil natal já travado e não pode ser alterado.",
        },
        { status: 403 }
      );
    }

    const role: UserRole = isMaster ? "master" : "user";
    const subscriptionTier: SubscriptionTier = isMaster
      ? "premium"
      : existingData?.subscription?.tier ?? "free";
    const profileLocked = isMaster ? false : true;

    const fullNameBirth = body.fullNameBirth.trim();
    const displayName = body.displayName.trim();
    const birthDate = body.birthDate.trim();
    const birthCity = body.birthCity.trim();
    const birthState = body.birthState.trim();
    const birthCountry = body.birthCountry.trim();

    // 1. Resolução offline de coordenadas e fuso horário (city-timezones + geo-tz)
    const location = resolveBirthLocation({
      birthCity,
      birthState,
      birthCountry,
      latitude: body.latitude,
      longitude: body.longitude,
      timezone: body.timezone,
    });

    // 2. Motores determinísticos da Fase 2 (Astronomia, Numerologia e Arcanos)
    const now = new Date();
    const currentYear = now.getFullYear();
    const nextYear = currentYear + 1;

    const natalChart = calculateNatalChart({
      birthDate,
      birthTime: normalizedBirthTime,
      birthTimeUnknown,
      latitude: location.latitude,
      longitude: location.longitude,
      timezone: location.timezone,
    });

    const numerology = calculateNumerology(fullNameBirth, birthDate, now);
    const personalArcana = calculatePersonalArcana(birthDate, currentYear);

    const computedCore: ComputedCore = {
      natalChart,
      numerology,
      personalArcana,
    };

    const nowIso = now.toISOString();
    const todayDate = nowIso.slice(0, 10);

    const userDoc: UserDocument = {
      uid,
      email,
      role,
      profile: {
        fullNameBirth,
        displayName,
        birthDate,
        birthTime: normalizedBirthTime,
        birthTimeUnknown,
        birthCity,
        birthState,
        birthCountry,
        latitude: location.latitude,
        longitude: location.longitude,
        timezone: location.timezone,
        gender: body.gender ?? "prefiro_nao_informar",
        interestedIn: body.interestedIn ?? "todos",
        chatIntent: body.chatIntent ?? "amizade_espiritual",
        discoverableInChat: Boolean(body.discoverableInChat),
        healthFlags: {
          pregnant: Boolean(body.healthFlags?.pregnant),
          hypertensive: Boolean(body.healthFlags?.hypertensive),
          allergies: Array.isArray(body.healthFlags?.allergies)
            ? body.healthFlags.allergies
            : [],
        },
        profileLocked,
      },
      subscription: {
        tier: subscriptionTier,
        status: existingData?.subscription?.status ?? "active",
        mpSubscriptionId: existingData?.subscription?.mpSubscriptionId ?? null,
        validUntil: existingData?.subscription?.validUntil ?? null,
      },
      quotas: existingData?.quotas ?? {
        lastResetDate: todayDate,
        oraclesUsedToday: 0,
        streakDays: 0,
      },
      computed_core: computedCore,
      createdAt: existingData?.createdAt ?? nowIso,
      updatedAt: nowIso,
    };

    const currentAnnualArcana = buildAnnualArcanaRecord(birthDate, currentYear);
    const nextAnnualArcana = buildAnnualArcanaRecord(birthDate, nextYear);

    const batch = adminDb.batch();
    batch.set(userRef, userDoc, { merge: true });
    batch.set(
      userRef.collection("annual_arcanas").doc(String(currentYear)),
      currentAnnualArcana,
      { merge: true }
    );
    batch.set(
      userRef.collection("annual_arcanas").doc(String(nextYear)),
      nextAnnualArcana,
      { merge: true }
    );
    await batch.commit();

    const response: CompleteProfileResponse = {
      ok: true,
      uid,
      role,
      subscriptionTier,
      profileLocked,
      location,
      computed_core: computedCore,
      message:
        "Perfil natal salvo e núcleo astrológico, numerológico e arcano calculado com sucesso.",
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error("Erro em /api/auth/complete-profile:", error);
    return NextResponse.json(
      { ok: false, error: "Falha ao processar perfil do usuário." },
      { status: 500 }
    );
  }
}
