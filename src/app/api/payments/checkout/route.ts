import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminDb } from "@/lib/firebase/admin";
import { isMasterEmail } from "@/lib/auth/master";
import {
  getPreApprovalClient,
  getPreferenceClient,
  isMercadoPagoConfigured,
} from "@/lib/mercadopago/client";
import type { UserDocument } from "@/types";

type CheckoutMode = "subscription" | "pix_avulso";
type PlanType = "monthly" | "annual" | "pix_30d";

interface CheckoutRequestBody {
  mode?: CheckoutMode;
  planType?: PlanType;
}

const SUBSCRIPTION_PLANS: Record<
  "monthly" | "annual",
  {
    reason: string;
    frequency: number;
    frequencyType: "months";
    amount: number;
  }
> = {
  monthly: {
    reason: "Portal Arcano Premium — Assinatura Mensal",
    frequency: 1,
    frequencyType: "months",
    amount: 29.9,
  },
  annual: {
    reason: "Portal Arcano Premium — Assinatura Anual",
    frequency: 12,
    frequencyType: "months",
    amount: 287.0,
  },
};

const PIX_30D_PLAN = {
  id: "portal_arcano_pix_30d",
  title: "Portal Arcano Premium — Passe 30 Dias (Pix)",
  description:
    "Acesso completo ao Portal Arcano Premium por 30 dias via pagamento único Pix.",
  amount: 34.9,
};

function resolveAppUrl(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  return request.nextUrl.origin;
}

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
    const tokenEmail = decoded.email ?? "";

    const userSnap = await adminDb.collection("users").doc(uid).get();
    const userDoc = userSnap.exists
      ? (userSnap.data() as UserDocument)
      : undefined;

    const email = tokenEmail || userDoc?.email || "";
    const isMaster = isMasterEmail(email) || userDoc?.role === "master";

    if (isMaster) {
      return NextResponse.json(
        {
          ok: true,
          isMaster: true,
          alreadyActive: true,
          message:
            "Conta Master identificada. Seu acesso vitalício irrestrito já está ativo sem necessidade de cobrança.",
        },
        { status: 200 }
      );
    }

    if (!userSnap.exists) {
      return NextResponse.json(
        { ok: false, error: "Perfil de usuário não encontrado." },
        { status: 404 }
      );
    }

    if (!isMercadoPagoConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Mercado Pago não configurado no servidor. Defina MERCADO_PAGO_ACCESS_TOKEN para habilitar o checkout.",
        },
        { status: 503 }
      );
    }

    let body: CheckoutRequestBody = {};
    try {
      body = (await request.json()) as CheckoutRequestBody;
    } catch {
      return NextResponse.json(
        { ok: false, error: "Corpo da requisição JSON inválido." },
        { status: 400 }
      );
    }

    const mode: CheckoutMode =
      body.mode === "pix_avulso" ? "pix_avulso" : "subscription";
    const appUrl = resolveAppUrl(request);

    if (mode === "pix_avulso") {
      const planType: PlanType = "pix_30d";
      const preference = getPreferenceClient();

      const isLocalhost =
        appUrl.includes("localhost") || appUrl.includes("127.0.0.1");

      const preferenceBody = {
        items: [
          {
            id: PIX_30D_PLAN.id,
            title: PIX_30D_PLAN.title,
            description: PIX_30D_PLAN.description,
            quantity: 1,
            unit_price: PIX_30D_PLAN.amount,
            currency_id: "BRL",
          },
        ],
        payer: email ? { email } : undefined,
        external_reference: uid,
        metadata: {
          uid,
          planType,
          mode: "pix_avulso",
        },
        notification_url: `${appUrl}/api/webhooks/mercadopago`,
        back_urls: {
          success: `${appUrl}/assinatura?checkout=success&mode=pix_avulso`,
          pending: `${appUrl}/assinatura?checkout=pending&mode=pix_avulso`,
          failure: `${appUrl}/assinatura?checkout=failure&mode=pix_avulso`,
        },
        ...(isLocalhost ? {} : { auto_return: "approved" as const }),
        payment_methods: {
          excluded_payment_types: [
            { id: "credit_card" },
            { id: "debit_card" },
            { id: "ticket" },
          ],
        },
      };

      const created = await preference.create({ body: preferenceBody });

      return NextResponse.json(
        {
          ok: true,
          mode: "pix_avulso",
          planType,
          id: created.id ?? null,
          initPoint: created.init_point ?? created.sandbox_init_point ?? null,
        },
        { status: 200 }
      );
    }

    // Modo subscription (PreApproval mensal ou anual)
    const planType: "monthly" | "annual" =
      body.planType === "annual" ? "annual" : "monthly";
    const plan = SUBSCRIPTION_PLANS[planType];

    if (!email) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "E-mail do usuário não encontrado para criar assinatura recorrente.",
        },
        { status: 400 }
      );
    }

    const preApproval = getPreApprovalClient();

    const preApprovalBody = {
      reason: plan.reason,
      external_reference: uid,
      payer_email: email,
      back_url: `${appUrl}/assinatura?checkout=success&mode=subscription&plan=${planType}`,
      auto_recurring: {
        frequency: plan.frequency,
        frequency_type: plan.frequencyType,
        transaction_amount: plan.amount,
        currency_id: "BRL",
      },
      metadata: {
        uid,
        planType,
        mode: "subscription",
      },
    } as Parameters<typeof preApproval.create>[0]["body"];

    const created = await preApproval.create({ body: preApprovalBody });

    return NextResponse.json(
      {
        ok: true,
        mode: "subscription",
        planType,
        id: created.id ?? null,
        status: created.status ?? null,
        initPoint: created.init_point ?? null,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erro em /api/payments/checkout:", error);
    return NextResponse.json(
      {
        ok: false,
        error: "Falha ao criar sessão de checkout no Mercado Pago.",
      },
      { status: 500 }
    );
  }
}
