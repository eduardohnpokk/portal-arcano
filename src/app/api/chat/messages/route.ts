import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import type { ChatMatch, ChatMessage } from "@/types";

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

    const matchId = request.nextUrl.searchParams.get("matchId")?.trim() ?? "";
    if (!matchId) {
      return NextResponse.json(
        { ok: false, error: "Parâmetro matchId é obrigatório." },
        { status: 400 }
      );
    }

    const matchSnap = await adminDb.collection("matches").doc(matchId).get();
    if (!matchSnap.exists) {
      return NextResponse.json(
        { ok: false, error: "Conexão de sinastria não encontrada." },
        { status: 404 }
      );
    }

    const matchData = matchSnap.data() as ChatMatch;
    if (
      !Array.isArray(matchData.participants) ||
      !matchData.participants.includes(uid)
    ) {
      return NextResponse.json(
        { ok: false, error: "Sem permissão para acessar esta conversa." },
        { status: 403 }
      );
    }

    const messagesSnap = await adminDb
      .collection("matches")
      .doc(matchId)
      .collection("messages")
      .orderBy("createdAt", "asc")
      .limit(200)
      .get();

    const messages: ChatMessage[] = messagesSnap.docs.map((docSnap) => ({
      id: docSnap.id,
      ...(docSnap.data() as Omit<ChatMessage, "id">),
    }));

    return NextResponse.json({
      ok: true,
      messages,
    });
  } catch (err) {
    console.error("Erro em GET /api/chat/messages:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Erro ao carregar histórico da conversa.",
      },
      { status: 500 }
    );
  }
}
