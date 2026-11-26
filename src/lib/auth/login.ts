import type { AuthUser } from "@/stores/auth-store";

/** Shared prototype credentials until real auth ships. */
export const PROTOTYPE_LOGIN_USERNAME = "admin";
export const PROTOTYPE_PASSWORD = "balitex";

function sessionEmail(username: string) {
  const local = username
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ".")
    .replace(/[^a-z0-9._-]/g, "");
  return `${local || "user"}@balitex.local`;
}

/** All accounts share the same office profile until RBAC is implemented. */
export function authenticate(username: string, password: string): AuthUser | null {
  const name = username.trim();
  if (!name || !password) return null;
  if (password !== PROTOTYPE_PASSWORD) return null;

  return {
    id: "session",
    name,
    email: sessionEmail(name),
    role: "director",
  };
}