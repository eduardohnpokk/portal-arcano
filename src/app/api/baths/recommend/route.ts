import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { isMasterEmail, isPremiumOrMaster } from "@/lib/auth/master";
import {
  CATALOG_HERBS_SEED,
  ensureWellnessCatalogsSeeded,
} from "@/lib/seeds/wellness.seed";
import { buildBathPrescription, filterSafeHerbs } from "@/engines/baths.engine";
import type { BathIntention, CatalogHerb, UserDocument } from "@/types";

const VALID_INTENTIONS: BathIntention[] = [
  "equilibrio",
  "descarrego",
  "prosperidade",
  "amor",
  "clareza",
  "sono",
];

async function handleRecommend(
  request: NextRequest,
  body?: {
    intent?: string;
    pantryHerbIds?: string[];
    includeThreeDayCycle?: boolean;
  }
) {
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

    const herbsSnap = await adminDb.collection("catalog_herbs").get();
    const catalog: CatalogHerb[] = herbsSnap.empty
      ? CATALOG_HERBS_SEED
      : herbsSnap.docs.map((d) => ({ id: d.id, ...d.data() }) as CatalogHerb);

    const searchParams = request.nextUrl.searchParams;
    const rawIntent = body?.intent ?? searchParams.get("intent") ?? undefined;
    const requestedIntent = VALID_INTENTIONS.includes(rawIntent as BathIntention)
      ? (rawIntent as BathIntention)
      : undefined;

    const pantryHerbIds = Array.isArray(body?.pantryHerbIds)
      ? body.pantryHerbIds.filter((id): id is string => typeof id === "string")
      : undefined;

    const includeThreeDayCycle =
      typeof body?.includeThreeDayCycle === "boolean"
        ? body.includeThreeDayCycle
        : searchParams.get("cycle") === "true";

    const latitude =
      typeof userDoc.profile?.latitude === "number"
        ? userDoc.profile.latitude
        : -23.5505;
    const timezone = userDoc.profile?.timezone || "America/Sao_Paulo";

    const prescription = buildBathPrescription({
      catalog,
      healthFlags: userDoc.profile?.healthFlags,
      tier,
      requestedIntent,
      pantryHerbIds,
      includeThreeDayCycle,
      latitude,
      timezone,
    });

    const { safeHerbs } = filterSafeHerbs(catalog, userDoc.profile?.healthFlags);

    return NextResponse.json(
      {
        ok: true,
        tier,
        isPremium,
        prescription,
        availableSafeHerbs: safeHerbs.map((h) => ({
          id: h.id,
          name: h.name,
          scientificName: h.scientificName,
          temperature: h.temperature,
          extractionMethod: h.extractionMethod,
          element: h.element,
          intentions: h.intentions,
        })),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro em /api/baths/recommend:", error);
    return NextResponse.json(
      { ok: false, error: "Falha ao gerar prescrição botânica de banho." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return handleRecommend(request);
}

export async function POST(request: NextRequest) {
  let body: {
    intent?: string;
    pantryHerbIds?: string[];
    includeThreeDayCycle?: boolean;
  } = {};

  try {
    body = await request.json();
  } catch {
    body = {};
  }

  return handleRecommend(request, body);
}
