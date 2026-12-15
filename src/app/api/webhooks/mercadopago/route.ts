import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { isMasterEmail } from "@/lib/auth/master";
import {
  getPaymentClient,
  getPreApprovalClient,
  isMercadoPagoConfigured,
} from "@/lib/mercadopago/client";
import type {
  PaymentLog,
  SubscriptionStatus,
  SubscriptionTier,
  UserDocument,
  UserSubscription,
} from "@/types";

const GRACE_PERIOD_DAYS = 3;

interface WebhookPayload {
  id?: string | number;
  type?: string;
  topic?: string;
  action?: string;
  data?: {
    id?: string | number;
  };
  [key: string]: unknown;
}

function addDaysIso(baseDate: Date, days: number): string {
  const result = new Date(baseDate.getTime());
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString();
}

function parseSignatureHeader(headerValue: string): {
  ts: string | null;
  v1: string | null;
} {
  let ts: string | null = null;
  let v1: string | null = null;

  for (const part of headerValue.split(",")) {
    const [rawKey, ...rawRest] = part.split("=");
    const key = rawKey?.trim();
    const value = rawRest.join("=").trim();
    if (key === "ts" && value) ts = value;
    if (key === "v1" && value) v1 = value;
  }

  return { ts, v1 };
}

function verifyMercadoPagoSignature(params: {
  request: NextRequest;
  secret: string;
  dataId: string;
}): boolean {
  const xSignature = params.request.headers.get("x-signature");
  if (!xSignature) {
    return false;
  }

  const { ts, v1 } = parseSignatureHeader(xSignature);
  if (!ts || !v1) {
    return false;
  }

  const xRequestId = params.request.headers.get("x-request-id") ?? "";
  const manifestParts: string[] = [];

  if (params.dataId) {
    manifestParts.push(`id:${params.dataId.toLowerCase()};`);
  }
  if (xRequestId) {
    manifestParts.push(`request-id:${xRequestId};`);
  }
  manifestParts.push(`ts:${ts};`);

  const manifest = manifestParts.join("");
  const expectedHex = crypto
    .createHmac("sha256", params.secret)
    .update(manifest)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const receivedBuf = Buffer.from(v1.toLowerCase(), "utf8");

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

function computeGracePeriodUntil(existingValidUntil?: string | null): string {
  const now = new Date();
  const graceDate = new Date(
    now.getTime() + GRACE_PERIOD_DAYS * 24 * 60 * 60 * 1000
  );

  if (existingValidUntil) {
    const existing = new Date(existingValidUntil);
    if (!Number.isNaN(existing.getTime()) && existing > graceDate) {
      return existing.toISOString();
    }
  }

  return graceDate.toISOString();
}

function resolveDurationDays(
  planType?: unknown,
  frequency?: number,
  frequencyType?: string
): number {
  if (planType === "annual") return 365;
  if (frequencyType === "months" && typeof frequency === "number") {
    return frequency >= 12 ? 365 : frequency * 30;
  }
  return 30;
}

export async function POST(request: NextRequest) {
  let rawBody: WebhookPayload = {};
  try {
    rawBody = (await request.json()) as WebhookPayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Payload JSON inválido." },
      { status: 400 }
    );
  }

  const queryDataId =
    request.nextUrl.searchParams.get("data.id") ??
    request.nextUrl.searchParams.get("id") ??
    "";
  const bodyDataId = rawBody.data?.id ? String(rawBody.data.id) : "";
  const resourceId = queryDataId || bodyDataId;

  const eventType = String(
    rawBody.type ??
      rawBody.topic ??
      request.nextUrl.searchParams.get("type") ??
      request.nextUrl.searchParams.get("topic") ??
      "unknown"
  );

  const webhookSecret = process.env.MERCADO_PAGO_WEBHOOK_SECRET?.trim();
  if (webhookSecret) {
    const isValid = verifyMercadoPagoSignature({
      request,
      secret: webhookSecret,
      dataId: resourceId,
    });

    if (!isValid) {
      return NextResponse.json(
        { ok: false, error: "Assinatura HMAC-SHA256 do webhook inválida." },
        { status: 401 }
      );
    }
  }

  const adminDb = await getAdminDb();
  const rawEventId = String(
    rawBody.id ??
      request.headers.get("x-request-id") ??
      `${eventType}_${resourceId || "none"}_${Date.now()}`
  ).replace(/[/\\#?[\]]/g, "_");

  if (!resourceId) {
    const logEntry: PaymentLog = {
      eventId: rawEventId,
      userId: null,
      type: eventType,
      status: "ignored_no_resource_id",
      rawPayload: rawBody,
      processedAt: new Date().toISOString(),
    };
    await adminDb.collection("payments_log").doc(rawEventId).set(logEntry);
    return NextResponse.json({ ok: true, ignored: true }, { status: 200 });
  }

  if (!isMercadoPagoConfigured()) {
    const logEntry: PaymentLog = {
      eventId: rawEventId,
      userId: null,
      type: eventType,
      status: "mp_not_configured",
      rawPayload: rawBody,
      processedAt: new Date().toISOString(),
    };
    await adminDb.collection("payments_log").doc(rawEventId).set(logEntry);
    return NextResponse.json(
      { ok: false, error: "MERCADO_PAGO_ACCESS_TOKEN não configurado." },
      { status: 503 }
    );
  }

  try {
    let targetUid: string | null = null;
    let officialStatus = "unknown";
    let nextTier: SubscriptionTier | null = null;
    let nextSubStatus: SubscriptionStatus | null = null;
    let nextValidUntil: string | null = null;
    let nextMpSubscriptionId: string | null = null;
    let applyGracePeriod = false;

    const normalizedType = eventType.toLowerCase();

    if (
      normalizedType === "payment" ||
      normalizedType === "subscription_authorized_payment"
    ) {
      const payment = await getPaymentClient().get({ id: resourceId });
      officialStatus = String(payment.status ?? "unknown");

      const metadata = (payment.metadata ?? {}) as Record<string, unknown>;
      targetUid =
        (typeof payment.external_reference === "string" &&
          payment.external_reference.trim()) ||
        (typeof metadata.uid === "string" && metadata.uid.trim()) ||
        null;

      const planType = metadata.planType ?? metadata.plan_type;
      const durationDays = resolveDurationDays(planType);

      if (officialStatus === "approved") {
        nextTier = "premium";
        nextSubStatus = "active";
        nextValidUntil = addDaysIso(new Date(), durationDays);
      } else if (
        officialStatus === "rejected" ||
        officialStatus === "cancelled" ||
        officialStatus === "charged_back" ||
        officialStatus === "refunded"
      ) {
        // Pagamento recusado, cancelado ou estornado rebaixa imediatamente para o plano gratuito
        nextTier = "free";
        nextSubStatus = "canceled";
        nextValidUntil = new Date().toISOString();
      }
    } else if (
      normalizedType === "subscription_preapproval" ||
      normalizedType === "preapproval"
    ) {
      const preApproval = await getPreApprovalClient().get({ id: resourceId });
      officialStatus = String(preApproval.status ?? "unknown");

      const preApprovalAny = preApproval as unknown as {
        metadata?: Record<string, unknown>;
      };
      const metadata = preApprovalAny.metadata ?? {};

      targetUid =
        (typeof preApproval.external_reference === "string" &&
          preApproval.external_reference.trim()) ||
        (typeof metadata.uid === "string" && metadata.uid.trim()) ||
        null;

      nextMpSubscriptionId = preApproval.id ? String(preApproval.id) : resourceId;

      if (officialStatus === "authorized") {
        nextTier = "premium";
        nextSubStatus = "active";
        const durationDays = resolveDurationDays(
          metadata.planType,
          preApproval.auto_recurring?.frequency,
          preApproval.auto_recurring?.frequency_type
        );
        nextValidUntil =
          preApproval.next_payment_date ?? addDaysIso(new Date(), durationDays);
      } else if (officialStatus === "paused" || officialStatus === "cancelled") {
        // Assinatura pausada ou cancelada no Mercado Pago retorna o plano para free
        nextTier = "free";
        nextSubStatus = "canceled";
        nextValidUntil = new Date().toISOString();
      }
    }

    // Grava o evento bruto + status oficial na coleção de auditoria payments_log/{eventId}
    const logEntry: PaymentLog = {
      eventId: rawEventId,
      userId: targetUid,
      type: eventType,
      status: officialStatus,
      rawPayload: rawBody,
      processedAt: new Date().toISOString(),
    };
    await adminDb.collection("payments_log").doc(rawEventId).set(logEntry);

    if (!targetUid || !nextTier || !nextSubStatus) {
      return NextResponse.json(
        {
          ok: true,
          logged: true,
          updated: false,
          status: officialStatus,
        },
        { status: 200 }
      );
    }

    const userRef = adminDb.collection("users").doc(targetUid);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return NextResponse.json(
        {
          ok: true,
          logged: true,
          updated: false,
          reason: "user_not_found",
        },
        { status: 200 }
      );
    }

    const userDoc = userSnap.data() as UserDocument;
    const isMaster =
      userDoc.role === "master" || isMasterEmail(userDoc.email);

    // Regra inviolável: nunca rebaixar ou alterar usuários Master
    if (isMaster) {
      return NextResponse.json(
        {
          ok: true,
          logged: true,
          updated: false,
          skippedMaster: true,
        },
        { status: 200 }
      );
    }

    const currentSub = userDoc.subscription;
    const resolvedValidUntil = applyGracePeriod
      ? computeGracePeriodUntil(currentSub?.validUntil)
      : nextValidUntil ?? currentSub?.validUntil ?? null;

    const updatedSubscription: UserSubscription = {
      tier: nextTier,
      status: nextSubStatus,
      mpSubscriptionId:
        nextMpSubscriptionId ?? currentSub?.mpSubscriptionId ?? null,
      validUntil: resolvedValidUntil,
    };

    await userRef.update({
      subscription: updatedSubscription,
      updatedAt: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        ok: true,
        logged: true,
        updated: true,
        uid: targetUid,
        subscription: updatedSubscription,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro em /api/webhooks/mercadopago:", error);
    return NextResponse.json(
      { ok: false, error: "Erro ao processar webhook do Mercado Pago." },
      { status: 500 }
    );
  }
}
