import type { AuthUser } from "@/stores/auth-store";

/** Giám đốc và nhân sự xem toàn công ty. Quản lý chỉ thấy đơn vị của mình. */
export function matchesScope(user: AuthUser | null, row: Record<string, unknown>) {
  if (!user || user.role === "director" || user.role === "hr") return true;
  if (user.role === "manager" && user.orgUnitId) return row.orgUnitId === user.orgUnitId;
  if (user.role === "employee" && user.employeeId) {
    return row.id === user.employeeId || row.employeeId === user.employeeId;
  }
  return true;
}
