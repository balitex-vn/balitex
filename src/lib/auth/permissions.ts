import type { Role } from "@/lib/schemas/common";

export type Permission =
  | "dashboard.view"
  | "employees.view"
  | "employees.manage"
  | "attendance.manage"
  | "attendance.self"
  | "leave.manage"
  | "leave.request"
  | "career.view"
  | "career.manage"
  | "performance.view"
  | "performance.manage"
  | "org.manage"
  | "users.view"
  | "users.manage";

const rolePermissions: Record<Role, Permission[]> = {
  admin: [
    "dashboard.view",
    "employees.view",
    "employees.manage",
    "attendance.manage",
    "attendance.self",
    "leave.manage",
    "leave.request",
    "career.view",
    "career.manage",
    "performance.view",
    "performance.manage",
    "org.manage",
    "users.view",
    "users.manage",
  ],
  director: [
    "dashboard.view",
    "employees.view",
    "employees.manage",
    "attendance.manage",
    "attendance.self",
    "leave.manage",
    "leave.request",
    "career.view",
    "performance.view",
    "performance.manage",
    "org.manage",
    "users.view",
    "users.manage",
  ],
  hr: [
    "dashboard.view",
    "employees.view",
    "employees.manage",
    "attendance.manage",
    "attendance.self",
    "leave.manage",
    "leave.request",
    "career.view",
    "career.manage",
    "performance.view",
    "org.manage",
    "users.view",
    "users.manage",
  ],
  manager: [
    "dashboard.view",
    "employees.view",
    "attendance.manage",
    "attendance.self",
    "leave.manage",
    "leave.request",
    "career.view",
    "performance.view",
  ],
  employee: ["attendance.self", "leave.request"],
};

export function can(role: Role, permission: Permission) {
  return rolePermissions[role]?.includes(permission) ?? false;
}

export const roles: Role[] = ["admin", "director", "hr", "manager", "employee"];
