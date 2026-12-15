import type { App } from "firebase-admin/app";
import type { Firestore } from "firebase-admin/firestore";
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";

const FIREBASE_JWKS = createRemoteJWKSet(
  new URL(
    "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"
  )
);

export interface DecodedFirebaseIdToken extends JWTPayload {
  uid: string;
  sub: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  picture?: string;
  user_id?: string;
  auth_time?: number;
  firebase?: {
    identities?: Record<string, unknown>;
    sign_in_provider?: string;
    [key: string]: unknown;
  };
}

let cachedApp: App | null = null;
let cachedAppPromise: Promise<App> | null = null;
let cachedDb: Firestore | null = null;

function sanitizePrivateKey(rawKey?: string): string | undefined {
  if (!rawKey) return undefined;
  return rawKey.trim().replace(/^["']|["']$/g, "").replace(/\\n/g, "\n");
}

export async function getAdminApp(): Promise<App> {
  if (cachedApp) {
    return cachedApp;
  }

  if (!cachedAppPromise) {
    cachedAppPromise = (async () => {
      const { initializeApp, getApps, getApp, cert } = await import(
        "firebase-admin/app"
      );

      if (getApps().length > 0) {
        cachedApp = getApp();
        return cachedApp;
      }

      const projectId = process.env.FIREBASE_PROJECT_ID;
      const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
      const privateKey = sanitizePrivateKey(process.env.FIREBASE_PRIVATE_KEY);

      if (!projectId || !clientEmail || !privateKey) {
        throw new Error(
          "Credenciais do Firebase Admin SDK ausentes. Verifique FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL e FIREBASE_PRIVATE_KEY."
        );
      }

      cachedApp = initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });

      return cachedApp;
    })();
  }

  try {
    return await cachedAppPromise;
  } catch (err) {
    cachedAppPromise = null;
    throw err;
  }
}

export async function verifyFirebaseIdToken(
  idToken: string
): Promise<DecodedFirebaseIdToken> {
  const token = idToken.trim();
  if (!token) {
    throw new Error("Token de autenticação ausente.");
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (!projectId) {
    throw new Error(
      "FIREBASE_PROJECT_ID ou NEXT_PUBLIC_FIREBASE_PROJECT_ID não configurado."
    );
  }

  const { payload } = await jwtVerify(token, FIREBASE_JWKS, {
    issuer: `https://securetoken.google.com/${projectId}`,
    audience: projectId,
  });

  if (typeof payload.sub !== "string" || !payload.sub) {
    throw new Error("Token inválido: claim 'sub' ausente.");
  }

  return {
    ...payload,
    sub: payload.sub,
    uid: payload.sub,
    email: typeof payload.email === "string" ? payload.email : undefined,
  };
}

export async function getAdminDb(): Promise<Firestore> {
  if (!cachedDb) {
    const [app, { getFirestore }] = await Promise.all([
      getAdminApp(),
      import("firebase-admin/firestore"),
    ]);
    cachedDb = getFirestore(app);
  }
  return cachedDb;
}
