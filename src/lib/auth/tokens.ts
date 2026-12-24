import { invalidateOptionsCache } from "@/hooks/options-cache";
import type { TokenPair } from "@/types/auth";

const STORAGE_KEY = "balitex-auth-tokens";

export type StoredTokens = Pick<TokenPair, "accessToken" | "refreshToken">;

export function getTokens(): StoredTokens | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredTokens;
    if (!parsed.accessToken || !parsed.refreshToken) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function setTokens(tokens: TokenPair | StoredTokens) {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken }),
  );
  invalidateOptionsCache();
}

export function clearTokens() {
  localStorage.removeItem(STORAGE_KEY);
  invalidateOptionsCache();
}