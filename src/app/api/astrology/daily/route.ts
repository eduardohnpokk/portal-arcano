import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { isMasterEmail, isPremiumOrMaster } from "@/lib/auth/master";
import {
  calculateDailyTransits,
  calculateNatalChart,
  resolveBirthLocation,
} from "@/engines/astronomy.engine";
import type { NatalChartData, UserDocument } from "@/types";

const FREE_TRANSITS_LIMIT = 6;

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json(
      { ok: false, error: "Token de autenticação ausente." },
      { status: 401 }
    );
  }

  try {
    const [adminAuth, adminDb] = await Promise.all([
      getAdminAuth(),
      getAdminDb(),
    ]);
    const idToken = authHeader.slice("Bearer ".length).trim();
    const decoded = await adminAuth.verifyIdToken(idToken);
    const uid = decoded.uid;
    const email = decoded.email ?? "";

    const userSnap = await adminDb.collection("users").doc(uid).get();
    if (!userSnap.exists) {
      return NextResponse.json(
        { ok: false, error: "Perfil de usuário não encontrado." },
        { status: 404 }
      );
    }

    const userDoc = userSnap.data() as UserDocument;
    const isMaster = isMasterEmail(email) || userDoc.role === "master";
    const isPremium = isMaster || isPremiumOrMaster(userDoc);
    const tier: "master" | "premium" | "free" = isMaster
      ? "master"
      : isPremium
        ? "premium"
        : "free";

    let natalChart: NatalChartData | null =
      userDoc.computed_core?.natalChart ?? null;

    if (!natalChart) {
      if (!userDoc.profile?.birthDate) {
        return NextResponse.json(
          { ok: false, error: "Complete seu perfil natal no onboarding primeiro." },
          { status: 400 }
        );
      }

      const location = resolveBirthLocation({
        birthCity: userDoc.profile.birthCity || "São Paulo",
        birthState: userDoc.profile.birthState || "SP",
        birthCountry: userDoc.profile.birthCountry || "Brasil",
        latitude: userDoc.profile.latitude,
        longitude: userDoc.profile.longitude,
        timezone: userDoc.profile.timezone,
      });

      natalChart = calculateNatalChart({
        birthDate: userDoc.profile.birthDate,
        birthTime: userDoc.profile.birthTime ?? null,
        birthTimeUnknown: Boolean(userDoc.profile.birthTimeUnknown),
        latitude: location.latitude,
        longitude: location.longitude,
        timezone: location.timezone,
      });
    }

    const latitude =
      typeof userDoc.profile?.latitude === "number"
        ? userDoc.profile.latitude
        : -23.5505;

    const now = new Date();
    const fullDaily = calculateDailyTransits(natalChart, now, latitude);
    const totalAspectsCount = fullDaily.aspectsToNatal.length;
    const truncatedForFree =
      !isPremium && totalAspectsCount > FREE_TRANSITS_LIMIT;

    const dailyPayload = isPremium
      ? fullDaily
      : {
          ...fullDaily,
          aspectsToNatal: fullDaily.aspectsToNatal.slice(0, FREE_TRANSITS_LIMIT),
        };

    const natalPayload: NatalChartData = isPremium
      ? natalChart
      : {
          ...natalChart,
          // Free recebe a tríade principal e posições básicas; aspectos natais completos e roda são Premium/Master
          aspects: [],
        };

    return NextResponse.json(
      {
        ok: true,
        tier,
        isPremium,
        daily: dailyPayload,
        natalChart: natalPayload,
        totalAspectsCount,
        truncatedForFree,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro em /api/astrology/daily:", error);
    return NextResponse.json(
      { ok: false, error: "Falha ao calcular efemérides e trânsitos diários." },
      { status: 500 }
    );
  }
}
