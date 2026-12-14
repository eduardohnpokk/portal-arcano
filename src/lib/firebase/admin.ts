import { createRequire } from "node:module";
import type { App } from "firebase-admin/app";
import type { Auth } from "firebase-admin/auth";
import type { Firestore } from "firebase-admin/firestore";

const require = createRequire(import.meta.url);

let cachedApp: App | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

function sanitizePrivateKey(rawKey?: string): string | undefined {
  if (!rawKey) return undefined;
  return rawKey.trim().replace(/^["']|["']$/g, "").replace(/\\n/g, "\n");
}

function getAdminApp(): App {
  if (cachedApp) {
    return cachedApp;
  }

  const { initializeApp, getApps, getApp, cert } =
    require("firebase-admin/app") as typeof import("firebase-admin/app");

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
}

export function getAdminAuth(): Auth {
  if (!cachedAuth) {
    const { getAuth } =
      require("firebase-admin/auth") as typeof import("firebase-admin/auth");
    cachedAuth = getAuth(getAdminApp());
  }
  return cachedAuth;
}

export function getAdminDb(): Firestore {
  if (!cachedDb) {
    const { getFirestore } =
      require("firebase-admin/firestore") as typeof import("firebase-admin/firestore");
    cachedDb = getFirestore(getAdminApp());
  }
  return cachedDb;
}

function createLazyProxy<T extends object>(resolver: () => T): T {
  return new Proxy({} as T, {
    get(_target, prop, receiver) {
      const instance = resolver();
      const value = Reflect.get(instance, prop, receiver);
      return typeof value === "function" ? value.bind(instance) : value;
    },
  });
}

const adminApp: App = createLazyProxy<App>(getAdminApp);
const adminAuth: Auth = createLazyProxy<Auth>(getAdminAuth);
const adminDb: Firestore = createLazyProxy<Firestore>(getAdminDb);

export { adminApp, adminAuth, adminDb };
