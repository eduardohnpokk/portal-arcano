import {
  MercadoPagoConfig,
  Payment,
  PreApproval,
  Preference,
} from "mercadopago";

let cachedConfig: MercadoPagoConfig | null = null;

export function isMercadoPagoConfigured(): boolean {
  return Boolean(process.env.MERCADO_PAGO_ACCESS_TOKEN?.trim());
}

export function getMercadoPagoConfig(): MercadoPagoConfig {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN?.trim();

  if (!accessToken) {
    throw new Error(
      "MERCADO_PAGO_ACCESS_TOKEN não configurado no ambiente do servidor."
    );
  }

  if (!cachedConfig || cachedConfig.accessToken !== accessToken) {
    cachedConfig = new MercadoPagoConfig({
      accessToken,
      options: {
        timeout: 10000,
      },
    });
  }

  return cachedConfig;
}

export function getPreferenceClient(): Preference {
  return new Preference(getMercadoPagoConfig());
}

export function getPreApprovalClient(): PreApproval {
  return new PreApproval(getMercadoPagoConfig());
}

export function getPaymentClient(): Payment {
  return new Payment(getMercadoPagoConfig());
}

export { MercadoPagoConfig, Preference, PreApproval, Payment };
