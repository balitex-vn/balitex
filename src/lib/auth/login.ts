import { DEMO_DEFAULT_USERNAME, DEMO_SYSTEM_PASSWORD } from "@/lib/auth/demo-credentials";
import { isRealApiAuth } from "@/lib/auth/real-api";
import { clearTokens, getRefreshToken, setTokens } from "@/lib/auth/tokens";
import { toAuthUser } from "@/lib/auth/system-user-session";
import type { AuthUser } from "@/stores/auth-store";
import { useSystemUsersStore } from "@/stores/system-users-store";
import { apiDelete, apiGet, apiPost, ApiClientError } from "@/services/api";
import type { Me, TokenPair } from "@/types/auth";

export { DEMO_DEFAULT_USERNAME, DEMO_SYSTEM_PASSWORD as PROTOTYPE_PASSWORD };
export const PROTOTYPE_LOGIN_USERNAME = DEMO_DEFAULT_USERNAME;

export function meToAuthUser(me: Me): AuthUser {
  return {
    id: me.id,
    name: me.name,
    email: me.email ?? "",
    role: me.role,
    employeeId: me.employeeId ?? undefined,
    orgUnitId: me.orgUnitId ?? undefined,
    orgUnitName: me.orgUnitName ?? undefined,
  };
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const me = await apiGet<Me>("me");
    return meToAuthUser(me);
  } catch {
    clearTokens();
    return null;
  }
}

export async function loginWithPassword(username: string, password: string): Promise<AuthUser | null> {
  try {
    const tokens = await apiPost<TokenPair>("sessions", { username, password }, false);
    setTokens(tokens);
    return fetchCurrentUser();
  } catch (e) {
    if (e instanceof ApiClientError) throw e;
    return null;
  }
}

export async function logoutSession(): Promise<void> {
  const refresh = getRefreshToken();
  if (refresh) {
    try {
      await apiDelete("sessions", { refreshToken: refresh });
    } catch {
      /* token may already be invalid */
    }
  }
  clearTokens();
}

/** Prototype-only login against persisted mock users. */
export function authenticateLocal(username: string, password: string): AuthUser | null {
  const login = username.trim();
  if (!login || !password) return null;

  const users = useSystemUsersStore.getState().users;
  const match = users.find((row) => row.username.toLowerCase() === login.toLowerCase());
  if (!match) return null;
  if (match.accountStatus === "locked") return null;
  if (String(match.password ?? "") !== password) return null;
  return toAuthUser(match);
}

export async function authenticate(username: string, password: string): Promise<AuthUser | null> {
  if (isRealApiAuth()) {
    return loginWithPassword(username, password);
  }
  return authenticateLocal(username, password);
}