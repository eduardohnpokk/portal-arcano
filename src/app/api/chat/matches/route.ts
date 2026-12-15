import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { isMasterEmail, isPremiumOrMaster } from "@/lib/auth/master";
import { calculateSynastryScore } from "@/engines/synastry.engine";
import { calculateIndividualArcana } from "@/engines/arcanos.engine";
import type {
  ChatMatch,
  ChatParticipantSummary,
  GenderIdentity,
  InterestedInOption,
  UserDocument,
} from "@/types";

function acceptsGender(
  interestedIn: InterestedInOption | undefined,
  targetGender: GenderIdentity | undefined
): boolean {
  if (!interestedIn || !targetGender) return false;
  if (interestedIn === "nenhum") return false;
  if (interestedIn === "todos") return true;
  return interestedIn === targetGender;
}

function buildParticipantSummary(
  uid: string,
  userDoc: UserDocument
): ChatParticipantSummary {
  const personalArcana = userDoc.computed_core?.personalArcana;
  const fallbackArcana =
    !personalArcana && userDoc.profile?.birthDate
      ? calculateIndividualArcana(userDoc.profile.birthDate)
      : null;

  return {
    uid,
    displayName: userDoc.profile?.displayName || "Viajante Arcano",
    gender: userDoc.profile?.gender ?? "prefiro_nao_informar",
    chatIntent: userDoc.profile?.chatIntent ?? "amizade_espiritual",
    sunSign: userDoc.computed_core?.natalChart?.sunSign ?? null,
    moonSign: userDoc.computed_core?.natalChart?.moonSign ?? null,
    ascendantSign: userDoc.computed_core?.natalChart?.ascendantSign ?? null,
    personalArcanaNumber:
      personalArcana?.birthArcana ?? fallbackArcana?.number ?? null,
    personalArcanaName:
      personalArcana?.birthArcanaName ?? fallbackArcana?.name ?? null,
    lifePath:
      userDoc.computed_core?.numerology?.cabalistic?.destiny ??
      userDoc.computed_core?.numerology?.lifePath ??
      null,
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

    const rawUser = userSnap.data() as UserDocument;
    const currentUser: UserDocument = { ...rawUser, uid };
    const isMaster = isMasterEmail(email) || currentUser.role === "master";
    const isPremium = isMaster || isPremiumOrMaster(currentUser);
    const tier: "master" | "premium" | "free" = isMaster
      ? "master"
      : isPremium
        ? "premium"
        : "free";

    const existingSnap = await adminDb
      .collection("matches")
      .where("participants", "array-contains", uid)
      .get();

    const matchesMap = new Map<string, ChatMatch>();
    for (const docSnap of existingSnap.docs) {
      const data = docSnap.data() as ChatMatch;
      matchesMap.set(docSnap.id, {
        ...data,
        id: docSnap.id,
      });
    }

    const discoverable = Boolean(currentUser.profile?.discoverableInChat);
    const myInterestedIn = currentUser.profile?.interestedIn;
    const myChatIntent = currentUser.profile?.chatIntent;

    if (
      discoverable &&
      myInterestedIn &&
      myInterestedIn !== "nenhum" &&
      myChatIntent &&
      currentUser.profile?.birthDate
    ) {
      const candidatesSnap = await adminDb
        .collection("users")
        .where("profile.discoverableInChat", "==", true)
        .limit(100)
        .get();

      const nowIso = new Date().toISOString();
      const writes: Promise<unknown>[] = [];

      for (const candidateDoc of candidatesSnap.docs) {
        const candidateUid = candidateDoc.id;
        if (candidateUid === uid) continue;

        const candidateData = {
          ...(candidateDoc.data() as UserDocument),
          uid: candidateUid,
        };

        if (!candidateData.profile?.birthDate) continue;

        const mutualInterest =
          acceptsGender(myInterestedIn, candidateData.profile.gender) &&
          acceptsGender(
            candidateData.profile.interestedIn,
            currentUser.profile.gender
          );

        if (!mutualInterest) continue;
        if (candidateData.profile.chatIntent !== myChatIntent) continue;

        const pair = [uid, candidateUid].sort() as [string, string];
        const matchId = `${pair[0]}_${pair[1]}`;

        if (matchesMap.has(matchId)) continue;

        try {
          const synastry = calculateSynastryScore(currentUser, candidateData);
          const newMatch: ChatMatch = {
            participants: pair,
            compatibilityScore: synastry.compatibilityScore,
            sharedThemes: synastry.sharedThemes,
            breakdown: synastry.breakdown,
            icebreakers: synastry.icebreakers,
            chatIntent: myChatIntent,
            participantProfiles: {
              [uid]: buildParticipantSummary(uid, currentUser),
              [candidateUid]: buildParticipantSummary(candidateUid, candidateData),
            },
            lastMessagePreview: null,
            lastMessageAt: null,
            createdAt: nowIso,
            updatedAt: nowIso,
          };

          matchesMap.set(matchId, { ...newMatch, id: matchId });
          writes.push(adminDb.collection("matches").doc(matchId).set(newMatch));
        } catch (candidateErr) {
          console.warn(
            `Ignorando candidato ${candidateUid} por erro no cálculo de sinastria:`,
            candidateErr
          );
        }
      }

      if (writes.length > 0) {
        await Promise.allSettled(writes);
      }
    }

    const matches = Array.from(matchesMap.values()).sort((a, b) => {
      if (a.lastMessageAt && b.lastMessageAt) {
        return b.lastMessageAt.localeCompare(a.lastMessageAt);
      }
      if (a.lastMessageAt) return -1;
      if (b.lastMessageAt) return 1;
      return b.compatibilityScore - a.compatibilityScore;
    });

    return NextResponse.json({
      ok: true,
      tier,
      isPremium,
      discoverableInChat: discoverable,
      chatIntent: myChatIntent ?? null,
      matches,
    });
  } catch (err) {
    console.error("Erro em GET /api/chat/matches:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Erro ao buscar conexões de sinastria.",
      },
      { status: 500 }
    );
  }
}
