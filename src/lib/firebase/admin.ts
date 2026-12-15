import type { App } from "firebase-admin/app";
import type { Auth } from "firebase-admin/auth";
import type { Firestore } from "firebase-admin/firestore";

let cachedApp: App | null = null;
let cachedAppPromise: Promise<App> | null = null;
let cachedAuth: Auth | null = null;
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

export async function getAdminAuth(): Promise<Auth> {
  if (!cachedAuth) {
    const [app, { getAuth }] = await Promise.all([
      getAdminApp(),
      import("firebase-admin/auth"),
    ]);
    cachedAuth = getAuth(app);
  }
  return cachedAuth;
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
