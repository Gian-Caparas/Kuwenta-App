import { supabase } from "../lib/supabase";

const LEGACY_PREFIX = "kuewenta_onboarded_";
const onboardedSessionCache = new Set();

function clearLegacyLocalStorageKey(userId) {
  if (!userId || typeof localStorage === "undefined") return false;
  const legacyKey = `${LEGACY_PREFIX}${userId}`;
  const hadLegacy = localStorage.getItem(legacyKey) === "1";
  if (hadLegacy) localStorage.removeItem(legacyKey);
  return hadLegacy;
}

export function isOnboarded(user) {
  if (!user?.id) return false;
  if (user.user_metadata?.onboarded === true || onboardedSessionCache.has(user.id)) {
    clearLegacyLocalStorageKey(user.id);
    return true;
  }
  // Migrate any legacy localStorage flag into Supabase user_metadata and remove the UUID key.
  if (clearLegacyLocalStorageKey(user.id)) {
    onboardedSessionCache.add(user.id);
    supabase?.auth.updateUser({ data: { onboarded: true } }).catch(() => {});
    return true;
  }
  return false;
}

export async function markOnboarded(user) {
  if (!user?.id) return;
  onboardedSessionCache.add(user.id);
  clearLegacyLocalStorageKey(user.id);
  try {
    await supabase?.auth.updateUser({ data: { onboarded: true } });
  } catch {
    // Session cache still prevents redirect loop if offline.
  }
}
