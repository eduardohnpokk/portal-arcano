"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase/client";
import {
  isMasterEmail,
  isPremiumOrMaster,
  isSubscriptionActive,
} from "@/lib/auth/master";
import { calculateNumerologyCycles } from "@/engines/numerology.engine";
import type {
  DailyTransitsData,
  NatalChartData,
  NumerologyCycles,
  UserDocument,
} from "@/types";

export type TierBadgeType = "MASTER" | "PREMIUM" | "FREE";

export interface DailyAstrologyPayload {
  ok: boolean;
  tier: "free" | "premium" | "master";
  isPremium: boolean;
  daily: DailyTransitsData;
  natalChart: NatalChartData;
  totalAspectsCount: number;
  truncatedForFree: boolean;
}

interface DashboardContextValue {
  user: User | null;
  userDoc: UserDocument | null;
  loading: boolean;
  isMaster: boolean;
  isPremium: boolean;
  tierBadge: TierBadgeType;
  cycles: NumerologyCycles | null;
  dailyAstrology: DailyAstrologyPayload | null;
  dailyLoading: boolean;
  dailyError: string | null;
  getIdToken: () => Promise<string | null>;
  refreshUserDoc: () => Promise<void>;
  refreshDailyAstrology: () => Promise<void>;
  handleSignOut: () => Promise<void>;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [userDoc, setUserDoc] = useState<UserDocument | null>(null);
  const [loading, setLoading] = useState(true);

  const [dailyAstrology, setDailyAstrology] =
    useState<DailyAstrologyPayload | null>(null);
  const [dailyLoading, setDailyLoading] = useState(false);
  const [dailyError, setDailyError] = useState<string | null>(null);

  const loadUserDocument = useCallback(
    async (firebaseUser: User) => {
      const snap = await getDoc(doc(db, "users", firebaseUser.uid));
      if (!snap.exists()) {
        router.replace("/onboarding");
        return null;
      }

      const raw = snap.data() as UserDocument;
      if (!raw.profile?.birthDate || !raw.profile?.fullNameBirth) {
        router.replace("/onboarding");
        return null;
      }

      const master = isMasterEmail(firebaseUser.email ?? raw.email);
      const activeSub = master ? true : isSubscriptionActive(raw.subscription);
      const normalized: UserDocument = {
        ...raw,
        uid: firebaseUser.uid,
        email: firebaseUser.email ?? raw.email,
        role: master ? "master" : raw.role ?? "user",
        subscription: {
          ...raw.subscription,
          tier: master
            ? "premium"
            : activeSub
              ? "premium"
              : "free",
          status: master
            ? "active"
            : !activeSub && raw.subscription?.tier === "premium"
              ? "canceled"
              : raw.subscription?.status ?? "active",
          mpSubscriptionId: raw.subscription?.mpSubscriptionId ?? null,
          validUntil: raw.subscription?.validUntil ?? null,
        },
        profile: {
          ...raw.profile,
          profileLocked: master ? false : Boolean(raw.profile.profileLocked),
        },
      };

      setUserDoc(normalized);
      return normalized;
    },
    [router]
  );

  const fetchDailyAstrology = useCallback(async (firebaseUser: User) => {
    setDailyLoading(true);
    setDailyError(null);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch("/api/astrology/daily", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const data = (await res.json()) as DailyAstrologyPayload & {
        error?: string;
      };
      if (!res.ok || !data.ok) {
        throw new Error(
          data.error || "Não foi possível carregar os trânsitos diários."
        );
      }
      setDailyAstrology(data);
    } catch (err) {
      setDailyError(
        err instanceof Error
          ? err.message
          : "Erro ao consultar efemérides do dia."
      );
    } finally {
      setDailyLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setUserDoc(null);
        setDailyAstrology(null);
        setLoading(false);
        router.replace("/login");
        return;
      }

      setUser(currentUser);
      try {
        const docData = await loadUserDocument(currentUser);
        if (docData) {
          void fetchDailyAstrology(currentUser);
        }
      } catch (err) {
        console.error("Erro ao carregar perfil autenticado:", err);
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, [router, loadUserDocument, fetchDailyAstrology]);

  const isMaster = useMemo(() => {
    if (!userDoc && !user) return false;
    return (
      userDoc?.role === "master" ||
      isMasterEmail(user?.email ?? userDoc?.email)
    );
  }, [user, userDoc]);

  const isPremium = useMemo(() => {
    if (isMaster) return true;
    return isPremiumOrMaster(userDoc);
  }, [isMaster, userDoc]);

  const tierBadge: TierBadgeType = useMemo(() => {
    if (isMaster) return "MASTER";
    if (isPremium) return "PREMIUM";
    return "FREE";
  }, [isMaster, isPremium]);

  const cycles = useMemo(() => {
    const birthDate = userDoc?.profile?.birthDate;
    if (!birthDate) return null;
    try {
      return calculateNumerologyCycles(birthDate, new Date());
    } catch {
      return null;
    }
  }, [userDoc?.profile?.birthDate]);

  const getIdToken = useCallback(async () => {
    if (!user) return null;
    return user.getIdToken();
  }, [user]);

  const refreshUserDoc = useCallback(async () => {
    if (!user) return;
    await loadUserDocument(user);
  }, [user, loadUserDocument]);

  const refreshDailyAstrology = useCallback(async () => {
    if (!user) return;
    await fetchDailyAstrology(user);
  }, [user, fetchDailyAstrology]);

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
    router.replace("/login");
  }, [router]);

  const value = useMemo<DashboardContextValue>(
    () => ({
      user,
      userDoc,
      loading,
      isMaster,
      isPremium,
      tierBadge,
      cycles,
      dailyAstrology,
      dailyLoading,
      dailyError,
      getIdToken,
      refreshUserDoc,
      refreshDailyAstrology,
      handleSignOut,
    }),
    [
      user,
      userDoc,
      loading,
      isMaster,
      isPremium,
      tierBadge,
      cycles,
      dailyAstrology,
      dailyLoading,
      dailyError,
      getIdToken,
      refreshUserDoc,
      refreshDailyAstrology,
      handleSignOut,
    ]
  );

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard(): DashboardContextValue {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error(
      "useDashboard deve ser usado dentro de DashboardProvider."
    );
  }
  return ctx;
}
