import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { isMasterEmail, isPremiumOrMaster } from "@/lib/auth/master";
import {
  calculateFamilySystemicArcana,
  calculateIndividualArcana,
  getArcanaInfo,
} from "@/engines/arcanos.engine";
import type { FamilyMember, UserDocument } from "@/types";

const MAX_FAMILY_MEMBERS = 5;

interface StoredFamilyMember extends FamilyMember {
  id: string;
}

interface SystemicInteraction {
  memberId: string;
  memberName: string;
  relationship: string;
  interactionArcana: number;
  interactionArcanaName: string;
  interactionKeywords: string[];
  roleSummary: string;
  resonanceScore: number;
}

function buildRoleSummary(
  memberName: string,
  relationship: string,
  memberArcanaName: string,
  memberKeywords: string[],
  houseArcanaName: string
): string {
  const [kw1, kw2] = memberKeywords;
  return `No sistema familiar (${relationship}), ${memberName} atua como canal de ${kw1} e ${kw2} (pulso de ${memberArcanaName}), ajudando a equilibrar o campo regido por ${houseArcanaName}.`;
}

function computeResonanceScore(
  titularArcana: number,
  memberArcana: number,
  houseArcana: number
): number {
  const diffTitular = Math.abs(titularArcana - memberArcana);
  const diffHouse = Math.abs(houseArcana - memberArcana);
  const base = 92 - Math.round((diffTitular + diffHouse) * 1.15);
  return Math.max(62, Math.min(98, base));
}

async function authenticatePremiumUser(request: NextRequest): Promise<
  | {
      ok: true;
      uid: string;
      userDoc: UserDocument;
    }
  | { ok: false; response: NextResponse }
> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Token de autenticação ausente." },
        { status: 401 }
      ),
    };
  }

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
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Usuário não encontrado." },
        { status: 404 }
      ),
    };
  }

  const userDoc = userSnap.data() as UserDocument;
  const hasAccess = isMasterEmail(email) || isPremiumOrMaster(userDoc);
  if (!hasAccess) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          ok: false,
          error:
            "A Dinâmica de Família é exclusiva para assinantes Premium e Master.",
        },
        { status: 403 }
      ),
    };
  }

  if (!userDoc.profile?.birthDate) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "Complete seu perfil natal primeiro." },
        { status: 400 }
      ),
    };
  }

  return { ok: true, uid, userDoc };
}

async function loadFamilyMembers(uid: string): Promise<StoredFamilyMember[]> {
  const adminDb = await getAdminDb();
  const snap = await adminDb
    .collection("users")
    .doc(uid)
    .collection("family_members")
    .orderBy("createdAt", "asc")
    .get();

  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as FamilyMember),
  }));
}

function buildSystemicPayload(
  userDoc: UserDocument,
  dependents: StoredFamilyMember[]
) {
  const titularName =
    userDoc.profile.displayName || userDoc.profile.fullNameBirth;
  const titularBirthDate = userDoc.profile.birthDate;
  const titularArcana = calculateIndividualArcana(titularBirthDate);

  const groupInput = [
    {
      name: titularName,
      birthDate: titularBirthDate,
      relationship: "Titular",
    },
    ...dependents.map((m) => ({
      name: m.name,
      birthDate: m.birthDate,
      relationship: m.relationship,
    })),
  ];

  const systemic = calculateFamilySystemicArcana(groupInput);

  const interactions: SystemicInteraction[] = dependents.map((dep) => {
    const depArcana = calculateIndividualArcana(dep.birthDate);
    const pairArcana = getArcanaInfo(titularArcana.number + depArcana.number);
    const roleSummary =
      dep.systemicSummary ||
      buildRoleSummary(
        dep.name,
        dep.relationship,
        depArcana.name,
        depArcana.keywords,
        systemic.systemicArcanaName
      );
    const resonanceScore =
      dep.resonanceScore ??
      computeResonanceScore(
        titularArcana.number,
        depArcana.number,
        systemic.systemicArcana
      );

    return {
      memberId: dep.id,
      memberName: dep.name,
      relationship: dep.relationship,
      interactionArcana: pairArcana.number,
      interactionArcanaName: pairArcana.name,
      interactionKeywords: pairArcana.keywords,
      roleSummary,
      resonanceScore,
    };
  });

  // Retorna apenas o resumo do papel familiar de cada dependente (sem mapa individual completo)
  const sanitizedDependents = dependents.map((dep) => {
    const interaction = interactions.find((i) => i.memberId === dep.id);
    return {
      id: dep.id,
      name: dep.name,
      relationship: dep.relationship,
      birthDate: dep.birthDate,
      systemicSummary: interaction?.roleSummary ?? dep.systemicSummary,
      resonanceScore: interaction?.resonanceScore ?? dep.resonanceScore,
      createdAt: dep.createdAt,
    };
  });

  return {
    ok: true,
    maxMembers: MAX_FAMILY_MEMBERS,
    count: dependents.length,
    houseArcana: {
      number: systemic.systemicArcana,
      name: systemic.systemicArcanaName,
      keywords: systemic.keywords,
      rawSum: systemic.rawSum,
      calculatedAt: systemic.calculatedAt,
    },
    titular: {
      name: titularName,
      arcanaNumber: titularArcana.number,
      arcanaName: titularArcana.name,
    },
    members: sanitizedDependents,
    interactions,
  };
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json(
      { ok: false, error: "Token de autenticação ausente." },
      { status: 401 }
    );
  }

  try {
    const authResult = await authenticatePremiumUser(request);
    if (!authResult.ok) return authResult.response;

    const dependents = await loadFamilyMembers(authResult.uid);
    return NextResponse.json(
      buildSystemicPayload(authResult.userDoc, dependents),
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro em GET /api/family/analyze:", error);
    return NextResponse.json(
      { ok: false, error: "Falha ao carregar Dinâmica de Família." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authResult = await authenticatePremiumUser(request);
    if (!authResult.ok) return authResult.response;

    const body = (await request.json()) as {
      name?: string;
      relationship?: string;
      birthDate?: string;
    };

    const name = body.name?.trim() ?? "";
    const relationship = body.relationship?.trim() ?? "";
    const birthDate = body.birthDate?.trim() ?? "";

    if (!name || !relationship || !birthDate) {
      return NextResponse.json(
        {
          ok: false,
          error: "Informe nome, parentesco e data de nascimento do membro.",
        },
        { status: 400 }
      );
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) {
      return NextResponse.json(
        {
          ok: false,
          error: "Data de nascimento inválida. Use o formato YYYY-MM-DD.",
        },
        { status: 400 }
      );
    }

    const existing = await loadFamilyMembers(authResult.uid);
    if (existing.length >= MAX_FAMILY_MEMBERS) {
      return NextResponse.json(
        {
          ok: false,
          error: `Limite máximo de ${MAX_FAMILY_MEMBERS} membros familiares atingido.`,
        },
        { status: 400 }
      );
    }

    const titularName =
      authResult.userDoc.profile.displayName ||
      authResult.userDoc.profile.fullNameBirth;
    const titularBirthDate = authResult.userDoc.profile.birthDate;
    const titularArcana = calculateIndividualArcana(titularBirthDate);
    const newMemberArcana = calculateIndividualArcana(birthDate);

    const projectedSystemic = calculateFamilySystemicArcana([
      { name: titularName, birthDate: titularBirthDate, relationship: "Titular" },
      ...existing.map((m) => ({
        name: m.name,
        birthDate: m.birthDate,
        relationship: m.relationship,
      })),
      { name, birthDate, relationship },
    ]);

    const systemicSummary = buildRoleSummary(
      name,
      relationship,
      newMemberArcana.name,
      newMemberArcana.keywords,
      projectedSystemic.systemicArcanaName
    );
    const resonanceScore = computeResonanceScore(
      titularArcana.number,
      newMemberArcana.number,
      projectedSystemic.systemicArcana
    );

    const newRecord: Omit<FamilyMember, "id"> = {
      name,
      relationship,
      birthDate,
      systemicSummary,
      resonanceScore,
      createdAt: new Date().toISOString(),
    };

    const adminDb = await getAdminDb();
    const docRef = await adminDb
      .collection("users")
      .doc(authResult.uid)
      .collection("family_members")
      .add(newRecord);

    const updatedDependents: StoredFamilyMember[] = [
      ...existing,
      { id: docRef.id, ...newRecord },
    ];

    return NextResponse.json(
      buildSystemicPayload(authResult.userDoc, updatedDependents),
      { status: 201 }
    );
  } catch (error) {
    console.error("Erro em POST /api/family/analyze:", error);
    return NextResponse.json(
      { ok: false, error: "Falha ao adicionar membro na Dinâmica de Família." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authResult = await authenticatePremiumUser(request);
    if (!authResult.ok) return authResult.response;

    const urlId = request.nextUrl.searchParams.get("id")?.trim();
    let memberId = urlId ?? "";

    if (!memberId) {
      try {
        const body = (await request.json()) as { id?: string };
        memberId = body.id?.trim() ?? "";
      } catch {
        // Sem body JSON
      }
    }

    if (!memberId) {
      return NextResponse.json(
        { ok: false, error: "ID do membro familiar não informado." },
        { status: 400 }
      );
    }

    const adminDb = await getAdminDb();
    await adminDb
      .collection("users")
      .doc(authResult.uid)
      .collection("family_members")
      .doc(memberId)
      .delete();

    const updatedDependents = await loadFamilyMembers(authResult.uid);
    return NextResponse.json(
      buildSystemicPayload(authResult.userDoc, updatedDependents),
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro em DELETE /api/family/analyze:", error);
    return NextResponse.json(
      { ok: false, error: "Falha ao remover membro familiar." },
      { status: 500 }
    );
  }
}
