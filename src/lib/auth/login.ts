import { DEMO_DEFAULT_USERNAME, DEMO_SYSTEM_PASSWORD } from "@/lib/auth/demo-credentials";
import { toAuthUser } from "@/lib/auth/system-user-session";
import type { AuthUser } from "@/stores/auth-store";
import { useSystemUsersStore } from "@/stores/system-users-store";

export { DEMO_DEFAULT_USERNAME, DEMO_SYSTEM_PASSWORD as PROTOTYPE_PASSWORD };
export const PROTOTYPE_LOGIN_USERNAME = DEMO_DEFAULT_USERNAME;

export function authenticate(username: string, password: string): AuthUser | null {
  const login = username.trim();
  if (!login || !password) return null;

  const users = useSystemUsersStore.getState().users;
  const match = users.find((row) => row.username.toLowerCase() === login.toLowerCase());
  if (!match) return null;
  if (match.accountStatus === "locked") return null;
  if (String(match.password ?? "") !== password) return null;
  return toAuthUser(match);
}