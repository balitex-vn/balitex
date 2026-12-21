import type { TokenPair } from "@/types/auth";

const STORAGE_KEY = "balitex-auth-tokens";

type StoredTokens = {
  accessToken: string;
  refreshToken: string;
};

export function getAccessToken(): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredTokens;
    return parsed.accessToken ?? null;
  } catch {
    return null;
  }
}

export function getRefreshToken(): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredTokens;
    return parsed.refreshToken ?? null;
  } catch {
    return null;
  }
}

export function setTokens(tokens: TokenPair): void {
  const payload: StoredTokens = {
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export function clearTokens(): void {
  localStorage.removeItem(STORAGE_KEY);
}