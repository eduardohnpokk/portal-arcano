import type { UserDocument, UserSubscription } from "@/types";

export const MASTER_EMAIL = "eduardohnpokk@gmail.com";
export const SUBSCRIPTION_GRACE_DAYS = 3;
const GRACE_MS = SUBSCRIPTION_GRACE_DAYS * 24 * 60 * 60 * 1000;

export function isMasterEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === MASTER_EMAIL;
}

export function isSubscriptionActive(
  subscription?: Partial<UserSubscription> | null
): boolean {
  if (!subscription) return false;
  if (subscription.tier !== "premium") return false;
  if (subscription.status === "canceled") return false;

  if (subscription.validUntil) {
    const validUntilMs = new Date(subscription.validUntil).getTime();
    if (!Number.isNaN(validUntilMs)) {
      if (Date.now() > validUntilMs + GRACE_MS) {
        return false;
      }
    }
  }

  return true;
}

export function isPremiumOrMaster(
  userDoc?: Partial<UserDocument> | null
): boolean {
  if (!userDoc) return false;

  if (userDoc.role === "master") return true;
  if (isMasterEmail(userDoc.email)) return true;

  return isSubscriptionActive(userDoc.subscription);
}
