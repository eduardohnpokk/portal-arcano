import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { isMasterEmail, isPremiumOrMaster } from "@/lib/auth/master";
import {
  CATALOG_RITUALS_SEED,
  ensureWellnessCatalogsSeeded,
} from "@/lib/seeds/wellness.seed";
import { buildRitualRecommendation } from "@/engines/rituals.engine";
import type { CatalogRitual, RitualCategory, UserDocument } from "@/types";

const VALID_CATEGORIES: RitualCategory[] = [
  "prosperidade",
  "autoestima",
  "protecao",
];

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

    const [userSnap] = await Promise.all([
      adminDb.collection("users").doc(uid).get(),
      ensureWellnessCatalogsSeeded(),
    ]);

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

    const ritualsSnap = await adminDb.collection("catalog_rituals").get();
    const catalog: CatalogRitual[] = ritualsSnap.empty
      ? CATALOG_RITUALS_SEED
      : ritualsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as CatalogRitual);

    const rawCat = request.nextUrl.searchParams.get("category") ?? undefined;
    const categoryFilter = VALID_CATEGORIES.includes(rawCat as RitualCategory)
      ? (rawCat as RitualCategory)
      : undefined;

    const latitude =
      typeof userDoc.profile?.latitude === "number"
        ? userDoc.profile.latitude
        : -23.5505;
    const longitude =
      typeof userDoc.profile?.longitude === "number"
        ? userDoc.profile.longitude
        : -46.6333;
    const timezone = userDoc.profile?.timezone || "America/Sao_Paulo";

    const recommendation = buildRitualRecommendation({
      catalog,
      tier,
      categoryFilter,
      latitude,
      longitude,
      timezone,
    });

    return NextResponse.json(
      {
        ok: true,
        tier,
        isPremium,
        recommendation,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro em /api/rituals/recommend:", error);
    return NextResponse.json(
      { ok: false, error: "Falha ao calcular janela planetária e rituais." },
      { status: 500 }
    );
  }
}
