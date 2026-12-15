import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { isMasterEmail, isPremiumOrMaster } from "@/lib/auth/master";
import {
  containsRestrictedContactInfo,
  inspectRestrictedContactInfo,
} from "@/engines/synastry.engine";
import type { ChatMatch, ChatMessage, UserDocument } from "@/types";

export async function POST(request: NextRequest) {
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

    const body = (await request.json().catch(() => null)) as {
      matchId?: unknown;
      text?: unknown;
      isIcebreaker?: unknown;
    } | null;

    const matchId =
      typeof body?.matchId === "string" ? body.matchId.trim() : "";
    const rawText = typeof body?.text === "string" ? body.text : "";
    const trimmedText = rawText.trim();
    const isIcebreaker = Boolean(body?.isIcebreaker);

    if (!matchId) {
      return NextResponse.json(
        { ok: false, error: "Identificador da conexão (matchId) é obrigatório." },
        { status: 400 }
      );
    }

    if (!trimmedText) {
      return NextResponse.json(
        { ok: false, error: "Escreva uma mensagem antes de enviar." },
        { status: 400 }
      );
    }

    if (trimmedText.length > 1200) {
      return NextResponse.json(
        {
          ok: false,
          error: "A mensagem excede o limite máximo de 1200 caracteres.",
        },
        { status: 400 }
      );
    }

    const [matchSnap, userSnap] = await Promise.all([
      adminDb.collection("matches").doc(matchId).get(),
      adminDb.collection("users").doc(uid).get(),
    ]);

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
        {
          ok: false,
          error: "Você não tem permissão para enviar mensagens nesta conexão.",
        },
        { status: 403 }
      );
    }

    if (!userSnap.exists) {
      return NextResponse.json(
        { ok: false, error: "Perfil de usuário não encontrado." },
        { status: 404 }
      );
    }

    const userDoc = { ...(userSnap.data() as UserDocument), uid, email };
    const isMaster = isMasterEmail(email) || userDoc.role === "master";
    const canSendExternalContacts = isMaster || isPremiumOrMaster(userDoc);

    if (!canSendExternalContacts && containsRestrictedContactInfo(trimmedText)) {
      const inspection = inspectRestrictedContactInfo(trimmedText);
      return NextResponse.json(
        {
          ok: false,
          blockedByDlp: true,
          category: inspection.category ?? "contact",
          error:
            inspection.reason ??
            "No plano gratuito não é permitido enviar telefones (mesmo por extenso), e-mails, @ de redes sociais ou links. Assine o Premium para liberar contatos externos!",
        },
        { status: 403 }
      );
    }

    const nowIso = new Date().toISOString();
    const messagePayload: Omit<ChatMessage, "id"> = {
      senderId: uid,
      text: trimmedText,
      createdAt: nowIso,
      ...(isIcebreaker ? { isIcebreaker: true } : {}),
    };

    const matchRef = adminDb.collection("matches").doc(matchId);
    const msgRef = await matchRef.collection("messages").add(messagePayload);

    await matchRef.update({
      lastMessageAt: nowIso,
      lastMessagePreview: trimmedText.slice(0, 120),
      updatedAt: nowIso,
    });

    return NextResponse.json({
      ok: true,
      message: {
        id: msgRef.id,
        ...messagePayload,
      },
    });
  } catch (err) {
    console.error("Erro em POST /api/chat/send:", err);
    return NextResponse.json(
      {
        ok: false,
        error:
          err instanceof Error ? err.message : "Erro ao enviar mensagem.",
      },
      { status: 500 }
    );
  }
}
