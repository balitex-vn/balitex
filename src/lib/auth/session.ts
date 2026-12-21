import { apiDelete, apiPost, fetchMe } from "@/services/api";
import { clearTokens, getTokens, setTokens } from "@/lib/auth/tokens";
import type { Me } from "@/types/auth";

export async function loginWithPassword(username: string, password: string): Promise<Me> {
  const pair = await apiPost<{ accessToken: string; refreshToken: string }>("sessions", {
    username: username.trim(),
    password,
  });
  setTokens(pair);
  return fetchMe();
}

export async function logoutSession(): Promise<void> {
  const tokens = getTokens();
  try {
    if (tokens?.refreshToken) {
      await apiDelete("sessions", { refreshToken: tokens.refreshToken });
    }
  } catch {
    // best-effort logout
  } finally {
    clearTokens();
  }
}